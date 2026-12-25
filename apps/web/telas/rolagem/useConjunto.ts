'use client'
import { useMemo, useSyncExternalStore } from 'react'
import type { Conjunto } from '@rpg/ui/src/dossie'

const CHAVE = 'rpg:dados'
const ouvintes = new Set<() => void>()
/** Vale nesta página quando o navegador não deixa guardar. */
let escolhido: Conjunto | null = null

function ler(): Conjunto {
  if (escolhido) return escolhido
  try { return localStorage.getItem(CHAVE) === 'astrolabio' ? 'astrolabio' : 'circuito' } catch { return 'circuito' }
}
function trocar(novo: Conjunto) {
  escolhido = novo
  try { localStorage.setItem(CHAVE, novo) } catch { /* Sem armazenamento, a escolha dura até recarregar. */ }
  ouvintes.forEach(avisar => avisar())
}
function ouvir(avisar: () => void) {
  ouvintes.add(avisar)
  return () => { ouvintes.delete(avisar) }
}

/** O conjunto de dados preferido. Fica guardado no aparelho e vale para todas as fichas abertas nele. */
export function useConjunto() {
  const conjunto = useSyncExternalStore(ouvir, ler, () => 'circuito' as const)
  return useMemo(() => ({ conjunto, aoTrocar: trocar }), [conjunto])
}
