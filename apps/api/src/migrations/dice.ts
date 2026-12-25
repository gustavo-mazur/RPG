import type { MigrationInterface, QueryRunner } from 'typeorm';

// Cor dos dados de cada participante. Só cria uma tabela: a versão anterior da API ainda lê o banco.
export class Dice1798243200000 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query(`CREATE TABLE campaign_dice (
      campaignId TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      color TEXT NOT NULL,
      PRIMARY KEY (campaignId, userId)
    )`);
  }

  async down(db: QueryRunner) {
    await db.query('DROP TABLE campaign_dice');
  }
}
