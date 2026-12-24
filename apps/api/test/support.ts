// Servidor descartável e contas de teste, sobre um banco SQLite temporário.
import { strict as assert } from 'node:assert';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';
import { createApp } from '../src/main';
import { Database } from '../src/db';

type Options = { cookie?: string; status?: number; headers?: Record<string, string> };

export async function server(t: TestContext, prepare?: (file: string) => Promise<void>) {
  const directory = await mkdtemp(join(tmpdir(), 'rpg-test-'));
  const file = join(directory, 'test.sqlite');
  process.env.SQLITE_PATH = file;
  delete process.env.PUBLIC_URL;
  delete process.env.SMTP_HOST;
  await prepare?.(file);
  const app = await createApp();
  t.after(async () => {
    await app.close();
    for (const suffix of ['', '-shm', '-wal']) await rm(file + suffix, { force: true });
    await rmdir(directory);
  });
  await app.listen(0, '127.0.0.1');
  const url = await app.getUrl() + '/api';

  async function call(path: string, method = 'GET', data?: unknown, options: Options = {}) {
    const response = await fetch(url + path, {
      method,
      headers: {
        'Content-Type': 'application/json', 'X-RPG': '1', Cookie: options.cookie ?? '', ...options.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    const bytes = Buffer.from(await response.arrayBuffer());
    const json = response.headers.get('content-type')?.startsWith('application/json');
    const content = json ? JSON.parse(bytes.toString()) as any : null;
    const message = method + ' ' + path + ' ' + (json ? bytes.toString() : response.status);
    if (options.status !== undefined) assert.equal(response.status, options.status, message);
    else assert.ok(response.ok, message);
    return { content, bytes, headers: response.headers };
  }

  async function register(name: string, email: string) {
    const { content, headers } = await call('/auth/register', 'POST', { name, email, password: 'senha-de-teste' });
    return { id: content.id as string, cookie: (headers.get('set-cookie') || '').split(';')[0] };
  }

  return { call, register, db: app.get(Database) };
}
