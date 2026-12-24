import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Sheet } from '@rpg/schemas';
import { applySection, emptySheet, validateCreation } from '@rpg/rules';
import { createApp } from '../src/main';
import { Database } from '../src/db';
import { Character, Operation, Session, Share, User } from '../src/entities';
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
    attributes: { ...s.attributes, vigor: 3, brio: 3 },
    aspects: { ...s.aspects, combate: 2, defesa: 1, adaptacao: 2 },
    skills: [
      { id: 'luta', source: 'combat', grade: 2 },
      { id: 'reflexos', source: 'defense', grade: 2 },
      ...['resistencia', 'atletismo', 'furtividade', 'pontaria', 'medicina']
        .map(id => ({ id, source: 'aspect' as const, grade: 1 as const })),
      { id: 'artes', source: 'free', grade: 1 },
    ],
    abilities: ['bloqueio-firme', 'esquiva-instintiva', 'limite-expandido'].map(id => ({ id })),
    trained: ['brancas', 'fogo'],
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

  // Edição por painel: só a seção muda, o servidor recalcula e recusa o que não corresponder.
  const panel = '/characters/' + (await call('/characters', 'POST', {}, cookie)).content.id;
  const low = { ...recruit(), attributes: { ...recruit().attributes, vigor: 2, destreza: 2 },
    adjustments: [{ target: 'pv', value: 4, reason: 'Treino' }] };
  await call(panel, 'PATCH', { ...op(0), sheet: low }, cookie);
  const ready = (await call(panel + '/complete', 'POST', op(1), cookie)).content;
  assert.deepEqual([ready.sheet.pv, ready.sheet.pe], [17, 6]);
  const hurt = (await call(panel + '/actions', 'POST', {
    ...op(2), action: 'Dano', sheet: { ...ready.sheet, pv: 10, pe: 3, overload: 2 },
  }, cookie)).content.sheet;

  const raised = { ...hurt, attributes: { ...hurt.attributes, vigor: 3, destreza: 1 } };
  const next = applySection(hurt, 'attributes', raised);
  const change = { ...op(3), action: 'Nome enviado pelo cliente', section: 'attributes', sheet: next };
  await call(panel, 'PATCH', { ...op(3), sheet: next }, cookie, 400);
  await call(panel + '/actions', 'POST', { ...op(3), action: 'Atributos', sheet: next }, cookie, 400);
  await call(panel, 'PATCH', change, cookie, 400);
  const refused = async (patch: object) =>
    (await call(panel + '/actions', 'POST', { ...change, ...op(3), ...patch }, cookie, 400)).content;
  await refused({ sheet: { ...next, pv: 21 } });
  await refused({ sheet: { ...next, pe: 8 } });
  await refused({ sheet: { ...next, money: 500 } });
  await refused({ sheet: { ...next, name: 'Outra' } });
  await refused({ sheet: { ...next, abilities: [] } });
  await refused({ section: 'identity' });
  await refused({ cast: { id: 'vento', cardIds: [], awaken: false, interrupted: false } });
  const over = applySection(hurt, 'attributes', { ...hurt, attributes: { ...hurt.attributes, vigor: 3 } });
  assert.match((await refused({ sheet: over })).message, /pontos de atributo/);

  const edited = (await call(panel + '/actions', 'POST', change, cookie)).content;
  assert.deepEqual(edited.sheet, next);
  assert.deepEqual([edited.sheet.pv, edited.sheet.pe, edited.sheet.overload, edited.active], [14, 5, 2, true]);
  assert.deepEqual((await call(panel + '/actions', 'POST', change, cookie)).content, edited);
  await call(panel + '/actions', 'POST', { ...change, section: 'aspects' }, cookie, 409);
  const history = (await call(panel + '/actions', 'GET', undefined, cookie)).content;
  assert.equal(history.filter((x: any) => x.id === change.operationId).length, 1);
  assert.deepEqual([history[0].action, history[0].canUndo], ['Atributos editados', true]);
  const reverted = (await call(panel + '/actions/' + change.operationId + '/undo', 'POST', op(4), cookie)).content;
  assert.deepEqual(reverted.sheet, hurt);

  // Quebrar o requisito de outra parte salva e deixa a pendência.
  const weaker = applySection(hurt, 'aspects', { ...hurt, aspects: { ...hurt.aspects, defesa: 0, criacao: 1 } });
  const broken = (await call(panel + '/actions', 'POST', {
    ...op(5), action: 'Aspectos editados', section: 'aspects', sheet: weaker,
  }, cookie)).content;
  assert.equal(broken.sheet.abilities.length, 3);
  assert.ok(validateCreation(broken.sheet).includes('Aspecto insuficiente para Bloqueio Firme.'));

  // Ficha que ficou reaberta pela edição antiga: ainda pode ser cancelada ou concluída.
  const legacy = async () => {
    const before = (await call(panel, 'GET', undefined, cookie)).content;
    const revision = before.revision + 1;
    await app.get(Database).write(async em => {
      await em.update(Character, { id: before.id }, { active: false, revision });
      await em.insert(Operation, {
        characterId: before.id, id: randomUUID(), digest: 'legado', revision, kind: 'reopen',
        action: 'Ficha aberta para edição', createdAt: new Date().toISOString(), undoes: null,
        before: before.sheet, result: before,
      });
    });
    return { sheet: before.sheet as Sheet, revision };
  };
  await call(panel + '/reopen', 'POST', op(6), cookie, 404);
  await call(panel + '/reopen/cancel', 'POST', op(6), cookie, 409);
  const first_ = await legacy();
  assert.equal((await call(panel + '/actions', 'GET', undefined, cookie)).content[0].editing, true);
  const swapped = { ...first_.sheet, aspects: hurt.aspects, attributes: { ...first_.sheet.attributes, brio: 2, destreza: 3 } };
  await call(panel, 'PATCH', { ...op(first_.revision), sheet: swapped }, cookie);
  const canceled = (await call(panel + '/reopen/cancel', 'POST', op(first_.revision + 1), cookie)).content;
  assert.equal(canceled.active, true);
  assert.deepEqual(canceled.sheet, first_.sheet);
  const second = await legacy();
  await call(panel, 'PATCH', { ...op(second.revision), sheet: swapped }, cookie);
  const redone = (await call(panel + '/complete', 'POST', op(second.revision + 1), cookie)).content;
  assert.equal(redone.active, true);
  assert.equal(redone.sheet.attributes.destreza, 3);
  assert.deepEqual([redone.sheet.pv, redone.sheet.overload], [10, 2]);
  await call(panel + '/reopen/cancel', 'POST', op(second.revision + 2), cookie, 409);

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

test('Ficha salva antes das proficiências abre, salva e desfaz a ação antiga sem ganhar o campo', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'rpg-test-'));
  const file = join(directory, 'test.sqlite');
  process.env.SQLITE_PATH = file;
  delete process.env.PUBLIC_URL;
  delete process.env.SMTP_HOST;
  const app = await createApp();
  t.after(async () => {
    await app.close();
    for (const suffix of ['', '-shm', '-wal']) await rm(file + suffix, { force: true });
    await rmdir(directory);
  });
  await app.listen(0, '127.0.0.1');
  let cookie = '';
  const call = async (path: string, method = 'GET', data?: unknown) => {
    const response = await fetch(await app.getUrl() + '/api' + path, {
      method, headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-RPG': '1' },
      body: data ? JSON.stringify(data) : undefined,
    });
    const content = await response.json() as any;
    assert.ok(response.ok, method + ' ' + path + ' ' + response.status + ' ' + JSON.stringify(content));
    cookie ||= (response.headers.get('set-cookie') || '').split(';')[0];
    return content;
  };
  await call('/auth/register', 'POST', owner);
  const path = '/characters/' + (await call('/characters', 'POST', {})).id;

  // Como a ficha e o histórico ficaram gravados antes de 23/12/2026.
  const { trained: _, ...old } = recruit();
  const before: Sheet = { ...old, attributes: { ...old.attributes, ser: 3 }, pv: 17, pe: 8 };
  const id = path.split('/').pop()!, actionId = randomUUID();
  await app.get(Database).write(async em => {
    const sheet = { ...before, pe: 5 };
    await em.update(Character, { id }, { active: true, revision: 3, sheet });
    await em.insert(Operation, {
      characterId: id, id: actionId, digest: 'antigo', revision: 3, kind: 'action', action: 'PE 8 → 5',
      createdAt: new Date().toISOString(), undoes: null, before,
      result: { id, version: 'playtest-1', revision: 3, active: true, updatedAt: new Date().toISOString(), sheet } as any,
    });
  });

  const opened = await call(path);
  assert.ok(!('trained' in opened.sheet));
  const undone = await call(path + '/actions/' + actionId + '/undo', 'POST', op(3));
  assert.equal(undone.sheet.pe, 8);
  assert.ok(!('trained' in undone.sheet));
  const saved = await call(path, 'PATCH', { ...op(4), sheet: { ...undone.sheet, motivation: 'Voltar para casa.' } });
  assert.equal(saved.sheet.motivation, 'Voltar para casa.');
  assert.ok(!('trained' in saved.sheet));
});
