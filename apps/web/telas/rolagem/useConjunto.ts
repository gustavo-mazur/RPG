'use client'
import { useMemo, useSyncExternalStore } from 'react'
import { diceColors, type DiceColor } from '@rpg/schemas'
import type { Conjunto } from '@rpg/ui/src/dossie'

const CHAVE = 'rpg:dados', CHAVE_DA_COR = 'rpg:cor-dos-dados'
const ouvintes = new Set<() => void>()
/** Vale nesta página quando o navegador não deixa guardar. */
let escolhido: Conjunto | null = null, pintado: DiceColor | null = null

function ler(): Conjunto {
  if (escolhido) return escolhido
  try { return localStorage.getItem(CHAVE) === 'astrolabio' ? 'astrolabio' : 'circuito' } catch { return 'circuito' }
}
function trocar(novo: Conjunto) {
  escolhido = novo
  try { localStorage.setItem(CHAVE, novo) } catch { /* Sem armazenamento, a escolha dura até recarregar. */ }
  ouvintes.forEach(avisar => avisar())
}
/** Nulo é a cor de origem de cada conjunto. */
function lerCor(): DiceColor | null {
  if (pintado) return pintado
  try { return diceColors.find(c => c === localStorage.getItem(CHAVE_DA_COR)) ?? null } catch { return null }
}
function pintar(nova: DiceColor) {
  pintado = nova
  try { localStorage.setItem(CHAVE_DA_COR, nova) } catch { /* Como acima. */ }
  ouvintes.forEach(avisar => avisar())
}
function ouvir(avisar: () => void) {
  ouvintes.add(avisar)
  return () => { ouvintes.delete(avisar) }
}

/** O conjunto de dados preferido e a cor deles fora de campanha. Fica guardado no aparelho e vale para todas as fichas abertas nele. */
export function useConjunto() {
  const conjunto = useSyncExternalStore(ouvir, ler, () => 'circuito' as const)
  const cor = useSyncExternalStore(ouvir, lerCor, () => null)
  return useMemo(() => ({ conjunto, cor, aoTrocar: trocar, aoPintar: pintar }), [conjunto, cor])
}
