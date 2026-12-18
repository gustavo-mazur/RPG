import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Initial1797624000000 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query(`CREATE TABLE users (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL
    )`);
    for (const table of ['sessions', 'resets']) {
      await db.query(`CREATE TABLE ${table} (
        digest TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires INTEGER NOT NULL
      )`);
      await db.query(`CREATE INDEX ${table}_user ON ${table}(userId)`);
      await db.query(`CREATE INDEX ${table}_expiration ON ${table}(expires)`);
    }
    await db.query(`CREATE TABLE characters (
      id TEXT PRIMARY KEY NOT NULL, owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      version TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision >= 0),
      active INTEGER NOT NULL CHECK(active IN (0,1)), updatedAt TEXT NOT NULL, sheet TEXT NOT NULL
    )`);
    await db.query('CREATE INDEX by_owner ON characters(owner, updatedAt)');
    await db.query(`CREATE TABLE operations (
      characterId TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      id TEXT NOT NULL, digest TEXT NOT NULL, revision INTEGER NOT NULL, kind TEXT NOT NULL,
      action TEXT NOT NULL, createdAt TEXT NOT NULL, undoes TEXT, before TEXT, result TEXT NOT NULL,
      PRIMARY KEY(characterId, id), UNIQUE(characterId, revision),
      FOREIGN KEY(characterId, undoes) REFERENCES operations(characterId, id)
    )`);
    await db.query(`CREATE TABLE shares (
      id TEXT PRIMARY KEY NOT NULL, characterId TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      digest TEXT UNIQUE NOT NULL, createdAt TEXT NOT NULL
    )`);
    await db.query('CREATE INDEX by_character ON shares(characterId)');
  }

  async down(db: QueryRunner) {
    for (const table of ['shares', 'operations', 'characters', 'resets', 'sessions', 'users']) {
      await db.query('DROP TABLE ' + table);
    }
  }
}
