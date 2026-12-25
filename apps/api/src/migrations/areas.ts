import { randomUUID } from 'node:crypto';
import type { MigrationInterface, QueryRunner } from 'typeorm';

// Áreas do caderno, nota fixada e etapa da criação. Só cria uma tabela e acrescenta colunas com valor
// padrão: fichas, notas e revisões existentes não mudam, e a versão anterior da API ainda lê o banco.
export class Areas1798070400000 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query(`CREATE TABLE note_areas (
      id TEXT PRIMARY KEY NOT NULL,
      characterId TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      name TEXT NOT NULL, position INTEGER NOT NULL
    )`);
    await db.query('CREATE INDEX areas_character ON note_areas(characterId, position)');
    await db.query('ALTER TABLE notes ADD COLUMN areaId TEXT REFERENCES note_areas(id) ON DELETE SET NULL');
    await db.query('ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0 CHECK(pinned IN (0,1))');
    await db.query('CREATE INDEX notes_areaId ON notes(areaId)');
    await db.query('ALTER TABLE characters ADD COLUMN step INTEGER NOT NULL DEFAULT 1 CHECK(step BETWEEN 1 AND 7)');

    // Única vez em que fichas antigas ganham as áreas iniciais. As novas ganham ao nascer. Por isso uma
    // área excluída não volta quando a API reinicia. Nomes repetidos aqui: a migração não muda com o código.
    const characters: { id: string }[] = await db.query('SELECT id FROM characters');
    for (const { id } of characters) {
      for (const [position, name] of ['Sessões', 'Pessoas', 'Lugares', 'Pistas', 'Pendências'].entries()) {
        await db.query('INSERT INTO note_areas (id, characterId, name, position) VALUES (?, ?, ?, ?)',
          [randomUUID(), id, name, position]);
      }
    }
  }

  async down(db: QueryRunner) {
    await db.query('DROP INDEX notes_areaId');
    await db.query('ALTER TABLE notes DROP COLUMN areaId');
    await db.query('ALTER TABLE notes DROP COLUMN pinned');
    await db.query('ALTER TABLE characters DROP COLUMN step');
    await db.query('DROP TABLE note_areas');
  }
}
