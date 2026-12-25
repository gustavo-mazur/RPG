// O que o site novo pede da API: áreas do caderno, etapa do rascunho, aba Personagem, Desfazer em cadeia e extrato.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { applySection, emptySheet } from '@rpg/rules';
import type { Sheet } from '@rpg/schemas';
import { Note, NoteArea, Operation } from '../src/entities';
import { Areas1798070400000 } from '../src/migrations/areas';
import { Dice1798243200000 } from '../src/migrations/dice';
import { Campaigns1797969600000 } from '../src/migrations/campaigns';
import { Initial1797624000000 } from '../src/migrations/initial';
import { digest } from '../src/security';
import { recruit, server } from './support';

const defaults = ['Sessões', 'Pessoas', 'Lugares', 'Pistas', 'Pendências'];
const now = () => new Date().toISOString();
const op = (revision: number) => ({ revision, operationId: randomUUID() });
type Area = { id: string; name: string };
type Context = Parameters<typeof server>[0];

async function setup(t: Context) {
  const api = await server(t);
  const ana = await api.register('Ana', 'ana@example.org');
  const a = { cookie: ana.cookie };
  const create = async (who = a) => '/characters/' + (await api.call('/characters', 'POST', {}, who)).content.id;
  const get = async (path: string, who = a) => (await api.call(path, 'GET', undefined, who)).content;
  return { ...api, ana, a, create, get, path: await create() };
}

// A ficha de Ana na campanha de Marta, em que Bia também joga, e um link de leitura.
async function shared(t: Context) {
  const api = await setup(t);
  const { call, register, a, path } = api;
  const m = { cookie: (await register('Marta', 'marta@example.org')).cookie };
  const b = { cookie: (await register('Bia', 'bia@example.org')).cookie };
  const campaign = '/campaigns/' + (await call('/campaigns', 'POST', { name: 'Porto' }, m)).content.id;
  const { code } = (await call(campaign, 'GET', undefined, m)).content;
  for (const who of [a, b]) await call('/campaigns/join', 'POST', { code }, who);
  await call(campaign + '/characters', 'POST', { characterId: path.split('/').pop() }, a);
  const { token } = (await call(path + '/shares', 'POST', {}, a)).content;
  const link = { headers: { Authorization: 'Bearer ' + token } };
  return { ...api, m, b, campaign, link };
}

/** Uma ficha concluída, com as ações dela. A revisão vem sempre da última resposta. */
async function playing(t: Context, money = 0) {
  const api = await setup(t);
  const { call, a, path } = api;
  await call(path, 'PATCH', { ...op(0), sheet: { ...recruit(), money } }, a);
  let current = (await call(path + '/complete', 'POST', op(1), a)).content as { revision: number; sheet: Sheet };
  const act = async (action: string, patch: Partial<Sheet>, extra: object = {}) => {
    const body = { ...op(current.revision), action, sheet: { ...current.sheet, ...patch }, ...extra };
    current = (await call(path + '/actions', 'POST', body, a)).content;
    return body.operationId;
  };
  const edit = async (patch: Partial<Sheet>) => {
    current = (await call(path, 'PATCH', { ...op(current.revision), sheet: { ...current.sheet, ...patch } }, a)).content;
  };
  const undo = async (id: string, status?: number) => {
    const { content } = await call(path + '/actions/' + id + '/undo', 'POST', op(current.revision), { ...a, status });
    if (status === undefined) current = content;
  };
  const next = async () => (await api.get(path + '/actions'))
    .filter((log: { canUndo: boolean }) => log.canUndo).map((log: { id: string }) => log.id);
  return { ...api, act, edit, undo, next, now: () => current };
}

test('Áreas: começam prontas, e criar, renomear e excluir mantém as notas', async t => {
  const { call, a, get, path } = await setup(t);
  const areas = path + '/note-areas', notes = path + '/notes';
  const first: Area[] = await get(areas);
  assert.deepEqual(first.map(area => area.name), defaults);
  assert.deepEqual(Object.keys(first[0]).sort(), ['id', 'name']);

  const mine = { id: randomUUID(), name: '  Facções ' };
  assert.deepEqual((await call(areas, 'POST', mine, a)).content, { id: mine.id, name: 'Facções' });
  assert.deepEqual((await call(areas, 'POST', mine, a)).content, { id: mine.id, name: 'Facções' });
  assert.deepEqual((await call(areas + '/' + mine.id, 'PATCH', { name: 'Grupos' }, a)).content, { id: mine.id, name: 'Grupos' });
  assert.deepEqual((await get(areas)).map((area: Area) => area.name), [...defaults, 'Grupos']);
  for (const name of ['', '   ', 'a'.repeat(41)]) {
    await call(areas, 'POST', { id: randomUUID(), name }, { ...a, status: 400 });
    await call(areas + '/' + mine.id, 'PATCH', { name }, { ...a, status: 400 });
  }

  const text = { title: 'Ordem', body: 'Texto.' };
  const note = { id: randomUUID(), ...text, areaId: mine.id, pinned: true };
  const created = (await call(notes, 'POST', note, a)).content;
  assert.deepEqual([created.areaId, created.pinned], [mine.id, true]);
  const one = notes + '/' + note.id;
  // O site antigo salva só o texto: área e fixação ficam.
  const kept = (await call(one, 'PATCH', { revision: 0, ...text }, a)).content;
  assert.deepEqual([kept.revision, kept.areaId, kept.pinned], [1, mine.id, true]);
  const moved = (await call(one, 'PATCH', { revision: 1, ...text, areaId: first[0].id, pinned: false }, a)).content;
  assert.deepEqual([moved.areaId, moved.pinned], [first[0].id, false]);
  assert.equal((await call(one, 'PATCH', { revision: 2, ...text, areaId: null }, a)).content.areaId, null);
  await call(one, 'PATCH', { revision: 3, ...text, areaId: mine.id }, a);

  await call(areas + '/' + mine.id, 'DELETE', undefined, a);
  await call(areas + '/' + mine.id, 'DELETE', undefined, { ...a, status: 404 });
  // A nota fica, sem área e com a mesma revisão: quem a tinha aberta continua salvando.
  const [left] = await get(notes);
  assert.deepEqual([left.id, left.body, left.areaId, left.revision], [note.id, 'Texto.', null, 4]);
  await call(one, 'PATCH', { revision: 4, ...text, areaId: mine.id }, { ...a, status: 400 });
  await call(one, 'PATCH', { revision: 4, ...text }, a);

  for (const { id } of first) await call(areas + '/' + id, 'DELETE', undefined, a);
  assert.deepEqual(await get(areas), []);
  for (let i = 0; i < 30; i++) await call(areas, 'POST', { id: randomUUID(), name: 'Área ' + i }, a);
  await call(areas, 'POST', { id: randomUUID(), name: 'Demais' }, { ...a, status: 400 });

  // Duplicar leva as áreas iniciais, sem as notas. Excluir a ficha apaga as áreas.
  const copy = '/characters/' + (await call(path + '/duplicate', 'POST', {}, a)).content.id;
  assert.deepEqual((await get(copy + '/note-areas')).map((area: Area) => area.name), defaults);
  assert.deepEqual(await get(copy + '/notes'), []);
});

test('Áreas: de outra ficha é recusada, e só o dono as alcança', async t => {
  const { call, db, a, b, m, link, get, create, path, campaign } = await shared(t);
  const areas = path + '/note-areas';
  const [area]: Area[] = await get(areas);
  const second = await create(), hers = await create(b);
  const text = { title: '', body: '' };

  for (const [who, other] of [[a, second], [b, hers]] as const) {
    const note = { id: randomUUID(), ...text };
    await call(other + '/notes', 'POST', { ...note, areaId: area.id }, { ...who, status: 400 });
    await call(other + '/notes', 'POST', note, who);
    await call(other + '/notes/' + note.id, 'PATCH', { revision: 0, ...text, areaId: area.id }, { ...who, status: 400 });
    const elsewhere = other + '/note-areas';
    const reused = await call(elsewhere, 'POST', { id: area.id, name: 'x' }, { ...who, status: 404 });
    assert.ok(!reused.bytes.toString().includes(area.name));
    await call(elsewhere + '/' + area.id, 'PATCH', { name: 'x' }, { ...who, status: 404 });
    await call(elsewhere + '/' + area.id, 'DELETE', undefined, { ...who, status: 404 });
  }
  // A mestre, a colega e o link de leitura.
  for (const [who, status] of [[m, 404], [b, 404], [link, 401]] as const) {
    await call(areas, 'GET', undefined, { ...who, status });
    await call(areas, 'POST', { id: randomUUID(), name: 'x' }, { ...who, status });
    await call(areas + '/' + area.id, 'PATCH', { name: 'x' }, { ...who, status });
    await call(areas + '/' + area.id, 'DELETE', undefined, { ...who, status });
  }
  assert.deepEqual((await get(areas)).map((x: Area) => x.name), defaults);
  // O caderno da mestre fixa notas, e não tem áreas.
  const pinned = { id: randomUUID(), ...text, pinned: true };
  assert.equal((await call(campaign + '/notes', 'POST', pinned, m)).content.pinned, true);
  await call(campaign + '/notes', 'POST', { id: randomUUID(), ...text, areaId: area.id }, { ...m, status: 400 });

  await call(path, 'DELETE', undefined, a);
  await db.read(async em => assert.equal(await em.countBy(NoteArea, { characterId: path.split('/').pop() }), 0));
});

test('Etapa do rascunho e campanha na lista de personagens, só para o dono', async t => {
  const { call, a, b, m, link, get, path, campaign } = await shared(t);
  const id = path.split('/').pop();
  const before = await get(path);
  assert.equal(before.step, 1);
  assert.deepEqual((await call(path + '/step', 'PATCH', { step: 5 }, a)).content, { step: 5 });
  // Só a etapa muda: nem a revisão, nem a data, nem o histórico.
  assert.deepEqual(await get(path), { ...before, step: 5 });
  assert.deepEqual(await get(path + '/actions'), []);
  for (const step of [0, 8, 1.5, '3', null]) await call(path + '/step', 'PATCH', { step }, { ...a, status: 400 });
  for (const [who, status] of [[m, 404], [b, 404], [link, 401]] as const) {
    await call(path + '/step', 'PATCH', { step: 2 }, { ...who, status });
    await call(path + '/money', 'GET', undefined, { ...who, status });
  }

  // A ficha salva não apaga a etapa, e a cópia do rascunho reabre no mesmo lugar.
  await call(path, 'PATCH', { ...op(0), sheet: { ...before.sheet, name: 'Iara' } }, a);
  const copy = (await call(path + '/duplicate', 'POST', {}, a)).content.id;
  const listed = await get('/characters');
  const row = (key: string) => listed.find((item: { id: string }) => item.id === key);
  assert.deepEqual([row(id!).step, row(id!).campaign], [5, { id: campaign.split('/').pop(), name: 'Porto' }]);
  assert.deepEqual([row(copy).step, row(copy).campaign], [5, null]);

  const read = await get(campaign + '/characters/' + id, m);
  const open = (await call('/shared/character', 'GET', undefined, link)).content;
  for (const seen of [read, open]) assert.ok(!('step' in seen) && !('campaign' in seen));
  await call(campaign + '/characters/' + id, 'DELETE', undefined, a);
  assert.ok((await get('/characters')).every((item: { campaign: unknown }) => item.campaign === null));
});

test('Aba Personagem: as quatro partes em uma ação, que volta inteira', async t => {
  const { call, a, get, path, act, undo, now } = await playing(t);
  await act('Dano', { pv: 10, pe: 3 });
  const { sheet, revision } = now();
  const next = applySection(sheet, 'character', {
    ...sheet, attributes: { ...sheet.attributes, vigor: sheet.attributes.vigor - 1, destreza: sheet.attributes.destreza + 1 },
    abilities: sheet.abilities.slice(1), skills: sheet.skills.slice(0, -1),
  });
  const body = { ...op(revision), action: 'x', section: 'character', sheet: next };
  const refused = (patch: object) => call(path + '/actions', 'POST', { ...body, ...patch }, { ...a, status: 400 });
  await refused({ section: undefined });
  await refused({ section: 'attributes' });
  await refused({ sheet: { ...next, money: 9 } });
  await refused({ sheet: { ...next, name: 'Outra' } });
  await refused({ sheet: { ...next, pv: next.pv + 1 } });
  const over = { ...sheet, attributes: { ...sheet.attributes, destreza: sheet.attributes.destreza + 1 } };
  await refused({ sheet: applySection(sheet, 'character', over) });

  const id = await act('x', next, { section: 'character' });
  assert.deepEqual(now().sheet, next);
  assert.equal((await get(path + '/actions'))[0].action, 'Personagem editado');
  await undo(id);
  assert.deepEqual(now().sheet, sheet);
});

test('Desfazer volta várias ações em sequência e para na primeira edição', async t => {
  const { act, edit, undo, next, now } = await playing(t);
  const full = now().sheet.pv;
  const old = await act('Antes da edição', { pv: full - 1 });
  await edit({ motivation: 'Voltar para casa.' });
  assert.deepEqual(await next(), []);
  await undo(old, 409);

  const [one, two, three] = [await act('1', { pv: full - 2 }), await act('2', { pv: full - 3 }), await act('3', { pv: full - 4 })];
  assert.deepEqual(await next(), [three]);
  await undo(two, 409);
  await undo(three);
  assert.equal(now().sheet.pv, full - 3);
  await undo(three, 409);
  assert.deepEqual(await next(), [two]);
  await undo(two);
  assert.equal(now().sheet.pv, full - 2);

  // Uma ação nova no meio da cadeia volta primeiro, e depois a cadeia continua.
  const four = await act('4', { pv: full - 9 });
  await undo(one, 409);
  await undo(four);
  await undo(one);
  assert.deepEqual([now().sheet.pv, now().sheet.motivation], [full - 1, 'Voltar para casa.']);
  assert.deepEqual(await next(), []);
  await undo(old, 409);
});

test('Desfazer em cadeia para na conclusão da criação, e repetir o envio não volta outra ação', async t => {
  const { call, a, path, act, next, now, get } = await playing(t);
  const start = now().sheet;
  const one = await act('1', { pv: 5 }), two = await act('2', { pv: 4 });
  const body = op(now().revision);
  const route = path + '/actions/' + two + '/undo';
  const first = (await call(route, 'POST', body, a)).content;
  assert.deepEqual((await call(route, 'POST', body, a)).content, first);
  assert.equal((await get(path)).sheet.pv, 5);
  assert.deepEqual(await next(), [one]);
  await call(path + '/actions/' + one + '/undo', 'POST', op(first.revision), a);
  assert.deepEqual((await get(path)).sheet, start);
  assert.deepEqual(await next(), []);
});

test('Extrato: sai do histórico, com saldo inicial, valores e desfeitas', async t => {
  const { call, a, get, path, act, edit, undo } = await playing(t, 100);
  const money = path + '/money';
  assert.deepEqual(await get(money), { initial: 100, balance: 100, entries: [] });
  const sale = await act('Entrada de 50.1 · Venda', { money: 150.1 });
  await act('Dano', { pv: 5 });
  await edit({ motivation: 'x' });
  const spend = await act('Saída de 0.2 · Café', { money: 149.9 });
  await undo(spend);

  const view = await get(money);
  assert.deepEqual([view.initial, view.balance], [100, 150.1]);
  assert.deepEqual(Object.keys(view.entries[0]).sort(), ['action', 'amount', 'balance', 'createdAt', 'id', 'undoes', 'undone']);
  type Entry = { action: string; amount: number; balance: number; undoes: string | null; undone: boolean };
  assert.deepEqual(view.entries.map((e: Entry) => [e.action, e.amount, e.balance, e.undoes, e.undone]), [
    ['Desfeita · Saída de 0.2 · Café', 0.2, 150.1, spend, false],
    ['Saída de 0.2 · Café', -0.2, 149.9, null, true],
    ['Entrada de 50.1 · Venda', 50.1, 150.1, null, false],
  ]);
  assert.equal(view.entries[2].id, sale);

  // A cópia de uma ficha em jogo começa com o saldo dela, sem lançamentos.
  const copy = (await call(path + '/duplicate', 'POST', {}, a)).content;
  const other = '/characters/' + copy.id;
  await call(other + '/actions', 'POST', { ...op(0), action: 'Saída', sheet: { ...copy.sheet, money: 100 } }, a);
  const { initial, entries } = await get(other + '/money');
  assert.deepEqual([initial, entries.length, entries[0].amount], [150.1, 1, -50.1]);
});

const token = 'a'.repeat(43);
const cookie = 'rpg_sid=' + token;
const noteId = randomUUID();

// O banco como está em uso: as duas migrações publicadas e linhas em todas as tabelas afetadas.
async function published(database: string) {
  const old = new DataSource({
    type: 'better-sqlite3', database, migrations: [Initial1797624000000, Campaigns1797969600000], migrationsRun: true,
  });
  await old.initialize();
  const sheet = JSON.stringify({ ...emptySheet(), name: 'Vento', pv: 5 });
  const full = JSON.stringify({ ...emptySheet(), name: 'Vento', pv: 9 });
  await old.query(`INSERT INTO users VALUES ('u', 'Ana', 'ana@example.org', 'x'), ('m', 'Marta', 'marta@example.org', 'x')`);
  await old.query('INSERT INTO sessions VALUES (?, ?, ?)', [digest(token), 'u', Date.now() + 60_000]);
  for (const id of ['c', 'd']) {
    await old.query('INSERT INTO characters VALUES (?, ?, ?, ?, ?, ?, ?)', [id, 'u', 'playtest-1', 2, 1, now(), sheet]);
  }
  for (const [id, revision, before, result] of [['um', 1, full, full], ['dois', 2, full, sheet]] as const) {
    await old.query('INSERT INTO operations VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['c', id, 'x', revision, 'action', id, now(), null, before, '{"sheet":' + result + '}']);
  }
  await old.query('INSERT INTO campaigns VALUES (?, ?, ?, ?, ?)', ['p', 'Porto', 'm', 'PORTO234', now()]);
  await old.query('INSERT INTO campaign_members VALUES (?, ?, ?)', ['p', 'u', now()]);
  await old.query('INSERT INTO campaign_characters VALUES (?, ?, ?)', ['c', 'p', now()]);
  const note = 'INSERT INTO notes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  await old.query(note, [noteId, 'c', null, null, 'Minha', 'Texto.', 7, '2026-12-23', '2026-12-23']);
  await old.query(note, [randomUUID(), null, 'p', 'c', 'Da mestre', 'Texto.', 1, '2026-12-23', '2026-12-23']);
  await old.destroy();
}

test('Migração: o banco em uso ganha áreas, fixação e etapa sem perder nada', async t => {
  let file = '';
  const { call, db } = await server(t, async database => { file = database; await published(database); });
  const get = async (path: string) => (await call(path, 'GET', undefined, { cookie })).content;
  for (const id of ['c', 'd']) {
    assert.deepEqual((await get('/characters/' + id + '/note-areas')).map((area: Area) => area.name), defaults);
  }
  assert.deepEqual(await get('/characters/c/notes'), [{
    id: noteId, title: 'Minha', body: 'Texto.', revision: 7, createdAt: '2026-12-23', updatedAt: '2026-12-23',
    aboutId: null, areaId: null, pinned: false,
  }]);
  const text = { revision: 7, title: 'Minha', body: 'Mais.' };
  await call('/characters/c/notes/' + noteId, 'PATCH', text, { cookie });
  await db.read(async em => {
    assert.equal(await em.count(Note), 2);
    assert.equal((await em.findOneByOrFail(Note, { campaignId: 'p' })).aboutId, 'c');
    assert.equal(await em.count(Operation), 2);
    assert.deepEqual(await em.query('PRAGMA foreign_key_check'), []);
    assert.deepEqual(await em.query('PRAGMA integrity_check'), [{ integrity_check: 'ok' }]);
  });
  const opened = await get('/characters/c');
  assert.deepEqual([opened.revision, opened.step, opened.sheet.pv], [2, 1, 5]);
  // O histórico antigo já serve ao Desfazer em cadeia.
  const undone = (await call('/characters/c/actions/dois/undo', 'POST', op(2), { cookie })).content;
  assert.equal(undone.sheet.pv, 9);
  await call('/characters/c/actions/um/undo', 'POST', op(3), { cookie });

  // Uma área excluída não volta quando a API sobe de novo com o mesmo banco.
  const [area] = await get('/characters/c/note-areas');
  await call('/characters/c/note-areas/' + area.id, 'DELETE', undefined, { cookie });
  const again = new DataSource({
    type: 'better-sqlite3', database: file, migrationsRun: true,
    migrations: [Initial1797624000000, Campaigns1797969600000, Areas1798070400000, Dice1798243200000],
  });
  await again.initialize();
  const left = await again.query(`SELECT name FROM note_areas WHERE characterId = 'c' ORDER BY position`);
  assert.deepEqual(left.map((row: { name: string }) => row.name), defaults.slice(1));
  // A API anterior, que não conhece as colunas novas, ainda grava neste banco.
  await again.query(`INSERT INTO characters (id, owner, version, revision, active, updatedAt, sheet)
    VALUES ('e', 'u', 'playtest-1', 0, 0, '', '{}')`);
  await again.query(`INSERT INTO notes (id, characterId, title, body, revision, createdAt, updatedAt)
    VALUES ('n', 'e', '', '', 0, '', '')`);
  assert.deepEqual(await again.query(`SELECT areaId, pinned FROM notes WHERE id = 'n'`), [{ areaId: null, pinned: 0 }]);
  // Desfazer as migrações mantém fichas e notas.
  await again.undoLastMigration();
  await again.undoLastMigration();
  assert.deepEqual(await again.query('SELECT COUNT(*) AS n FROM notes'), [{ n: 3 }]);
  await again.destroy();
});
