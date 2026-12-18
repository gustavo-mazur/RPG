// Restaura um backup do SQLite. Não sobrescreve um banco existente sem --substituir.
// Uso: node scripts/restore.mjs <backup.sqlite> <destino.sqlite> [--substituir]
// Pare a API antes de restaurar sobre um banco existente.
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const replace = args.includes('--substituir');
const [backup, target] = args.filter(a => !a.startsWith('--')).map(p => resolve(p));
if (!backup || !target) {
  console.error('Uso: node scripts/restore.mjs <backup.sqlite> <destino.sqlite> [--substituir]');
  process.exit(2);
}
if (!existsSync(backup)) {
  console.error('Backup não encontrado: ' + backup);
  process.exit(1);
}
if (existsSync(target) && !replace) {
  console.error('O banco de destino já existe. Nada foi alterado. Use --substituir para trocá-lo ' +
    '(com a API parada); o banco atual será guardado como ' + target + '.antes-da-restauracao.');
  process.exit(1);
}

const require = createRequire(new URL('../apps/api/package.json', import.meta.url));
const Database = require('better-sqlite3');
const probe = new Database(backup, { readonly: true, fileMustExist: true });
const check = probe.pragma('integrity_check', { simple: true });
const tables = probe.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r => r.name);
probe.close();
if (check !== 'ok' || !['users', 'characters', 'shares'].every(t => tables.includes(t))) {
  console.error('O arquivo não é um backup válido do banco das fichas.');
  process.exit(1);
}

mkdirSync(dirname(target), { recursive: true });
const staging = target + '.restaurando';
rmSync(staging, { force: true });
copyFileSync(backup, staging);
if (existsSync(target)) {
  const old = target + '.antes-da-restauracao';
  if (existsSync(old)) {
    rmSync(staging, { force: true });
    console.error('Já existe ' + old + '. Mova-o antes de substituir de novo.');
    process.exit(1);
  }
  // Após uma queda, as últimas gravações podem estar só no -wal. Ele acompanha o banco antigo.
  for (const suffix of ['-wal', '-shm']) {
    if (existsSync(target + suffix)) renameSync(target + suffix, old + suffix);
  }
  renameSync(target, old);
}
renameSync(staging, target);
console.log('Restauração concluída: ' + target);
