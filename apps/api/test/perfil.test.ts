import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { emptySheet } from '@rpg/rules';
import { Initial1797624000000 } from '../src/migrations/initial';
import {
  Campaign, CampaignCharacter, CampaignMember, Character, Note, Portrait, Profile,
} from '../src/entities';
import { digest } from '../src/security';
import { server } from './support';

const op = (revision: number) => ({ revision, operationId: randomUUID() });
const jpeg = (size: number, fill = 1) => {
  const bytes = Buffer.alloc(size, fill);
  bytes.set([0xff, 0xd8, 0xff]);
  return bytes;
};
const image = jpeg(2000, 1);
const thumb = jpeg(300, 2);
const crop = { x: 0.5, y: 0.25, zoom: 2 };
const upload = { image: image.toString('base64'), thumb: thumb.toString('base64'), crop };
const empty = { description: '', history: '', revision: 0, portrait: null };
const now = () => new Date().toISOString();
const note = (values: Partial<Note>): Note => ({
  id: randomUUID(), characterId: null, campaignId: null, aboutId: null, areaId: null, pinned: false,
  title: '', body: '', revision: 0, createdAt: now(), updatedAt: now(), ...values,
});

async function setup(t: Parameters<typeof server>[0]) {
  const api = await server(t);
  const ana = await api.register('Ana', 'ana@example.org');
  const { cookie } = ana;
  const sheet = (await api.call('/characters', 'POST', {}, { cookie })).content;
  const path = '/characters/' + sheet.id;
  return { ...api, ana, cookie, sheet, path };
}

test('Perfil: textos, revisão e permissões, fora da ficha e do histórico', async t => {
  const { call, register, db, cookie, sheet, path } = await setup(t);
  const profile = path + '/profile';
  assert.deepEqual((await call(profile, 'GET', undefined, { cookie })).content, { ...empty, shared: false });

  // Uma ação em jogo antes de mexer no Perfil: ela precisa continuar podendo ser desfeita.
  await db.write(em => em.update(Character, { id: sheet.id }, { active: true }));
  const action = { ...op(0), action: 'Forçar limites', sheet: { ...sheet.sheet, overload: 9 } };
  await call(path + '/actions', 'POST', action, { cookie });
  const log = (await call(path + '/actions', 'GET', undefined, { cookie })).content;

  const text = { description: 'Alta e calada.', history: 'Nasceu no porto.' };
  const saved = (await call(profile, 'PATCH', { revision: 0, ...text }, { cookie })).content;
  assert.equal(saved.revision, 1);
  await call(path + '/portrait', 'POST', upload, { cookie });
  const read = (await call(profile, 'GET', undefined, { cookie })).content;
  assert.deepEqual([read.description, read.history, read.revision], [text.description, text.history, 1]);

  const current = (await call(path, 'GET', undefined, { cookie })).content;
  assert.equal(current.revision, 1);
  assert.ok(!JSON.stringify(current).includes('Nasceu no porto'));
  assert.ok(!('portrait' in current) && !('profile' in current));
  assert.deepEqual((await call(path + '/actions', 'GET', undefined, { cookie })).content, log);
  assert.equal(log[0].canUndo, true);
  await call(path + '/actions/' + action.operationId + '/undo', 'POST', op(1), { cookie });

  await call(profile, 'PATCH', { revision: 0, ...text }, { cookie, status: 409 });
  await call(profile, 'PATCH', { revision: 1, ...text, history: 'a'.repeat(20_001) }, { cookie, status: 400 });
  await call(profile, 'PATCH', { revision: 1, ...text, history: 'a'.repeat(20_000) }, { cookie });

  const bia = await register('Bia', 'bia@example.org');
  const other = { cookie: bia.cookie, status: 404 };
  await call(profile, 'GET', undefined, other);
  await call(profile, 'PATCH', { revision: 2, ...text }, other);
  await call(path + '/portrait', 'POST', upload, other);
  await call(path + '/portrait', 'DELETE', undefined, other);
  await call(path + '/portrait/full', 'GET', undefined, other);
  await call(path + '/portrait/thumb', 'GET', undefined, other);
  await call(profile, 'GET', undefined, { status: 401 });

  const share = (await call(path + '/shares', 'POST', {}, { cookie })).content;
  assert.ok(share.token);
  assert.equal((await call(profile, 'GET', undefined, { cookie })).content.shared, true);
});

test('Imagem: limites, formato, recorte e remoção', async t => {
  const { call, cookie, path } = await setup(t);
  const portrait = path + '/portrait';
  const get = (size: string) => call(portrait + '/' + size, 'GET', undefined, { cookie });
  const refused = (data: object) => call(portrait, 'POST', data, { cookie, status: 400 });

  await call(portrait + '/full', 'GET', undefined, { cookie, status: 404 });
  await refused({ thumb: upload.thumb, crop });
  await refused({ ...upload, image: jpeg(500_001).toString('base64') });
  await refused({ ...upload, thumb: jpeg(80_001).toString('base64') });
  await refused({ ...upload, image: Buffer.from('isto não é uma imagem').toString('base64') });
  await refused({ ...upload, thumb: Buffer.from([0xff, 0xd8, 0x00, 0x00]).toString('base64') });
  await refused({ ...upload, image: 'data:image/jpeg;base64,' + upload.image });
  await refused({ ...upload, crop: { x: 1.1, y: 0, zoom: 1 } });
  await refused({ ...upload, crop: { x: 0, y: 0, zoom: 5 } });
  await call(portrait, 'POST', {
    ...upload, image: jpeg(500_000).toString('base64'), thumb: jpeg(80_000).toString('base64'),
  }, { cookie });

  await call(portrait, 'POST', upload, { cookie });
  for (const [size, bytes] of [['full', image], ['thumb', thumb]] as const) {
    const response = await get(size);
    assert.equal(response.headers.get('content-type'), 'image/jpeg');
    assert.equal(response.headers.get('cache-control'), 'private, max-age=86400');
    assert.deepEqual(response.bytes, bytes);
  }
  const before = (await call(path + '/profile', 'GET', undefined, { cookie })).content.portrait;
  assert.deepEqual(before.crop, crop);
  const listed = (await call('/characters', 'GET', undefined, { cookie })).content;
  assert.equal(listed[0].portrait, before.version);

  // Sem imagem no corpo, só o recorte e a miniatura mudam.
  const moved = { x: 0, y: 1, zoom: 1 };
  await call(portrait, 'POST', { thumb: jpeg(400, 3).toString('base64'), crop: moved }, { cookie });
  const after = (await call(path + '/profile', 'GET', undefined, { cookie })).content.portrait;
  assert.deepEqual(after.crop, moved);
  assert.notEqual(after.version, before.version);
  assert.deepEqual((await get('full')).bytes, image);
  assert.deepEqual((await get('thumb')).bytes, jpeg(400, 3));

  assert.deepEqual((await call(portrait, 'DELETE', undefined, { cookie })).content, { ok: true });
  await call(portrait + '/full', 'GET', undefined, { cookie, status: 404 });
  assert.equal((await call(path + '/profile', 'GET', undefined, { cookie })).content.portrait, null);
  assert.equal((await call('/characters', 'GET', undefined, { cookie })).content[0].portrait, null);
});

test('Duplicar leva o Perfil, excluir o apaga e o link de leitura o mostra sem anotações', async t => {
  const { call, db, cookie, sheet, path } = await setup(t);
  const text = { description: 'Alta e calada.', history: 'Nasceu no porto.' };
  await call(path + '/profile', 'PATCH', { revision: 0, ...text }, { cookie });
  await call(path + '/portrait', 'POST', upload, { cookie });
  await db.write(em => em.insert(Note, note({ characterId: sheet.id, title: 'xiquexique', body: 'xiquexique' })));

  const copy = (await call(path + '/duplicate', 'POST', {}, { cookie })).content;
  const source = (await call(path + '/profile', 'GET', undefined, { cookie })).content;
  const copied = (await call('/characters/' + copy.id + '/profile', 'GET', undefined, { cookie })).content;
  assert.deepEqual([copied.description, copied.history, copied.portrait.crop], [text.description, text.history, crop]);
  assert.notEqual(copied.portrait.version, source.portrait.version);
  const full = await call('/characters/' + copy.id + '/portrait/full', 'GET', undefined, { cookie });
  assert.deepEqual(full.bytes, image);
  await db.read(async em => assert.equal(await em.countBy(Note, { characterId: copy.id }), 0));

  const share = (await call(path + '/shares', 'POST', {}, { cookie })).content;
  const headers = { Authorization: 'Bearer ' + share.token };
  const shared = await call('/shared/character', 'GET', undefined, { headers });
  const { shared: _linked, ...visible } = source;
  assert.deepEqual(shared.content.profile, visible);
  assert.ok(!shared.bytes.toString().includes('xiquexique'));
  const picture = await call('/shared/portrait/full', 'GET', undefined, { headers });
  assert.equal(picture.headers.get('content-type'), 'image/jpeg');
  assert.equal(picture.headers.get('cache-control'), 'private, max-age=86400');
  assert.deepEqual(picture.bytes, image);
  await call('/shared/portrait/full', 'GET', undefined, { status: 404 });

  await call(path, 'DELETE', undefined, { cookie });
  await db.read(async em => {
    for (const table of [Profile, Portrait, Note]) {
      assert.equal(await em.countBy(table, { characterId: sheet.id }), 0, table.name);
    }
  });
  await call('/shared/portrait/full', 'GET', undefined, { headers, status: 404 });
});

test('Mestre vê a imagem inteira; a mesma campanha, só a miniatura', async t => {
  const { call, register, db, cookie, sheet, path } = await setup(t);
  await call(path + '/portrait', 'POST', upload, { cookie });
  const bia = await register('Bia', 'bia@example.org');
  const caio = await register('Caio', 'caio@example.org');
  const campaignId = randomUUID();
  await db.write(async em => {
    await em.insert(Campaign, { id: campaignId, name: 'Porto', masterId: bia.id, code: 'PORTO1', createdAt: now() });
    await em.insert(CampaignMember, { campaignId, userId: caio.id, joinedAt: now() });
    await em.insert(CampaignCharacter, { characterId: sheet.id, campaignId, joinedAt: now() });
  });
  const get = (who: string, route: string, status: number) =>
    call(path + route, 'GET', undefined, { cookie: who, status });

  await get(bia.cookie, '/portrait/full', 200);
  await get(bia.cookie, '/portrait/thumb', 200);
  await get(bia.cookie, '/profile', 404);
  await call(path + '/portrait', 'DELETE', undefined, { cookie: bia.cookie, status: 404 });
  await get(caio.cookie, '/portrait/thumb', 200);
  await get(caio.cookie, '/portrait/full', 404);
  await get(caio.cookie, '', 404);

  await db.write(em => em.delete(CampaignCharacter, { characterId: sheet.id }));
  await get(bia.cookie, '/portrait/full', 404);
  await get(bia.cookie, '/portrait/thumb', 404);
  await get(caio.cookie, '/portrait/thumb', 404);
});

test('Restrições das tabelas de campanha e anotações', async t => {
  const { call, db, ana, cookie, sheet, path } = await setup(t);
  const about = (await call('/characters', 'POST', {}, { cookie })).content;
  const campaign = { id: randomUUID(), name: 'Porto', masterId: ana.id, code: 'PORTO1', createdAt: now() };
  const other = { ...campaign, id: randomUUID(), code: 'PORTO2' };
  await db.write(em => em.insert(Campaign, [campaign, other]));
  const refused = (work: Parameters<typeof db.write>[0], constraint: RegExp) =>
    assert.rejects(db.write(work), constraint);

  await refused(em => em.insert(Campaign, { ...campaign, id: randomUUID() }), /UNIQUE/);
  await refused(em => em.insert(Note, note({})), /CHECK/);
  await refused(em => em.insert(Note, note({ characterId: sheet.id, campaignId: campaign.id })), /CHECK/);
  await db.write(em => em.insert(CampaignCharacter, {
    characterId: sheet.id, campaignId: campaign.id, joinedAt: now(),
  }));
  await refused(em => em.insert(CampaignCharacter, {
    characterId: sheet.id, campaignId: other.id, joinedAt: now(),
  }), /UNIQUE/);
  await db.write(async em => {
    await em.insert(CampaignMember, { campaignId: campaign.id, userId: ana.id, joinedAt: now() });
    await em.insert(Note, note({ campaignId: campaign.id, aboutId: about.id }));
  });

  await call('/characters/' + about.id, 'DELETE', undefined, { cookie });
  await db.read(async em => assert.equal((await em.findOneByOrFail(Note, { campaignId: campaign.id })).aboutId, null));
  await db.write(em => em.delete(Campaign, { id: campaign.id }));
  await db.read(async em => {
    for (const table of [CampaignMember, CampaignCharacter, Note]) assert.equal(await em.count(table), 0, table.name);
  });
  await call(path, 'GET', undefined, { cookie });
});

test('A migração preserva as fichas de um banco existente', async t => {
  const token = 'a'.repeat(43);
  const sheet = { ...emptySheet(), name: 'Vento' };
  const { call } = await server(t, async database => {
    const old = new DataSource({
      type: 'better-sqlite3', database, migrations: [Initial1797624000000], migrationsRun: true,
    });
    await old.initialize();
    await old.query(`INSERT INTO users VALUES ('u', 'Ana', 'ana@example.org', 'x')`);
    await old.query('INSERT INTO sessions VALUES (?, ?, ?)', [digest(token), 'u', Date.now() + 60_000]);
    await old.query('INSERT INTO characters VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['c', 'u', 'playtest-1', 3, 1, now(), JSON.stringify(sheet)]);
    await old.destroy();
  });
  const cookie = 'rpg_sid=' + token;
  const read = (await call('/characters/c', 'GET', undefined, { cookie })).content;
  assert.deepEqual([read.name, read.revision, read.sheet], ['Vento', 3, sheet]);
  assert.deepEqual((await call('/characters/c/profile', 'GET', undefined, { cookie })).content,
    { ...empty, shared: false });
});
