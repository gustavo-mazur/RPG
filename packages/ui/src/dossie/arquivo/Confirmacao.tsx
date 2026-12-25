'use client'

import { useEffect, useId, useRef } from 'react'
import { Botao } from '../botoes/Botao'

/** Pergunta dentro da própria peça. O foco começa em Cancelar, e Esc cancela. */
export function Confirmacao({ quem, campanha, desligada, aoConfirmar, aoCancelar }:
  { quem: string; campanha?: string; desligada?: boolean; aoConfirmar: () => void; aoCancelar: () => void }) {
  const id = useId()
  const raiz = useRef<HTMLDivElement>(null)
  useEffect(() => { raiz.current?.querySelector<HTMLButtonElement>('button:last-of-type')?.focus({ preventScroll: true }) }, [])
  return <div ref={raiz} className="dv-arquivo-confirma" role="alertdialog" aria-labelledby={`${id}p`} aria-describedby={`${id}d`}
    onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); aoCancelar() } }}>
    <div className="dv-arquivo-confirma-texto">
      <p id={`${id}p`}>Excluir {quem} e todo o seu histórico?</p>
      <p id={`${id}d`}>O Perfil e as anotações vão junto. {campanha ? `A ficha sai da campanha ${campanha}.` : 'Se a ficha estiver em uma campanha, ela sai dela.'}</p>
    </div>
    <span className="dv-arquivo-confirma-acoes">
      <Botao tipo="pequeno" disabled={desligada} onClick={aoConfirmar}>Excluir</Botao>
      <Botao tipo="pequeno" onClick={aoCancelar}>Cancelar</Botao>
    </span>
  </div>
}
