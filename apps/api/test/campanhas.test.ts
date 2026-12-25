import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Character, Note } from '../src/entities';
import { server } from './support';

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 1, 2, 3]).toString('base64');
const upload = { image: jpeg, thumb: jpeg, crop: { x: 0.5, y: 0.5, zoom: 1 } };
const secretWord = 'xiquexique';
const basicKeys = ['id', 'mine', 'name', 'player', 'portrait'];
const invalid = 'Convite inválido ou trocado pelo mestre.';

async function setup(t: Parameters<typeof server>[0]) {
  const api = await server(t);
  const { call, register, db } = api;
  const mestre = await register('Marta', 'marta@example.org');
  const ana = await register('Ana', 'ana@example.org');
  const bia = await register('Bia', 'bia@example.org');
  const estranho = await register('Estevão', 'estevao@example.org');
  const master = { cookie: mestre.cookie };
  const campaign = (await call('/campaigns', 'POST', { name: 'Porto Cinza' }, master)).content;
  const path = '/campaigns/' + campaign.id;
  const open = async (who = master) => (await call(path, 'GET', undefined, who)).content;
  const { code } = await open();

  async function character(who: { cookie: string }, values: object = {}) {
    const sheet = (await call('/characters', 'POST', {}, who)).content;
    await db.write(em => em.update(Character, { id: sheet.id }, { sheet: { ...sheet.sheet, ...values } }));
    return sheet.id as string;
  }
  const join = (who: { cookie: string }) => call('/campaigns/join', 'POST', { code }, { ...who, status: 200 });
  const bring = (who: { cookie: string }, characterId: string) =>
    call(path + '/characters', 'POST', { characterId }, who);
  const writeNote = (characterId: string) => db.write(em => em.insert(Note, {
    id: characterId, characterId, campaignId: null, aboutId: null, title: secretWord, body: secretWord,
    revision: 0, createdAt: '2026-12-23', updatedAt: '2026-12-23',
  }));

  const a = { cookie: ana.cookie };
  const b = { cookie: bia.cookie };
  return {
    ...api, mestre, ana, bia, estranho, master, a, b, x: { cookie: estranho.cookie },
    campaign, path, code: code as string, open, character, join, bring, writeNote,
  };
}

test('Criar, listar, convidar, entrar e renomear', async t => {
  const { call, master, a, ana, campaign, path, code, open, join } = await setup(t);
  assert.deepEqual(campaign, { id: campaign.id, name: 'Porto Cinza', role: 'master' });
  assert.match(code, /^[2-9A-HJKMNP-Z]{8}$/);
  await call('/campaigns', 'POST', { name: '   ' }, { ...master, status: 400 });
  await call('/campaigns', 'POST', { name: 'a'.repeat(81) }, { ...master, status: 400 });
  await call('/campaigns', 'GET', undefined, { status: 401 });

  // Minúsculas, hífen e espaço valem o mesmo código.
  const typed = ' ' + code.slice(0, 4).toLowerCase() + '-' + code.slice(4).toLowerCase() + ' ';
  const invite = (await call('/campaigns/invites/' + encodeURIComponent(typed), 'GET', undefined, a)).content;
  assert.deepEqual(invite, { id: campaign.id, name: 'Porto Cinza', masterName: 'Marta', role: null });
  assert.equal((await call('/campaigns/invites/' + code, 'GET', undefined, master)).content.role, 'master');
  const joined = (await call('/campaigns/join', 'POST', { code: typed }, { ...a, status: 200 })).content;
  assert.deepEqual(joined, { id: campaign.id, name: 'Porto Cinza', role: 'player' });
  await join(a);
  assert.equal((await call('/campaigns/invites/' + code, 'GET', undefined, a)).content.role, 'player');
  assert.deepEqual((await open()).members, [{ id: ana.id, name: 'Ana' }]);

  assert.deepEqual((await call('/campaigns', 'GET', undefined, a)).content, [{ ...joined, masterName: 'Marta', characters: [] }]);
  assert.deepEqual((await call('/campaigns', 'GET', undefined, master)).content, [{ ...campaign, masterName: 'Marta', characters: [] }]);

  const wrong = await call('/campaigns/join', 'POST', { code: '22222222' }, { ...a, status: 404 });
  assert.equal(wrong.content.message, invalid);
  await call('/campaigns/invites/22222222', 'GET', undefined, { ...a, status: 404 });
  await call('/campaigns/join', 'POST', { code }, { ...master, status: 409 });

  assert.equal((await call(path, 'PATCH', { name: 'Porto Negro' }, master)).content.name, 'Porto Negro');
  await call(path, 'PATCH', { name: '' }, { ...master, status: 400 });
});

test('Estranho, jogadora e mestre recebem 404 no que não é deles', async t => {
  const { call, master, a, b, x, ana, path, character, join, bring } = await setup(t);
  await join(a);
  await join(b);
  const id = await character(a);
  await bring(a, id);

  const masterOnly: [string, string, object?][] = [
    [path, 'PATCH', { name: 'Outro' }], [path, 'DELETE'], [path + '/code', 'POST', {}],
    [path + '/members/' + ana.id, 'DELETE'], [path + '/characters/' + id, 'GET'],
  ];
  const playerOnly: [string, string, object?][] = [
    [path + '/leave', 'POST', {}], [path + '/characters/' + id, 'DELETE'],
  ];
  const everyone: [string, string, object?][] = [
    [path, 'GET'], [path + '/characters', 'POST', { characterId: id }], ...masterOnly, ...playerOnly,
  ];
  for (const [route, method, body] of everyone) await call(route, method, body, { ...x, status: 404 });
  for (const [route, method, body] of masterOnly) await call(route, method, body, { ...b, status: 404 });
  // A própria dona da ficha não usa a rota de leitura do mestre.
  await call(path + '/characters/' + id, 'GET', undefined, { ...a, status: 404 });
  for (const [route, method, body] of playerOnly) await call(route, method, body, { ...master, status: 404 });
  // Só o dono retira a ficha.
  await call(path + '/characters/' + id, 'DELETE', undefined, { ...b, status: 404 });
});

test('Jogadora vê só imagem e nomes; o mestre vê os números', async t => {
  const { call, master, a, b, x, ana, path, code, open, character, join, bring, writeNote } = await setup(t);
  await join(a);
  await join(b);
  const condition = (id: string, name: string, duration: string, remaining: number) =>
    ({ id, name, description: '', origin: '', target: 'defense', value: 0, duration, remaining });
  const first = await character(a, {
    name: 'Iara', player: 'Ana Paula', pv: 7, pe: 3, overload: 2, overloadAttribute: 'vigor',
    conditions: [
      condition('1', 'Caída', 'manual', 0), condition('2', 'Atenta', 'round', 1),
      condition('3', 'Passada', 'scene', 0),
    ],
  });
  const second = await character(b, { name: 'Davi' });
  await call('/characters/' + first + '/portrait', 'POST', upload, a);
  await writeNote(first);
  await bring(a, first);
  await bring(b, second);

  const seen = await open(a);
  assert.deepEqual(Object.keys(seen).sort(), ['characters', 'id', 'masterName', 'name', 'role']);
  assert.equal(seen.masterName, 'Marta');
  for (const entry of seen.characters) assert.deepEqual(Object.keys(entry).sort(), basicKeys);
  const version = seen.characters[0].portrait;
  assert.ok(version);
  assert.deepEqual(seen.characters, [
    { id: first, name: 'Iara', player: 'Ana Paula', portrait: version, mine: true },
    // Sem o campo "jogador" preenchido, vale o nome da conta.
    { id: second, name: 'Davi', player: 'Bia', portrait: null, mine: false },
  ]);
  const text = JSON.stringify(seen);
  for (const forbidden of [code, '"pv"', '@example.org', secretWord]) assert.ok(!text.includes(forbidden), forbidden);
  await call('/characters/' + first + '/portrait/thumb', 'GET', undefined, b);
  await call('/characters/' + first + '/portrait/full', 'GET', undefined, { ...b, status: 404 });

  // A lista traz as mesmas miniaturas, para o jogador e para o mestre, sem números nem o convite.
  for (const [who, mine] of [[a, [true, false]], [master, [false, false]]] as const) {
    const listed = await call('/campaigns', 'GET', undefined, who);
    assert.deepEqual(Object.keys(listed.content[0]).sort(), ['characters', 'id', 'masterName', 'name', 'role']);
    assert.equal(listed.content[0].masterName, 'Marta');
    assert.deepEqual(listed.content[0].characters,
      seen.characters.map((entry: object, i: number) => ({ ...entry, mine: mine[i] })));
    for (const forbidden of [code, '"pv"', '@example.org', secretWord]) {
      assert.ok(!listed.bytes.toString().includes(forbidden), forbidden);
    }
  }
  assert.deepEqual((await call('/campaigns', 'GET', undefined, x)).content, []);

  const board = await open();
  assert.deepEqual(Object.keys(board).sort(), ['characters', 'code', 'id', 'members', 'name', 'role']);
  assert.deepEqual(board.members.map((m: object) => Object.keys(m).sort()), [['id', 'name'], ['id', 'name']]);
  assert.deepEqual(board.characters[0], {
    id: first, name: 'Iara', player: 'Ana Paula', portrait: version, mine: false, active: false,
    pv: 7, maxPv: 9, pe: 3, maxPe: 4, overload: 2, maxOverload: 1, defense: 11, conditions: ['Caída', 'Atenta'],
    memberId: ana.id,
  });
  assert.ok(!JSON.stringify(board).includes('@example.org'));
  assert.ok(!JSON.stringify(board).includes(secretWord));
  await call('/characters/' + first + '/portrait/full', 'GET', undefined, master);
});

test('O mestre lê a ficha levada, sem escrever nem ler anotações', async t => {
  const { call, master, a, path, character, join, bring, writeNote } = await setup(t);
  await join(a);
  const id = await character(a, { name: 'Iara' });
  const kept = await character(a);
  await call('/characters/' + id + '/profile', 'PATCH', { revision: 0, description: 'Alta.', history: '' }, a);
  await writeNote(id);
  const read = path + '/characters/' + id;
  await call(read, 'GET', undefined, { ...master, status: 404 });
  await bring(a, id);
  await bring(a, id);

  const sheet = (await call(read, 'GET', undefined, master)).content;
  assert.deepEqual(
    Object.keys(sheet).sort(), ['active', 'id', 'name', 'profile', 'revision', 'sheet', 'updatedAt', 'version'],
  );
  assert.equal(sheet.profile.description, 'Alta.');
  assert.ok(!JSON.stringify(sheet).includes(secretWord));
  await call(path + '/characters/' + kept, 'GET', undefined, { ...master, status: 404 });

  // Ficha levada a outra campanha do mesmo mestre não se lê por esta.
  const other = (await call('/campaigns', 'POST', { name: 'Outra' }, master)).content;
  await call('/campaigns/' + other.id + '/characters/' + id, 'GET', undefined, { ...master, status: 404 });

  const own = '/characters/' + id;
  const operation = { revision: 0, operationId: '00000000-0000-4000-8000-000000000000', sheet: sheet.sheet };
  const refused = { ...master, status: 404 };
  await call(own, 'PATCH', operation, refused);
  await call(own + '/actions', 'POST', { ...operation, action: 'x' }, refused);
  await call(own + '/actions', 'GET', undefined, refused);
  await call(own + '/profile', 'GET', undefined, refused);
  await call(own + '/notes', 'GET', undefined, refused);

  await call(read, 'DELETE', undefined, { ...master, status: 404 });
  await call(read, 'DELETE', undefined, a);
  await call(read, 'GET', undefined, { ...master, status: 404 });
  await call(read, 'DELETE', undefined, { ...a, status: 404 });
});

test('Levar uma ficha: dono, jogador e uma campanha por vez', async t => {
  const { call, master, a, b, path, character, join, bring, open } = await setup(t);
  await join(a);
  await join(b);
  const id = await character(a);
  await call(path + '/characters', 'POST', { characterId: id }, { ...b, status: 404 });
  // Nem o mestre leva a ficha alheia, mesmo depois de ela estar na campanha.
  await call(path + '/characters', 'POST', { characterId: id }, { ...master, status: 404 });
  const npc = await character(master);
  await call(path + '/characters', 'POST', { characterId: npc }, { ...master, status: 409 });

  await bring(a, id);
  await call(path + '/characters', 'POST', { characterId: id }, { ...master, status: 404 });
  const other = (await call('/campaigns', 'POST', { name: 'Outra' }, b)).content;
  const { code } = (await call('/campaigns/' + other.id, 'GET', undefined, b)).content;
  await call('/campaigns/join', 'POST', { code }, { ...a, status: 200 });
  const taken = await call('/campaigns/' + other.id + '/characters', 'POST', { characterId: id }, { ...a, status: 409 });
  assert.equal(taken.content.message, 'Esta ficha já está em outra campanha. Retire-a de lá primeiro.');
  assert.equal((await open()).characters.length, 1);

  // Duplicar não leva a campanha.
  const copy = (await call('/characters/' + id + '/duplicate', 'POST', {}, a)).content;
  assert.deepEqual((await open()).characters.map((c: { id: string }) => c.id), [id]);
  await call(path + '/characters/' + copy.id, 'GET', undefined, { ...master, status: 404 });
});

test('Remover, sair, trocar o convite e excluir conservam as fichas', async t => {
  const { call, master, a, b, ana, path, code, open, character, join, bring } = await setup(t);
  await join(a);
  await join(b);
  const first = await character(a);
  const second = await character(b);
  await bring(a, first);
  await bring(b, second);

  const removed = (await call(path + '/members/' + ana.id, 'DELETE', undefined, master)).content;
  assert.notEqual(removed.code, code);
  const board = await open();
  assert.equal(board.code, removed.code);
  assert.deepEqual(board.characters.map((c: { id: string }) => c.id), [second]);
  assert.equal(board.members.length, 1);
  await call(path, 'GET', undefined, { ...a, status: 404 });
  await call(path + '/characters/' + first, 'GET', undefined, { ...master, status: 404 });
  await call('/campaigns/join', 'POST', { code }, { ...a, status: 404 });
  await call('/characters/' + first, 'GET', undefined, a);
  await call(path + '/members/' + ana.id, 'DELETE', undefined, { ...master, status: 404 });

  const changed = (await call(path + '/code', 'POST', {}, { ...master, status: 200 })).content;
  assert.notEqual(changed.code, removed.code);
  await call('/campaigns/invites/' + removed.code, 'GET', undefined, { ...a, status: 404 });
  await call('/campaigns/join', 'POST', { code: changed.code }, { ...a, status: 200 });
  await bring(a, first);

  await call(path + '/leave', 'POST', {}, { ...b, status: 200 });
  assert.deepEqual((await open()).characters.map((c: { id: string }) => c.id), [first]);
  await call(path, 'GET', undefined, { ...b, status: 404 });
  await call('/characters/' + second, 'GET', undefined, b);

  await call(path, 'DELETE', undefined, master);
  await call(path, 'GET', undefined, { ...master, status: 404 });
  assert.deepEqual((await call('/campaigns', 'GET', undefined, a)).content, []);
  await call('/characters/' + first, 'GET', undefined, a);
});

test('Convite: a 21ª tentativa da mesma conta em 10 minutos recebe 429', async t => {
  const { call, a, b } = await setup(t);
  for (let i = 0; i < 10; i++) {
    await call('/campaigns/invites/22222222', 'GET', undefined, { ...a, status: 404 });
    await call('/campaigns/join', 'POST', { code: '22222222' }, { ...a, status: 404 });
  }
  await call('/campaigns/invites/22222222', 'GET', undefined, { ...a, status: 429 });
  await call('/campaigns/join', 'POST', { code: '22222222' }, { ...a, status: 429 });
  await call('/campaigns/invites/22222222', 'GET', undefined, { ...b, status: 404 });
});
