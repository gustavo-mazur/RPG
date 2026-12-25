import { strict as assert } from 'node:assert';
import { test, type TestContext } from 'node:test';
import { diceColors } from '@rpg/schemas';
import { Character } from '../src/entities';
import { server } from './support';

async function setup(t: TestContext) {
  const api = await server(t);
  const { call, register, db } = api;
  const [mestre, ana, bia, fora] = await Promise.all(['marta', 'ana', 'bia', 'caio'].map(n => register(n, n + '@example.org')));
  const { id } = (await call('/campaigns', 'POST', { name: 'Porto Cinza' }, mestre)).content;
  const { code } = (await call('/campaigns/' + id, 'GET', undefined, mestre)).content;
  async function bring(who: { cookie: string }, name: string) {
    await call('/campaigns/join', 'POST', { code }, who);
    const c = (await call('/characters', 'POST', {}, who)).content;
    await db.write(em => em.update(Character, { id: c.id }, { sheet: { ...c.sheet, name } }));
    await call(`/campaigns/${id}/characters`, 'POST', { characterId: c.id }, who);
    return c.id as string;
  }
  return { ...api, id, mestre, ana, bia, fora, vento: await bring(ana, 'Vento'), brasa: await bring(bia, 'Brasa') };
}
const roll = (change: object = {}) => ({
  id: 'luta:1', test: 'Luta', set: 'circuito', total: 21, only: null, hidden: false,
  dice: [{ faces: 20, value: 17, kept: true }, { faces: 6, value: 4, kept: true }, { faces: 6, value: 1, kept: false }], ...change,
});

/** Uma conexão aberta, com as rolagens que já chegaram. */
async function listen(t: TestContext, url: string, cookie: string) {
  const stop = new AbortController();
  t.after(() => stop.abort());
  const response = await fetch(url, { headers: { Cookie: cookie, Accept: 'text/event-stream' }, signal: stop.signal });
  const got: any[] = [];
  const state = { ended: false, got, response };
  if (response.ok) void (async () => {
    let text = '';
    try {
      for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
        text += Buffer.from(chunk).toString();
        const parts = text.split('\n\n');
        text = parts.pop()!;
        for (const part of parts) if (part.startsWith('data: ')) got.push(JSON.parse(part.slice(6)));
      }
    } catch { /* interrompida pelo teste */ }
    state.ended = true;
  })();
  return state;
}
async function until(check: () => boolean) {
  for (let i = 0; i < 100; i++) { if (check()) return; await new Promise(r => setTimeout(r, 20)); }
  assert.fail('não chegou a tempo');
}

test('A rolagem chega a quem está na campanha, com nome e cor, e a oculta só ao mestre', async t => {
  const { call, url, id, mestre, ana, bia, fora, vento, brasa } = await setup(t);
  const path = `${url}/campaigns/${id}/rolls`;
  assert.equal((await listen(t, path, fora.cookie)).response.status, 404);
  assert.equal((await listen(t, path, '')).response.status, 401);
  const m = await listen(t, path, mestre.cookie), b = await listen(t, path, bia.cookie);
  assert.match(b.response.headers.get('content-type')!, /^text\/event-stream/);

  await call(`/characters/${vento}/rolls`, 'POST', roll(), ana);
  await until(() => m.got.length === 1 && b.got.length === 1);
  const { color } = (await call(`/characters/${vento}/dice`, 'GET', undefined, ana)).content;
  assert.deepEqual(b.got[0], { ...roll(), id: vento + ':luta:1', characterId: vento, name: 'Vento', color, age: 0 });

  await call(`/characters/${vento}/rolls`, 'POST', roll({ id: 'luta:2', hidden: true }), ana);
  await call(`/characters/${brasa}/rolls`, 'POST', roll({ id: 'fim' }), bia);
  await until(() => m.got.length === 3 && b.got.length === 2);
  assert.equal(m.got[1].hidden, true);
  assert.equal(b.got[1].id, brasa + ':fim');

  // Quem chega logo depois recebe o que ainda está na caixa, com a idade, e sem a oculta.
  const late = await listen(t, path, ana.cookie);
  await until(() => late.got.length === 2);
  assert.ok(late.got.every(r => !r.hidden && r.age >= 0 && r.age < 12_000));
});

test('Só o dono rola com a ficha, e só dados possíveis', async t => {
  const { call, vento, ana, bia, mestre } = await setup(t);
  for (const who of [bia, mestre]) await call(`/characters/${vento}/rolls`, 'POST', roll(), { ...who, status: 404 });
  for (const wrong of [
    { dice: [] }, { dice: [{ faces: 6, value: 7, kept: true }] }, { dice: [{ faces: 7, value: 1, kept: true }] },
    { dice: Array(31).fill({ faces: 6, value: 1, kept: true }) }, { only: 3 }, { set: 'osso' }, { test: ' ' }, { extra: 1 },
  ]) await call(`/characters/${vento}/rolls`, 'POST', roll(wrong), { ...ana, status: 400 });
  const alone = (await call('/characters', 'POST', {}, ana)).content.id;
  await call(`/characters/${alone}/rolls`, 'POST', roll(), { ...ana, status: 200 });
  assert.deepEqual((await call(`/characters/${alone}/dice`, 'GET', undefined, ana)).content, { campaignId: null, color: null, taken: [] });
});

test('Quem sai da campanha para de receber na hora e libera a cor', async t => {
  const { call, url, id, mestre, ana, bia, vento, brasa } = await setup(t);
  const before = (await call(`/characters/${brasa}/dice`, 'GET', undefined, bia)).content;
  const b = await listen(t, `${url}/campaigns/${id}/rolls`, bia.cookie);
  await call(`/campaigns/${id}/members/${bia.id}`, 'DELETE', undefined, mestre);
  await call(`/characters/${vento}/rolls`, 'POST', roll(), ana);
  await until(() => b.ended);
  assert.deepEqual(b.got, []);
  assert.ok(!(await call(`/characters/${vento}/dice`, 'GET', undefined, ana)).content.taken.includes(before.color));
});

test('Cada pessoa tem a sua cor, e a de outra é recusada', async t => {
  const { call, ana, bia, vento, brasa } = await setup(t);
  const a = (await call(`/characters/${vento}/dice`, 'GET', undefined, ana)).content;
  const b = (await call(`/characters/${brasa}/dice`, 'GET', undefined, bia)).content;
  assert.notEqual(a.color, b.color);
  assert.deepEqual(b.taken, [a.color]);
  await call(`/characters/${brasa}/dice`, 'PATCH', { color: a.color }, { ...bia, status: 409 });
  await call(`/characters/${brasa}/dice`, 'PATCH', { color: 'cinza' }, { ...bia, status: 400 });
  await call(`/characters/${brasa}/dice`, 'PATCH', { color: 'verde' }, { ...ana, status: 404 });
  const free = diceColors.find(c => c !== a.color && c !== b.color)!;
  assert.equal((await call(`/characters/${brasa}/dice`, 'PATCH', { color: free }, bia)).content.color, free);
  assert.equal((await call(`/characters/${brasa}/dice`, 'GET', undefined, bia)).content.color, free);
});
