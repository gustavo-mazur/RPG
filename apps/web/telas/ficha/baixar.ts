import type { Sheet } from '@rpg/schemas'

/** Guarda uma versão da ficha em arquivo, antes de ela dar lugar a outra. */
export function baixarFicha(ficha: Sheet, origem: 'servidor' | 'aparelho') {
  const url = URL.createObjectURL(new Blob([JSON.stringify(ficha, null, 2)], { type: 'application/json' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: `ficha-${origem}.json` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
