import type { MigrationInterface, QueryRunner } from 'typeorm';

// Perfil, imagem, campanha e anotações. Só cria tabelas: nenhuma ficha existente é alterada.
export class Campaigns1797969600000 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query(`CREATE TABLE profiles (
      characterId TEXT PRIMARY KEY NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      description TEXT NOT NULL, history TEXT NOT NULL,
      revision INTEGER NOT NULL CHECK(revision >= 0), updatedAt TEXT NOT NULL
    )`);
    await db.query(`CREATE TABLE portraits (
      characterId TEXT PRIMARY KEY NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      version TEXT NOT NULL, image BLOB NOT NULL, thumb BLOB NOT NULL, crop TEXT NOT NULL
    )`);
    await db.query(`CREATE TABLE campaigns (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL,
      masterId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      code TEXT UNIQUE NOT NULL, createdAt TEXT NOT NULL
    )`);
    await db.query('CREATE INDEX campaigns_master ON campaigns(masterId)');
    await db.query(`CREATE TABLE campaign_members (
      campaignId TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joinedAt TEXT NOT NULL, PRIMARY KEY(campaignId, userId)
    )`);
    await db.query('CREATE INDEX members_user ON campaign_members(userId)');
    // A ficha como chave primária garante uma campanha por vez.
    await db.query(`CREATE TABLE campaign_characters (
      characterId TEXT PRIMARY KEY NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      campaignId TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      joinedAt TEXT NOT NULL
    )`);
    await db.query('CREATE INDEX characters_campaign ON campaign_characters(campaignId)');
    // Cada nota é de uma ficha (jogador) ou de uma campanha (mestre), nunca das duas.
    await db.query(`CREATE TABLE notes (
      id TEXT PRIMARY KEY NOT NULL,
      characterId TEXT REFERENCES characters(id) ON DELETE CASCADE,
      campaignId TEXT REFERENCES campaigns(id) ON DELETE CASCADE,
      aboutId TEXT REFERENCES characters(id) ON DELETE SET NULL,
      title TEXT NOT NULL, body TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision >= 0),
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL,
      CHECK((characterId IS NULL) <> (campaignId IS NULL))
    )`);
    for (const column of ['characterId', 'campaignId', 'aboutId']) {
      await db.query(`CREATE INDEX notes_${column} ON notes(${column})`);
    }
  }

  async down(db: QueryRunner) {
    for (const table of ['notes', 'campaign_characters', 'campaign_members', 'campaigns', 'portraits', 'profiles']) {
      await db.query('DROP TABLE ' + table);
    }
  }
}
