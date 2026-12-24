import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { Campaign, CampaignCharacter, CampaignMember, Note } from '../src/entities';
import { server } from './support';

const note = (title: string, body = '') => ({ id: randomUUID(), title, body });
const now = () => new Date().toISOString();

async function setup(t: Parameters<typeof server>[0]) {
  const api = await server(t);
  const ana = await api.register('Ana', 'ana@example.org');
  const { cookie } = ana;
  const sheet = (await api.call('/characters', 'POST', {}, { cookie })).content;
  const path = '/characters/' + sheet.id;
  return { ...api, cookie, sheet, path, notes: path + '/notes' };
}

test('Anotações: só o dono acessa, e o mestre e o link não as recebem', async t => {
  const { call, register, db, cookie, sheet, path, notes } = await setup(t);
  const first = note('Segredo', 'xiquexique');
  await call(notes, 'POST', first, { cookie });

  const bia = await register('Bia', 'bia@example.org');
  const caio = await register('Caio', 'caio@example.org');
  const campaignId = randomUUID();
  await db.write(async em => {
    await em.insert(Campaign, { id: campaignId, name: 'Porto', masterId: bia.id, code: 'PORTO1', createdAt: now() });
    await em.insert(CampaignMember, { campaignId, userId: caio.id, joinedAt: now() });
    await em.insert(CampaignCharacter, { characterId: sheet.id, campaignId, joinedAt: now() });
  });
  // Bia é o mestre: lê a ficha, mas as anotações respondem 404.
  for (const other of [bia.cookie, caio.cookie]) {
    const refused = { cookie: other, status: 404 };
    await call(notes, 'GET', undefined, refused);
    await call(notes, 'POST', note('Invasão'), refused);
    await call(notes, 'POST', first, refused);
    await call(notes + '/' + first.id, 'PATCH', { revision: 0, title: 'Invasão', body: '' }, refused);
    await call(notes + '/' + first.id, 'DELETE', undefined, refused);
  }
  await call(notes, 'GET', undefined, { status: 401 });

  const share = (await call(path + '/shares', 'POST', {}, { cookie })).content;
  const answers = [
    await call('/shared/character', 'GET', undefined, { headers: { Authorization: 'Bearer ' + share.token } }),
    await call(path, 'GET', undefined, { cookie }),
    await call(path, 'GET', undefined, { cookie: bia.cookie }).catch(() => null),
    await call(path + '/actions', 'GET', undefined, { cookie }),
  ];
  for (const answer of answers) assert.ok(!answer?.bytes.toString().includes('xiquexique'));
  const kept = (await call(notes, 'GET', undefined, { cookie })).content;
  assert.deepEqual(kept.map((n: { title: string }) => n.title), ['Segredo']);
});

test('Anotações: trocar o identificador não alcança a nota de outra ficha', async t => {
  const { call, register, cookie, notes } = await setup(t);
  const mine = note('Minha', 'xiquexique');
  await call(notes, 'POST', mine, { cookie });
  const second = (await call('/characters', 'POST', {}, { cookie })).content;
  const bia = await register('Bia', 'bia@example.org');
  const hers = (await call('/characters', 'POST', {}, { cookie: bia.cookie })).content;

  // Outra ficha da mesma conta e a ficha de outra conta, sempre com o id da primeira nota.
  for (const [who, id] of [[cookie, second.id], [bia.cookie, hers.id]]) {
    const other = '/characters/' + id + '/notes';
    const reused = await call(other, 'POST', { ...mine, title: 'Cópia', body: '' }, { cookie: who, status: 404 });
    assert.ok(!reused.bytes.toString().includes('xiquexique'));
    await call(other + '/' + mine.id, 'PATCH', { revision: 0, title: '', body: '' }, { cookie: who, status: 404 });
    await call(other + '/' + mine.id, 'DELETE', undefined, { cookie: who, status: 404 });
    assert.deepEqual((await call(other, 'GET', undefined, { cookie: who })).content, []);
  }
  assert.equal((await call(notes, 'GET', undefined, { cookie })).content[0].body, 'xiquexique');
});

test('Anotações: repetição, revisão, limites, ordem e exclusão', async t => {
  const { call, db, cookie, sheet, path, notes } = await setup(t);
  const list = async () => (await call(notes, 'GET', undefined, { cookie })).content;
  const before = (await call(path, 'GET', undefined, { cookie })).content;

  const first = note('Primeira', 'Texto.');
  const created = (await call(notes, 'POST', first, { cookie })).content;
  assert.deepEqual(Object.keys(created).sort(), ['aboutId', 'body', 'createdAt', 'id', 'revision', 'title', 'updatedAt']);
  assert.deepEqual([created.id, created.title, created.body, created.aboutId, created.revision],
    [first.id, 'Primeira', 'Texto.', null, 0]);
  assert.deepEqual((await call(notes, 'POST', first, { cookie })).content, created);
  assert.equal((await list()).length, 1);

  const one = notes + '/' + first.id;
  const saved = (await call(one, 'PATCH', { revision: 0, title: 'Primeira', body: 'Salvo.' }, { cookie })).content;
  assert.deepEqual([saved.revision, saved.body, saved.createdAt], [1, 'Salvo.', created.createdAt]);
  await call(one, 'PATCH', { revision: 0, title: '', body: 'Por cima.' }, { cookie, status: 409 });
  assert.equal((await list())[0].body, 'Salvo.');

  const long = { revision: 1, title: 'a'.repeat(120), body: 'b'.repeat(20_000) };
  await call(one, 'PATCH', { ...long, title: 'a'.repeat(121) }, { cookie, status: 400 });
  await call(one, 'PATCH', { ...long, body: 'b'.repeat(20_001) }, { cookie, status: 400 });
  await call(one, 'PATCH', long, { cookie });
  await call(notes, 'POST', note('a'.repeat(121)), { cookie, status: 400 });
  await call(notes, 'POST', note('', 'b'.repeat(20_001)), { cookie, status: 400 });
  await call(notes, 'POST', { ...note(''), id: 'qualquer' }, { cookie, status: 400 });
  await call(notes, 'POST', { ...note(''), aboutId: sheet.id }, { cookie, status: 400 });

  const second = note('Segunda');
  await call(notes, 'POST', second, { cookie });
  await db.write(em => em.update(Note, { id: first.id }, { createdAt: '2026-01-01T00:00:00.000Z' }));
  assert.deepEqual((await list()).map((n: { id: string }) => n.id), [second.id, first.id]);

  await call(notes + '/' + second.id, 'DELETE', undefined, { cookie });
  await call(notes + '/' + second.id, 'DELETE', undefined, { cookie, status: 404 });
  assert.equal((await list()).length, 1);

  // Nada disso mexe na ficha nem no histórico.
  assert.deepEqual((await call(path, 'GET', undefined, { cookie })).content, before);
  assert.deepEqual((await call(path + '/actions', 'GET', undefined, { cookie })).content, []);

  await db.write(async em => {
    for (let i = 1; i < 500; i++) {
      await em.insert(Note, {
        id: randomUUID(), characterId: sheet.id, campaignId: null, aboutId: null,
        title: '', body: '', revision: 0, createdAt: now(), updatedAt: now(),
      });
    }
  });
  await call(notes, 'POST', note('Demais'), { cookie, status: 400 });
  // Repetir o envio de uma nota que já existe continua valendo no limite.
  await call(notes, 'POST', first, { cookie });
});

// Ana é o mestre, Bia joga e Caio não participa.
async function mesa(t: Parameters<typeof server>[0]) {
  const api = await server(t);
  const { call } = api;
  const ana = await api.register('Ana', 'ana@example.org');
  const bia = await api.register('Bia', 'bia@example.org');
  const caio = await api.register('Caio', 'caio@example.org');
  async function campaign(name: string) {
    const { id } = (await call('/campaigns', 'POST', { name }, { cookie: ana.cookie })).content;
    const { code } = (await call('/campaigns/' + id, 'GET', undefined, { cookie: ana.cookie })).content;
    await call('/campaigns/join', 'POST', { code }, { cookie: bia.cookie });
    return { id: id as string, path: '/campaigns/' + id, notes: '/campaigns/' + id + '/notes' };
  }
  async function bring(path: string) {
    const sheet = (await call('/characters', 'POST', {}, { cookie: bia.cookie })).content;
    await call(path + '/characters', 'POST', { characterId: sheet.id }, { cookie: bia.cookie });
    return sheet.id as string;
  }
  const list = async (notes: string) => (await call(notes, 'GET', undefined, { cookie: ana.cookie })).content;
  return { ...api, ana, bia, caio, campaign, bring, list };
}

test('Anotações do mestre: só o mestre acessa, e nada delas chega aos demais', async t => {
  const { call, ana, bia, caio, campaign, bring, list } = await mesa(t);
  const porto = await campaign('Porto');
  const sheetId = await bring(porto.path);
  const secret = { ...note('Segredo', 'xiquexique'), aboutId: sheetId };
  const created = (await call(porto.notes, 'POST', secret, { cookie: ana.cookie })).content;
  assert.deepEqual(Object.keys(created).sort(), ['aboutId', 'body', 'createdAt', 'id', 'revision', 'title', 'updatedAt']);
  assert.equal(created.aboutId, sheetId);
  // Repetir o envio devolve a mesma nota.
  assert.deepEqual((await call(porto.notes, 'POST', secret, { cookie: ana.cookie })).content, created);

  const one = porto.notes + '/' + secret.id;
  for (const cookie of [bia.cookie, caio.cookie]) {
    const refused = { cookie, status: 404 };
    const answers = [
      await call(porto.notes, 'GET', undefined, refused),
      await call(porto.notes, 'POST', note('Invasão'), refused),
      await call(porto.notes, 'POST', secret, refused),
      await call(one, 'PATCH', { revision: 0, title: 'Invasão', body: '', aboutId: null }, refused),
      await call(one, 'DELETE', undefined, refused),
    ];
    for (const answer of answers) assert.ok(!answer.bytes.toString().includes('xiquexique'));
  }
  await call(porto.notes, 'GET', undefined, { status: 401 });

  const character = '/characters/' + sheetId;
  const share = (await call(character + '/shares', 'POST', {}, { cookie: bia.cookie })).content;
  const answers = [
    await call('/shared/character', 'GET', undefined, { headers: { Authorization: 'Bearer ' + share.token } }),
    await call(character, 'GET', undefined, { cookie: bia.cookie }),
    await call(character + '/actions', 'GET', undefined, { cookie: bia.cookie }),
    await call(character + '/notes', 'GET', undefined, { cookie: bia.cookie }),
    await call(porto.path, 'GET', undefined, { cookie: bia.cookie }),
    await call(porto.path + '/characters/' + sheetId, 'GET', undefined, { cookie: ana.cookie }),
  ];
  for (const answer of answers) assert.ok(!answer.bytes.toString().includes('xiquexique'));
  assert.deepEqual(await list(porto.notes), [created]);
});

test('Anotações do mestre e do jogador não se misturam, nem entre campanhas', async t => {
  const { call, ana, bia, campaign, bring, list } = await mesa(t);
  const porto = await campaign('Porto');
  const serra = await campaign('Serra');
  const sheetId = await bring(porto.path);
  const master = note('Do mestre', 'xiquexique');
  await call(porto.notes, 'POST', master, { cookie: ana.cookie });
  const sheetNotes = '/characters/' + sheetId + '/notes';
  const player = note('Do jogador', 'mandacaru');
  await call(sheetNotes, 'POST', player, { cookie: bia.cookie });

  // O mesmo id em outro lugar não revela, não altera e não apaga.
  for (const [cookie, notes, foreign] of [
    [bia.cookie, sheetNotes, master], [ana.cookie, porto.notes, player], [ana.cookie, serra.notes, master],
  ] as const) {
    const refused = { cookie, status: 404 };
    const reused = await call(notes, 'POST', { id: foreign.id, title: '', body: '' }, refused);
    assert.ok(!/xiquexique|mandacaru/.test(reused.bytes.toString()));
    await call(notes + '/' + foreign.id, 'PATCH', { revision: 0, title: '', body: '' }, refused);
    await call(notes + '/' + foreign.id, 'DELETE', undefined, refused);
  }
  assert.deepEqual((await list(porto.notes)).map((n: { body: string }) => n.body), ['xiquexique']);
  assert.deepEqual((await list(serra.notes)), []);
  const own = (await call(sheetNotes, 'GET', undefined, { cookie: bia.cookie })).content;
  assert.deepEqual(own.map((n: { body: string }) => n.body), ['mandacaru']);
  await call(sheetNotes + '/' + player.id, 'PATCH', { revision: 0, title: '', body: '', aboutId: null }, { cookie: bia.cookie, status: 400 });
});

test('Anotações do mestre: vínculo, limites, revisão e exclusão da campanha', async t => {
  const { call, db, ana, campaign, bring, list } = await mesa(t);
  const porto = await campaign('Porto');
  const serra = await campaign('Serra');
  const here = await bring(porto.path);
  const there = await bring(serra.path);
  const outside = (await call('/characters', 'POST', {}, { cookie: ana.cookie })).content.id;
  const { cookie } = ana;
  const bad = { cookie, status: 400 };

  const first = note('Primeira', 'Texto.');
  assert.equal((await call(porto.notes, 'POST', first, { cookie })).content.aboutId, null);
  const one = porto.notes + '/' + first.id;
  const change = { revision: 0, title: 'Primeira', body: 'Salvo.' };
  for (const aboutId of [there, outside, randomUUID()]) {
    await call(porto.notes, 'POST', { ...note(''), aboutId }, bad);
    await call(one, 'PATCH', { ...change, aboutId }, bad);
  }
  assert.equal((await list(porto.notes)).length, 1);
  assert.equal((await list(porto.notes))[0].body, 'Texto.');

  const linked = (await call(one, 'PATCH', { ...change, aboutId: here }, { cookie })).content;
  assert.deepEqual([linked.revision, linked.aboutId], [1, here]);
  // Sem `aboutId` o vínculo fica como está; `null` o desfaz.
  assert.equal((await call(one, 'PATCH', { ...change, revision: 1 }, { cookie })).content.aboutId, here);
  assert.equal((await call(one, 'PATCH', { ...change, revision: 2, aboutId: null }, { cookie })).content.aboutId, null);
  await call(one, 'PATCH', change, { cookie, status: 409 });
  await call(one, 'PATCH', { ...change, revision: 3, title: 'a'.repeat(121) }, bad);
  await call(one, 'PATCH', { ...change, revision: 3, body: 'b'.repeat(20_001) }, bad);
  await call(porto.notes, 'POST', note('a'.repeat(121)), bad);
  await call(porto.notes, 'POST', note('', 'b'.repeat(20_001)), bad);

  await db.write(async em => {
    for (let i = 1; i < 500; i++) {
      await em.insert(Note, {
        id: randomUUID(), characterId: null, campaignId: porto.id, aboutId: null,
        title: '', body: '', revision: 0, createdAt: now(), updatedAt: now(),
      });
    }
  });
  await call(porto.notes, 'POST', note('Demais'), bad);
  await call(porto.notes, 'POST', first, { cookie });

  await call(one, 'DELETE', undefined, { cookie });
  await call(one, 'DELETE', undefined, { cookie, status: 404 });
  await call(serra.notes, 'POST', note('Fica'), { cookie });
  await call(porto.path, 'DELETE', undefined, { cookie });
  assert.equal(await db.read(em => em.countBy(Note, { campaignId: porto.id })), 0);
  assert.equal((await list(serra.notes)).length, 1);
});

test('Anotações do mestre: retirar, sair e ser removido desfazem o vínculo e mantêm a nota', async t => {
  const { call, ana, bia, campaign, bring, list } = await mesa(t);
  const serra = await campaign('Serra');
  const elsewhere = await bring(serra.path);
  await call(serra.notes, 'POST', { ...note('Serra'), aboutId: elsewhere }, { cookie: ana.cookie });

  const exits = {
    retirar: (path: string, sheetId: string) =>
      call(path + '/characters/' + sheetId, 'DELETE', undefined, { cookie: bia.cookie }),
    sair: (path: string) => call(path + '/leave', 'POST', undefined, { cookie: bia.cookie }),
    remover: (path: string) => call(path + '/members/' + bia.id, 'DELETE', undefined, { cookie: ana.cookie }),
  };
  for (const [name, exit] of Object.entries(exits)) {
    const porto = await campaign(name);
    const sheetId = await bring(porto.path);
    const linked = { ...note(name, 'Texto.'), aboutId: sheetId };
    const before = (await call(porto.notes, 'POST', linked, { cookie: ana.cookie })).content;
    await exit(porto.path, sheetId);
    assert.deepEqual(await list(porto.notes), [{ ...before, aboutId: null }], name);
    assert.equal((await list(serra.notes))[0].aboutId, elsewhere, name + ': outra campanha');

    // A tela ainda pode ter o vínculo antigo: enviado, é recusado; sem ele, o texto salva.
    const one = porto.notes + '/' + linked.id;
    const change = { revision: 0, title: name, body: 'Depois da saída.' };
    await call(one, 'PATCH', { ...change, aboutId: sheetId }, { cookie: ana.cookie, status: 400 });
    await call(one, 'PATCH', change, { cookie: ana.cookie });
  }
});
