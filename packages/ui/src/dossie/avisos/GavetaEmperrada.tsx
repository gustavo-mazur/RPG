'use client'

import { useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { Arquivo } from './Arquivo'
import { BotaoPlaca } from './BotaoPlaca'
import { ETIQUETA } from './formas'
import type { SituacaoGaveta } from './tipos'
import { useGaveta } from './useGaveta'

export type PropsGaveta = {
  situacao?: SituacaoGaveta
  /** Texto da etiqueta âmbar. */
  mensagem?: string
  /** Enquanto a tela tenta de novo, o botão espera. */
  ocupado?: boolean
  aoTentar?: () => void
}

/** A ficha não abriu: a gaveta está torta e não passa dali. */
export function GavetaEmperrada({ situacao = 'emperrada', mensagem = 'Não foi possível abrir a ficha', ocupado = false, aoTentar }: PropsGaveta) {
  const raiz = useRef<HTMLDivElement>(null)
  const tranco = useGaveta(raiz, situacao)
  const { vez } = useMudou(situacao)
  const aberta = situacao === 'aberta'
  const texto = aberta ? 'Ficha aberta' : mensagem

  return <div ref={raiz} className="dv-avisos-gaveta" data-situacao={situacao}>
    <Arquivo />
    <div className="dv-avisos-pendurado">
      <svg className="dv-avisos-argola" viewBox="0 0 26 44" aria-hidden>
        <ellipse cx="13" cy="22" rx="8.5" ry="17" fill="none" stroke="var(--dv-tinta)" strokeWidth="9" />
        <ellipse cx="13" cy="22" rx="8.5" ry="17" fill="none" stroke="var(--dv-metal)" strokeWidth="4" />
      </svg>
      <p className="dv-avisos-etiqueta" data-cor={aberta ? 'folha' : 'alerta'}><Moldura desenho={ETIQUETA} /><span>{texto}</span>{aberta && <span className="dv-avisos-guardado" aria-hidden>{mensagem}</span>}</p>
    </div>
    <BotaoPlaca className={aberta ? 'dv-avisos-guardado' : ''} aria-disabled={ocupado || undefined}
      onClick={() => { if (ocupado) return; tranco(); aoTentar?.() }}>Tentar novamente</BotaoPlaca>
    <span role="status" className="dv-avisos-so-leitor">{vez > 0 ? texto : ''}</span>
  </div>
}
