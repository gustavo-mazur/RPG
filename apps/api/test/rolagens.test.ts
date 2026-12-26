import { strict as assert } from 'node:assert';
import { test, type TestContext } from 'node:test';
import { diceColors } from '@rpg/schemas';
import { Character } from '../src/entities';
import { Rolls } from '../src/rolls';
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

const master = (change: object = {}) => ({
  id: 'guarda-1', test: 'Guarda · Ataque', set: 'circuito', hidden: true, groups: [
    { dice: [{ faces: 20, value: 12, kept: true }], total: 15 }, { dice: [{ faces: 20, value: 3, kept: true }], total: 6 },
  ], ...change,
});

/** Uma conexão aberta, com as rolagens que já chegaram: as de jogador em `got`, os eventos com nome em `named`. */
async function listen(t: TestContext, url: string, cookie: string) {
  const stop = new AbortController();
  t.after(() => stop.abort());
  const response = await fetch(url, { headers: { Cookie: cookie, Accept: 'text/event-stream' }, signal: stop.signal });
  const got: any[] = [];
  const named: { event: string; data: any }[] = [];
  const state = { ended: false, got, named, response };
  if (response.ok) void (async () => {
    let text = '';
    try {
      for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
        text += Buffer.from(chunk).toString();
        const parts = text.split('\n\n');
        text = parts.pop()!;
        for (const part of parts) {
          const [, event, data] = /^(?:event: (\w+)\n)?data: (.*)$/.exec(part) ?? [];
          if (event) named.push({ event, data: JSON.parse(data) });
          else if (data) got.push(JSON.parse(data));
        }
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

test('A secreta do mestre só chega a ele, e revelar a mostra uma vez a todos', async t => {
  const { call, url, id, mestre, ana, bia, vento } = await setup(t);
  const path = `${url}/campaigns/${id}/rolls`, rolls = `/campaigns/${id}/rolls`;
  const m = await listen(t, path, mestre.cookie), b = await listen(t, path, bia.cookie);
  const secret = (await call(rolls, 'POST', master(), { ...mestre, status: 200 })).content;
  const { color } = (await call(`/campaigns/${id}/dice`, 'GET', undefined, mestre)).content;
  assert.deepEqual(secret, { ...master(), id: secret.id, color, revealed: false, age: 0 });
  assert.match(secret.id, /^[\w-]+$/);
  assert.notEqual(secret.id, master().id);

  // Quem conecta depois também não a recebe. A pública seguinte marca o fim da espera.
  const late = await listen(t, path, ana.cookie), again = await listen(t, path, mestre.cookie);
  const open = (await call(rolls, 'POST', master({ id: 'aberta', hidden: false }), mestre)).content;
  await until(() => m.named.length === 2 && again.named.length === 2 && b.named.length === 1 && late.named.length === 1);
  assert.deepEqual(m.named, [{ event: 'master', data: secret }, { event: 'master', data: open }]);
  assert.deepEqual([b.named, late.named], [[{ event: 'master', data: open }], [{ event: 'master', data: open }]]);

  const reveal = `${rolls}/${secret.id}/reveal`;
  const shown = (await call(reveal, 'POST', undefined, { ...mestre, status: 200 })).content;
  assert.deepEqual(shown, { ...secret, hidden: false, revealed: true });
  const { age, ...same } = (await call(reveal, 'POST', undefined, { ...mestre, status: 200 })).content;
  assert.deepEqual({ ...same, age: 0 }, shown);
  assert.ok(age >= 0);
  await call(`/characters/${vento}/rolls`, 'POST', roll(), ana);
  await until(() => [m, b, late, again].every(l => l.got.length === 1));
  for (const l of [m, b, late, again]) {
    assert.deepEqual(l.named.filter(e => e.data.revealed), [{ event: 'master', data: shown }]);
  }
  // No reenvio a quem conecta, ela aparece uma vez só, já revelada.
  const last = await listen(t, path, bia.cookie);
  await until(() => last.got.length === 1);
  assert.deepEqual(last.named.map(e => [e.data.id, e.data.hidden]), [[open.id, false], [secret.id, false]]);
});

test('Reenviar o mesmo id não muda a rolagem do mestre nem a joga de novo', async t => {
  const { call, url, id, mestre, bia } = await setup(t);
  const rolls = `/campaigns/${id}/rolls`, b = await listen(t, url + rolls, bia.cookie);
  const secret = (await call(rolls, 'POST', master(), mestre)).content;
  const twice = (await call(rolls, 'POST', master({ hidden: false, test: 'Outro' }), mestre)).content;
  assert.deepEqual({ ...twice, age: 0 }, secret);
  await call(`${rolls}/${secret.id}/reveal`, 'POST', undefined, mestre);
  const after = (await call(rolls, 'POST', master(), mestre)).content;
  assert.deepEqual([after.hidden, after.revealed], [false, true]);
  await call(rolls, 'POST', master({ id: 'fim', hidden: false }), mestre);
  await until(() => b.named.length === 2);
  assert.deepEqual(b.named.map(e => [e.data.test, e.data.revealed]), [[master().test, true], [master().test, false]]);
  assert.equal((await call(rolls + '/today', 'GET', undefined, mestre)).content.length, 2);
});

test('Revelar fora da lista, ou a oculta de um jogador, dá 404 com frase clara', async t => {
  const { call, url, id, mestre, ana, bia, vento } = await setup(t);
  const rolls = `/campaigns/${id}/rolls`, b = await listen(t, url + rolls, bia.cookie);
  await call(`/characters/${vento}/rolls`, 'POST', roll({ hidden: true }), ana);
  const other = (await call('/campaigns', 'POST', { name: 'Outra' }, mestre)).content.id;
  const away = (await call(`/campaigns/${other}/rolls`, 'POST', master(), mestre)).content.id;
  for (const lost of [`${vento}:luta:1`, away, 'nada']) {
    const { content } = await call(`${rolls}/${encodeURIComponent(lost)}/reveal`, 'POST', undefined, { ...mestre, status: 404 });
    assert.equal(content.message, 'Esta rolagem não está mais na lista.');
  }
  await call(rolls, 'POST', master({ hidden: false }), mestre);
  await until(() => b.named.length === 1);
  assert.deepEqual(b.got, []);
});

test('O suspense chega a todos sem rolagem nenhuma, e a quem conecta logo depois', async t => {
  const { call, url, id, mestre, ana, bia } = await setup(t);
  const path = `${url}/campaigns/${id}/rolls`, b = await listen(t, path, bia.cookie);
  assert.deepEqual((await call(`/campaigns/${id}/suspense`, 'POST', undefined, { ...mestre, status: 200 })).content, { ok: true });
  await until(() => b.named.length === 1);
  assert.deepEqual(b.named, [{ event: 'suspense', data: { age: 0 } }]);
  const late = await listen(t, path, ana.cookie);
  await until(() => late.named.length === 1);
  assert.deepEqual(Object.keys(late.named[0].data), ['age']);
  assert.ok(late.named[0].data.age >= 0 && late.named[0].data.age < 12_000);
  assert.deepEqual((await call(`/campaigns/${id}/rolls/today`, 'GET', undefined, mestre)).content, []);
});

test('As rotas do mestre não existem para jogador nem para estranho, e só aceitam rolagens possíveis', async t => {
  const { call, id, mestre, ana, fora } = await setup(t);
  const base = `/campaigns/${id}`, secret = (await call(base + '/rolls', 'POST', master(), mestre)).content.id;
  for (const who of [ana, fora]) for (const [path, method, body] of [
    ['/dice', 'GET'], ['/dice', 'PATCH', { color: 'verde' }], ['/rolls', 'POST', master()], ['/rolls/today', 'GET'],
    [`/rolls/${secret}/reveal`, 'POST'], ['/suspense', 'POST'],
  ] as const) await call(base + path, method, body, { ...who, status: 404 });
  const group = master().groups[0], d6 = { faces: 6, value: 1, kept: true };
  for (const wrong of [
    { groups: [] }, { groups: Array(7).fill(group) }, { groups: [{ ...group, dice: [] }] }, { groups: [{ ...group, dice: Array(11).fill(d6) }] },
    { groups: [{ ...group, total: null }] }, { groups: [{ ...group, total: 1.5 }] }, { groups: [{ ...group, dice: [{ ...d6, value: 7 }] }] },
    { set: 'osso' }, { test: ' ' }, { id: '' }, { id: 'a/b' }, { hidden: undefined }, { extra: 1 },
  ]) await call(base + '/rolls', 'POST', master(wrong), { ...mestre, status: 400 });
  await call(base + '/rolls', 'POST', master({ id: 'cheia', groups: Array(6).fill({ dice: Array(10).fill(d6), total: 10 }) }), { ...mestre, status: 200 });
});

test('Rolar, revelar e fazer suspense dividem o limite por minuto', async t => {
  const { call, id, mestre } = await setup(t);
  const secret = (await call(`/campaigns/${id}/rolls`, 'POST', master(), mestre)).content.id;
  for (let i = 1; i < 90; i++) await call(`/campaigns/${id}/suspense`, 'POST', undefined, mestre);
  for (const path of ['suspense', `rolls/${secret}/reveal`]) await call(`/campaigns/${id}/${path}`, 'POST', undefined, { ...mestre, status: 429 });
  await call(`/campaigns/${id}/rolls`, 'POST', master(), { ...mestre, status: 429 });
});

test('A lista do dia traz tudo, da mais nova para a mais antiga, e a troca de dado fica no lugar', async t => {
  const { call, id, mestre, ana, bia, vento, brasa } = await setup(t);
  const today = async () => (await call(`/campaigns/${id}/rolls/today`, 'GET', undefined, mestre)).content;
  assert.deepEqual(await today(), []);
  await call(`/characters/${vento}/rolls`, 'POST', roll({ hidden: true }), ana);
  const secret = (await call(`/campaigns/${id}/rolls`, 'POST', master(), mestre)).content;
  await call(`/characters/${brasa}/rolls`, 'POST', roll(), bia);
  const before = await today();
  assert.deepEqual(before.map((l: any) => [l.kind, l.roll.id, l.roll.hidden]), [
    ['player', brasa + ':luta:1', false], ['master', secret.id, true], ['player', vento + ':luta:1', true],
  ]);
  await new Promise(r => setTimeout(r, 30));
  await call(`/characters/${vento}/rolls`, 'POST', roll({ hidden: true, total: 9, only: 1 }), ana);
  await call(`/campaigns/${id}/rolls/${secret.id}/reveal`, 'POST', undefined, mestre);
  const after = await today();
  assert.deepEqual(after.map((l: any) => l.roll.id), before.map((l: any) => l.roll.id));
  assert.deepEqual([after[2].roll.total, after[1].roll.hidden, after[1].roll.revealed], [9, false, true]);
  // A idade é a de quando foi feita, e não a da troca nem a de revelar.
  for (const i of [1, 2]) assert.ok(after[i].roll.age >= before[i].roll.age + 25);
});

test('A lista guarda 500 por campanha e 12 horas, mesmo sem rolagem nova, e some com a campanha', t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1_000_000 });
  const rolls = new Rolls(), audience = { masterId: 'm', players: new Set<string>() };
  t.after(() => rolls.onModuleDestroy());
  const send = (campaign: string, n: number) => rolls.play(campaign, {
    ...roll(), set: 'circuito', id: 'x:' + n, characterId: 'x', name: 'X', color: 'verde',
  }, audience);
  for (let i = 0; i < 501; i++) send('a', i);
  send('b', 0);
  assert.deepEqual([rolls.today('a').length, rolls.today('a')[0].roll.id, rolls.today('a')[499].roll.id], [500, 'x:500', 'x:1']);
  rolls.forget('b');
  assert.deepEqual(rolls.today('b'), []);
  t.mock.timers.tick(12 * 3_600_000 - 1);
  assert.equal(rolls.today('a').length, 500);
  t.mock.timers.tick(3_600_000);
  assert.equal(rolls['day'].size, 0);
});

test('O mestre tem a sua cor, distinta das dos jogadores', async t => {
  const { call, id, mestre, ana, vento } = await setup(t);
  const a = (await call(`/characters/${vento}/dice`, 'GET', undefined, ana)).content;
  const m = (await call(`/campaigns/${id}/dice`, 'GET', undefined, mestre)).content;
  assert.deepEqual([m.campaignId, m.taken], [id, [a.color]]);
  assert.notEqual(m.color, a.color);
  await call(`/campaigns/${id}/dice`, 'PATCH', { color: a.color }, { ...mestre, status: 409 });
  await call(`/campaigns/${id}/dice`, 'PATCH', { color: 'cinza' }, { ...mestre, status: 400 });
  const free = diceColors.find(c => c !== a.color && c !== m.color)!;
  assert.deepEqual((await call(`/campaigns/${id}/dice`, 'PATCH', { color: free }, mestre)).content, { ...m, color: free });
  await call(`/characters/${vento}/dice`, 'PATCH', { color: free }, { ...ana, status: 409 });
  assert.equal((await call(`/campaigns/${id}/rolls`, 'POST', master(), mestre)).content.color, free);
});

test('Excluir a campanha encerra as conexões dela', async t => {
  const { call, url, id, mestre, bia } = await setup(t);
  const b = await listen(t, `${url}/campaigns/${id}/rolls`, bia.cookie);
  await call(`/campaigns/${id}`, 'DELETE', undefined, mestre);
  await until(() => b.ended);
});
