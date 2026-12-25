'use client'

import { useId, useRef, useState } from 'react'
import { useMudou } from '../movimento/useMudou'
import { BotaoPlaca } from './BotaoPlaca'
import { Cena } from './Cena'
import { PLUGUE } from './formas'
import { CONEXAO, type SituacaoConexao } from './tipos'
import { useCabo } from './useCabo'

export type PropsAvisoDeConexao = {
  situacao: SituacaoConexao
  /** Troca a frase padrão da situação. */
  frase?: string
  aoTentar?: () => void
}

/** Aviso de tela cheia: a tomada da mesa, o plugue e o cabo até o aparelho. */
export function AvisoDeConexao({ situacao, frase, aoTentar }: PropsAvisoDeConexao) {
  const raiz = useRef<HTMLElement>(null)
  const titulo = useId()
  useCabo(raiz, situacao)
  // O React só desenha a primeira posição; dali em diante quem move é o `useCabo`.
  const [inicial] = useState(situacao)
  const { vez } = useMudou(situacao)
  const tentando = situacao === 'reconectando'

  return <section ref={raiz} className="dv-avisos-conexao" data-situacao={situacao} aria-labelledby={titulo}>
    <h2 id={titulo} className="dv-avisos-titulo">{CONEXAO[situacao].titulo}</h2>
    <Cena formato="largo" dx={PLUGUE[inicial]} encaixado={inicial === 'conectado'} />
    <Cena formato="curto" dx={PLUGUE[inicial]} encaixado={inicial === 'conectado'} />
    {/* As outras frases ficam invisíveis no mesmo lugar: a altura é sempre a da maior. */}
    <p className="dv-avisos-frase">
      <span>{frase ?? CONEXAO[situacao].frase}</span>
      {!frase && Object.values(CONEXAO).map((c, i) => <span key={i} className="dv-avisos-guardado" aria-hidden>{c.frase}</span>)}
    </p>
    <BotaoPlaca className={situacao === 'conectado' ? 'dv-avisos-guardado' : ''} aria-disabled={tentando || undefined}
      onClick={() => { if (!tentando) aoTentar?.() }}>
      {tentando ? 'Tentando…' : 'Tentar novamente'}
    </BotaoPlaca>
    <span role="status" className="dv-avisos-so-leitor">{vez > 0 ? CONEXAO[situacao].titulo : ''}</span>
  </section>
}
