'use client'
import { useState } from 'react'
import { CampoDeTexto } from '@rpg/ui/src/dossie'

type Comum = { rotulo: string; min?: number; max?: number; decimal?: boolean }
type Props = Comum & ({ opcional: true; valor: number | null; aoMudar: (valor: number | null) => void } | { opcional?: false; valor: number; aoMudar: (valor: number) => void })

/** Número com limites. Enquanto a pessoa digita, o texto é dela; ao sair, aparece o valor que ficou. */
export function CampoNumero({ rotulo, min = 0, max = 9999, decimal = false, ...p }: Props) {
  const [texto, escrever] = useState<string | null>(null)
  const mudar = (escrito: string) => {
    escrever(escrito)
    if (!escrito) return p.opcional ? p.aoMudar(null) : p.aoMudar(Math.max(min, 0))
    const n = Number(escrito)
    if (Number.isFinite(n)) p.aoMudar(Math.min(max, Math.max(min, decimal ? Math.round(n * 100) / 100 : Math.trunc(n))))
  }
  return <CampoDeTexto compacto type="number" inputMode={decimal ? 'decimal' : 'numeric'} rotulo={rotulo} min={min} max={max} step={decimal ? 'any' : 1}
    placeholder={p.opcional ? 'Pendente' : undefined} value={texto ?? p.valor ?? ''} onChange={e => mudar(e.target.value)} onBlur={() => escrever(null)} />
}
