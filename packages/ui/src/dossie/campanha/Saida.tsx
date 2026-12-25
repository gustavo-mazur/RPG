'use client'

import { useEffect, useId, useRef } from 'react'
import { Botao } from '../botoes/Botao'

/** Pergunta por cima da folha. O foco começa em Cancelar, e Esc cancela. */
export function ConfirmarSaida({ aoConfirmar, aoCancelar }: { aoConfirmar: () => void; aoCancelar: () => void }) {
  const id = useId()
  const raiz = useRef<HTMLDivElement>(null)
  useEffect(() => { raiz.current?.querySelector<HTMLButtonElement>('button:last-of-type')?.focus({ preventScroll: true }) }, [])
  return <div ref={raiz} className="dv-campanha-confirma" role="alertdialog" aria-labelledby={`${id}p`} aria-describedby={`${id}d`}
    onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); aoCancelar() } }}>
    <p id={`${id}p`}>Sair desta campanha?</p>
    <p id={`${id}d`}>Suas fichas deixam a campanha e continuam na sua conta.</p>
    <span><Botao tipo="pequeno" onClick={aoConfirmar}>Sair</Botao><Botao tipo="pequeno" onClick={aoCancelar}>Cancelar</Botao></span>
  </div>
}
