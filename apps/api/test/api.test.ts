import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Sheet } from '@rpg/schemas';
import { emptySheet } from '@rpg/rules';
import { createApp } from '../src/main';
import { Database } from '../src/db';
import { Session, Share, User } from '../src/entities';
import { digest } from '../src/security';

const password = 'senha-de-teste';
const owner = { name: 'Ana', email: 'Ana@example.org', password };
const other = { name: 'Bia', email: 'bia@example.org', password };
const op = (revision: number) => ({ revision, operationId: randomUUID() });

// Servidor descartável de teste. O e-mail e o segredo permanecem no processo local.
async function mailbox() {
  let received!: (text: string) => void;
  const message = new Promise<string>(resolve => { received = resolve; });
  const smtp = createServer(socket => {
    let buffer = '', data = false, content = '';
    socket.setEncoding('utf8');
    socket.write('220 localhost SMTP\r\n');
    socket.on('data', chunk => {
      buffer += chunk;
      while (buffer.includes('\r\n')) {
        const pos = buffer.indexOf('\r\n');
        const line = buffer.slice(0, pos);
        buffer = buffer.slice(pos + 2);
        if (data) {
          if (line !== '.') {
            content += line + '\r\n';
            continue;
          }
          data = false;
          received(content);
        } else if (line === 'DATA') {
          data = true;
          socket.write('354 Continue\r\n');
          continue;
        } else if (line === 'QUIT') {
          socket.end('221 Bye\r\n');
          return;
        }
        socket.write('250 OK\r\n');
      }
    });
  });
  smtp.listen(0, '127.0.0.1');
  await once(smtp, 'listening');
  const address = smtp.address();
  assert.ok(address && typeof address === 'object');
  process.env.PUBLIC_URL = 'https://mesa.example.org';
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(address.port);
  process.env.SMTP_SECURE = 'false';
  process.env.SMTP_FROM = 'rpg@example.org';
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  return { smtp, message };
}

function recruit(): Sheet {
  const s = emptySheet();
  return {
    ...s, name: 'Vento', player: owner.name, peAttribute: 'vigor', overloadAttribute: 'vigor',
    attributes: { ...s.attributes, vigor: 3, destreza: 2, forca: 2, ser: 2 },
    aspects: { ...s.aspects, combate: 2, defesa: 2, adaptacao: 2 },
    skills: [
      { id: 'luta', source: 'combat', grade: 2 },
      { id: 'reflexos', source: 'defense', grade: 2 },
      ...['resistencia', 'atletismo', 'furtividade', 'pontaria', 'medicina']
        .map(id => ({ id, source: 'aspect' as const, grade: 1 as const })),
      { id: 'artes', source: 'free', grade: 1 },
    ],
    abilities: ['bloqueio-firme', 'esquiva-instintiva', 'limite-expandido'].map(id => ({ id })),
    essence: { ...s.essence, concept: 'Ar', primaryEffect: 'Dano', primaryForm: 'Onda',
      forms: ['emanacao'], effects: ['dano'] },
    manifestations: [{ id: 'vento', name: 'Vendaval', description: '', form: 'emanacao',
      effects: ['dano'], time: 'duas-rodadas', range: 'extremo', resolution: 'trajectory',
      complex: true, subtotal: 4, reason: 'Definido pelo mestre', damage: '2d6' }],
  };
}

test('Conta, ficha, histórico, recuperação e leitura pelo mestre', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'rpg-test-'));
  const file = join(directory, 'test.sqlite');
  process.env.SQLITE_PATH = file;
  delete process.env.PUBLIC_URL;
  delete process.env.SMTP_HOST;
  let app = await createApp();
  t.after(async () => {
    await app.close();
    for (const suffix of ['', '-shm', '-wal']) await rm(file + suffix, { force: true });
    await rmdir(directory);
  });
  await app.listen(0, '127.0.0.1');

  async function call(path: string, method = 'GET', data?: unknown, cookie = '', status?: number,
                      extra: Record<string, string> = {}) {
    const response = await fetch(await app.getUrl() + '/api' + path, {
      method, headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-RPG': '1', ...extra },
      body: data ? JSON.stringify(data) : undefined,
    });
    const content = await response.json() as any;
    if (status !== undefined) assert.equal(response.status, status, path + ' ' + JSON.stringify(content));
    else assert.ok(response.ok, path + ' ' + JSON.stringify(content));
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    const setCookie = response.headers.get('set-cookie') || '';
    return { content, status: response.status, setCookie, cookie: setCookie.split(';')[0] };
  }

  await call('/health');
  await call('/auth/register', 'POST', owner, '', 403, { Origin: 'https://outro.example.org' });
  await call('/auth/register', 'POST', owner, '', 403, { 'X-RPG': '' });
  await call('/auth/register', 'POST', { ...owner, password: 'curta' }, '', 400);
  const ana = await call('/auth/register', 'POST', owner);
  const bia = await call('/auth/register', 'POST', other, '', 201, {
    'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': 'mesa.example.org', Origin: 'https://mesa.example.org',
  });
  assert.match(bia.setCookie, /Secure/);
  assert.match(ana.setCookie, /HttpOnly/);
  assert.match(ana.setCookie, /SameSite=Lax/);
  assert.deepEqual(Object.keys(ana.content).sort(), ['email', 'id', 'name']);
  assert.equal(ana.content.email, 'ana@example.org');
  await call('/auth/register', 'POST', { ...owner, email: 'ana@example.org' }, '', 409);
  await call('/auth/login', 'POST', { email: owner.email, password: 'outra-senha' }, '', 401);
  await call('/characters', 'GET', undefined, '', 401);
  const { cookie } = ana;
  const draft = (await call('/characters', 'POST', {}, cookie)).content;
  const path = '/characters/' + draft.id;
  const actions = path + '/actions';
  const shares = path + '/shares';
  const sheet = recruit();
  const first = { ...op(0), sheet };
  await call(path, 'GET', undefined, bia.cookie, 404);
  await call(path, 'PATCH', first, bia.cookie, 404);
  await call(shares, 'POST', {}, bia.cookie, 404);
  await call(path, 'DELETE', undefined, bia.cookie, 404);
  await call(path + '/complete', 'POST', op(0), cookie, 400);
  await call(path, 'PATCH', { ...first, sheet: { ...sheet, pv: -1 } }, cookie, 400);
  const saved = (await call(path, 'PATCH', first, cookie)).content;
  assert.equal(saved.revision, 1);
  assert.deepEqual((await call(path, 'PATCH', first, cookie)).content, saved);
  await call(path, 'PATCH', { ...first, sheet: { ...sheet, name: 'Outra' } }, cookie, 409);
  await call(path, 'PATCH', { ...op(0), sheet }, cookie, 409);

  // Reabrir o mesmo banco verifica sessão, migração e rascunho após reinício.
  await app.close();
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  assert.deepEqual((await call(path, 'GET', undefined, cookie)).content, saved);
  const finish = op(1);
  const completed = (await call(path + '/complete', 'POST', finish, cookie)).content;
  assert.equal(completed.sheet.pv, 17);
  assert.equal(completed.sheet.pe, 8);
  assert.equal(completed.active, true);
  assert.deepEqual((await call(path + '/complete', 'POST', finish, cookie)).content, completed);
  await call(path + '/complete', 'POST', op(2), cookie, 409);
  await call(path, 'PATCH', { ...op(2), sheet: { ...completed.sheet, abilities: [] } }, cookie, 400);
  const cast = { id: 'vento', cardIds: [], awaken: false, interrupted: true };
  const spend = { ...op(2), action: 'Vendaval interrompido', cast, sheet: { ...completed.sheet, pe: 5 } };
  await call(path, 'PATCH', { ...op(2), sheet: spend.sheet }, cookie, 400);
  await call(actions, 'POST', { ...spend, sheet: { ...spend.sheet, pe: 7 } }, cookie, 400);
  await call(actions, 'POST', { ...spend, sheet: { ...spend.sheet, pe: -1 } }, cookie, 400);
  await call(actions, 'POST', { ...op(2), action: 'Recuperar PE', sheet: { ...completed.sheet, pe: 9 } }, cookie, 400);
  await call(actions, 'POST', { ...op(2), action: 'Rodada', sheet: { ...completed.sheet, round: 3 } }, cookie, 400);
  const pair = await Promise.all([call(actions, 'POST', spend, cookie), call(actions, 'POST', spend, cookie)]);
  assert.deepEqual(pair[0].content, pair[1].content);
  assert.equal(pair[0].content.sheet.pe, 5);
  const log = (await call(actions, 'GET', undefined, cookie)).content;
  assert.equal(log.filter((x: any) => x.id === spend.operationId).length, 1);
  assert.equal(log[0].canUndo, true);
  const rollback = actions + '/' + spend.operationId + '/undo';
  const undo = op(3);
  const restored = (await call(rollback, 'POST', undo, cookie)).content;
  assert.deepEqual(restored.sheet, completed.sheet);
  assert.deepEqual((await call(rollback, 'POST', undo, cookie)).content, restored);
  await call(rollback, 'POST', op(4), cookie, 409);
  const attempts = await Promise.all([1, 2].map(async n => {
    const response = await fetch(await app.getUrl() + '/api' + path, {
      method: 'PATCH', headers: { 'X-RPG': '1', Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...op(4), sheet: { ...restored.sheet, motivation: 'História ' + n } }),
    });
    return response.status;
  }));
  assert.deepEqual(attempts.sort(), [200, 409]);

  const share = (await call(shares, 'POST', {}, cookie)).content;
  const bearer = { Authorization: 'Bearer ' + share.token };
  const master = (await call('/shared/character', 'GET', undefined, '', 200, bearer)).content;
  assert.equal(master.sheet.pe, 8);
  assert.ok(!('owner' in master) && !('email' in master));
  await call(path, 'DELETE', undefined, '', 401, bearer);
  const links = (await call(shares, 'GET', undefined, cookie)).content;
  assert.deepEqual(Object.keys(links[0]).sort(), ['createdAt', 'id']);
  const db = app.get(Database);
  await db.read(async em => {
    const user = await em.findOneByOrFail(User, { id: ana.content.id });
    assert.match(user.passwordHash, /^\$argon2id\$/);
    assert.equal((await em.findOneByOrFail(Share, { id: share.id })).digest, digest(share.token));
    assert.equal((await em.findOneByOrFail(Session, { userId: user.id })).digest, digest(cookie.split('=')[1]));
  });
  const copy = (await call(path + '/duplicate', 'POST', {}, cookie)).content;
  assert.notEqual(copy.id, draft.id);
  assert.deepEqual((await call('/characters/' + copy.id + '/shares', 'GET', undefined, cookie)).content, []);
  assert.deepEqual((await call('/characters/' + copy.id + '/actions', 'GET', undefined, cookie)).content, []);
  const overload = await call('/characters/' + copy.id + '/actions', 'POST', {
    ...op(0), action: 'Forçar limites', sheet: { ...copy.sheet, overload: 9 },
  }, cookie);
  assert.equal(overload.content.sheet.overload, 9);
  await call(shares + '/' + share.id, 'DELETE', undefined, cookie);
  await call('/shared/character', 'GET', undefined, '', 404, bearer);
  const another = (await call(shares, 'POST', {}, cookie)).content;
  await call(path, 'DELETE', undefined, cookie);
  await call('/shared/character', 'GET', undefined, '', 404, { Authorization: 'Bearer ' + another.token });

  const { smtp, message } = await mailbox();
  t.after(() => { smtp.close(); });
  const missing = await call('/auth/forgot', 'POST', { email: 'ninguem@example.org' });
  const exists = await call('/auth/forgot', 'POST', { email: owner.email }, '', 201,
    { 'X-Forwarded-Host': 'outro.example.org' });
  assert.deepEqual(missing.content, exists.content);
  const raw = await Promise.race([message, new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('E-mail local não entregue.')), 5000).unref())]);
  const payload = raw.slice(raw.indexOf('\r\n\r\n') + 4);
  const mail = /Content-Transfer-Encoding: base64/i.test(raw)
    ? Buffer.from(payload, 'base64').toString()
    : payload.replace(/=\r\n/g, '').replace(/=3D/g, '=');
  const token = mail.match(/https:\/\/mesa\.example\.org\/#reset=([\w-]{43})/)?.[1];
  assert.ok(token, 'O link deve usar PUBLIC_URL e o segredo no fragmento.');
  const reset = { token, password: 'nova-senha' };
  await call('/auth/reset', 'POST', reset);
  await call('/auth/reset', 'POST', reset, '', 400);
  await call('/auth/me', 'GET', undefined, cookie, 401);
  const login = await call('/auth/login', 'POST', { email: owner.email, password: reset.password });
  await call('/auth/me', 'GET', undefined, login.cookie);
  await call('/auth/logout', 'POST', {}, login.cookie);
  await call('/auth/me', 'GET', undefined, login.cookie, 401);
});
