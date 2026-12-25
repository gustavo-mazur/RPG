import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import * as dossie from '.'

const RAIZ = new URL('.', import.meta.url)
const indices = readdirSync(RAIZ, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
  .filter(nome => { try { return !!readFileSync(new URL(`${nome}/index.ts`, RAIZ)) } catch { return false } })

// Dois `export *` com o mesmo nome se anulam em silêncio: tudo o que uma pasta exporta tem de chegar à raiz.
it.each(indices)('%s chega inteiro pela raiz', async pasta => {
  const peca = await import(`./${pasta}/index.ts`)
  for (const [nome, valor] of Object.entries(peca)) expect((dossie as Record<string, unknown>)[nome], nome).toBe(valor)
})
