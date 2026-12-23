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
