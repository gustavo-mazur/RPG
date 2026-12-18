// Cópia consistente do SQLite em uso, pela API de backup do better-sqlite3.
// Uso: node scripts/backup.mjs <origem.sqlite> <destino.sqlite>
// O destino nunca é sobrescrito. Dentro do contêiner, o banco fica em /data/fichas.sqlite.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const [source, target] = process.argv.slice(2).map(p => p && resolve(p));
if (!source || !target) {
  console.error('Uso: node scripts/backup.mjs <origem.sqlite> <destino.sqlite>');
  process.exit(2);
}
if (!existsSync(source)) {
  console.error('Banco de origem não encontrado: ' + source);
  process.exit(1);
}
if (existsSync(target)) {
  console.error('O destino já existe e não será sobrescrito: ' + target);
  process.exit(1);
}

const require = createRequire(new URL('../apps/api/package.json', import.meta.url));
const Database = require('better-sqlite3');
mkdirSync(dirname(target), { recursive: true });
const db = new Database(source, { fileMustExist: true });
try {
  await db.backup(target);
  const copy = new Database(target);
  const check = copy.pragma('integrity_check', { simple: true });
  // A cópia fica em um único arquivo, sem -wal nem -shm. A API reativa o WAL ao abrir o banco.
  copy.pragma('journal_mode = DELETE');
  copy.close();
  if (check !== 'ok') throw new Error('Verificação de integridade falhou: ' + check);
  console.log('Backup concluído: ' + target);
} catch (error) {
  rmSync(target, { force: true });
  console.error('Falha no backup: ' + error.message);
  process.exitCode = 1;
} finally {
  db.close();
}
