import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/main';

const password = 'senha-de-teste';
const op = (revision: number) => ({ revision, operationId: randomUUID() });

// Servidor descartável com banco temporário próprio.
async function server(t: import('node:test').TestContext, publicUrl = '') {
  const directory = await mkdtemp(join(tmpdir(), 'rpg-seg-'));
  process.env.SQLITE_PATH = join(directory, 'test.sqlite');
  if (publicUrl) process.env.PUBLIC_URL = publicUrl;
  else delete process.env.PUBLIC_URL;
  delete process.env.SMTP_HOST;
  const app = await createApp();
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    await app.close();
    delete process.env.PUBLIC_URL;
    await rm(directory, { recursive: true, force: true });
  });
  const base = await app.getUrl() + '/api';
  async function call(path: string, method = 'GET', data?: unknown, cookie = '',
                      status?: number, extra: Record<string, string> = {}) {
    const response = await fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-RPG': '1', ...extra },
      body: data ? JSON.stringify(data) : undefined,
    });
    const content = await response.json() as any;
    if (status !== undefined) assert.equal(response.status, status, path + ' ' + JSON.stringify(content));
    else assert.ok(response.ok, path + ' ' + JSON.stringify(content));
    return { content, cookie: (response.headers.get('set-cookie') || '').split(';')[0], headers: response.headers };
  }
  return { call };
}

test('Outra conta não acessa nenhuma rota da ficha', async t => {
  const { call } = await server(t);
  const ana = await call('/auth/register', 'POST', { name: 'Ana', email: 'ana@example.org', password });
  const bia = await call('/auth/register', 'POST', { name: 'Bia', email: 'bia@example.org', password });
  const draft = (await call('/characters', 'POST', {}, ana.cookie)).content;
  const path = '/characters/' + draft.id;
  const link = (await call(path + '/shares', 'POST', {}, ana.cookie)).content;
  const sheet = { ...draft.sheet, name: 'Vento' };
  const saved = (await call(path, 'PATCH', { ...op(0), sheet }, ana.cookie)).content;

  const attempts: [string, string, unknown?][] = [
    [path, 'GET'], [path, 'PATCH', { ...op(1), sheet: { ...sheet, name: 'Invasor' } }],
    [path, 'DELETE'], [path + '/complete', 'POST', op(1)],
    [path + '/reopen/cancel', 'POST', op(1)], [path + '/duplicate', 'POST', {}],
    [path + '/actions', 'GET'], [path + '/actions', 'POST', { ...op(1), action: 'x', sheet }],
    [path + '/actions/' + randomUUID() + '/undo', 'POST', op(1)],
    [path + '/shares', 'GET'], [path + '/shares', 'POST', {}],
    [path + '/shares/' + link.id, 'DELETE'],
    [path + '/step', 'PATCH', { step: 2 }], [path + '/money', 'GET'],
    [path + '/note-areas', 'GET'], [path + '/note-areas', 'POST', { id: randomUUID(), name: 'x' }],
  ];
  for (const [url, method, body] of attempts) await call(url, method, body, bia.cookie, 404);
  assert.deepEqual((await call('/characters', 'GET', undefined, bia.cookie)).content, []);

  // Nada mudou para a dona, e o link continua válido.
  assert.deepEqual((await call(path, 'GET', undefined, ana.cookie)).content, { ...saved, step: 1 });
  assert.equal((await call(path + '/shares', 'GET', undefined, ana.cookie)).content.length, 1);
  await call('/shared/character', 'GET', undefined, '', 200, { Authorization: 'Bearer ' + link.token });
});

test('Origem local continua aceita com PUBLIC_URL, e outras origens são bloqueadas', async t => {
  const { call } = await server(t, 'https://mesa.example.org');
  const user = (n: number) => ({ name: 'Ana', email: `ana${n}@example.org`, password });
  const local = { 'X-Forwarded-Host': '127.0.0.1:3000', 'X-Forwarded-Proto': 'http', Origin: 'http://127.0.0.1:3000' };
  const registered = await call('/auth/register', 'POST', user(1), '', 201, local);
  assert.doesNotMatch(registered.headers.get('set-cookie') || '', /Secure/);
  await call('/auth/register', 'POST', user(2), '', 201, {
    'X-Forwarded-Host': 'mesa.example.org', 'X-Forwarded-Proto': 'https', Origin: 'https://mesa.example.org',
  });
  const blocked = [
    { ...local, Origin: 'https://outro.example.org' },
    { ...local, Origin: 'http://127.0.0.1:4000' },
    { 'X-Forwarded-Host': 'mesa.example.org', Origin: 'http://127.0.0.1:3000' },
    { 'X-Forwarded-Host': 'mesa.example.org', Origin: 'https://outro.example.org' },
    { ...local, 'Sec-Fetch-Site': 'cross-site' },
  ];
  for (const [n, headers] of blocked.entries()) await call('/auth/register', 'POST', user(10 + n), '', 403, headers);
});

test('O limite por endereço usa o IP informado pelo proxy e não afeta outros usuários', async t => {
  const { call } = await server(t);
  const forgot = (n: number, ip?: string) => call('/auth/forgot', 'POST', { email: `u${n}@example.org` },
    '', undefined, ip ? { 'X-Client-IP': ip } : {});
  for (let n = 0; n < 150; n++) await forgot(n, '203.0.113.7');
  await call('/auth/forgot', 'POST', { email: 'u999@example.org' }, '', 429, { 'X-Client-IP': '203.0.113.7' });
  await forgot(1000, '203.0.113.8');
  // Valor inválido no cabeçalho é ignorado, e não vira uma chave nova.
  await call('/auth/forgot', 'POST', { email: 'u2000@example.org' }, '', 201, { 'X-Client-IP': 'não é ip' });
});
