'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useMudou } from '../movimento/useMudou'
import { Ponta } from './Bico'
import { Base, Miolo, Pontos } from './Disco'
import { arcoDoNome, ASPECTOS, fatia, meioDe, paraBaixo, R, type Aspecto, type Valores } from './formas'
import { Placa } from './Placa'
import { vizinho } from './teclado'
import { useEstreita } from './useEstreita'
import { useGiro } from './useGiro'

export type PropsRodaDeAspectos = {
  valores: Valores
  /** Pontos máximos por aspecto. Define quantos anéis cada setor tem. */
  limite?: number
  escolhido: Aspecto | null
  aoEscolher: (aspecto: Aspecto | null) => void
  /** Mostra menos e mais na placa. */
  editavel?: boolean
  /** Falso quando não há ponto para gastar; `motivo` diz por quê. */
  podeAumentar?: boolean
  motivo?: string
  aoMudar?: (aspecto: Aspecto, valor: number) => void
  className?: string
}

const pedaco = (i: number) => fatia(i, R.disco + 3, R.aro - 4, 10)

/** Roda de aspectos da folha 19. O disco gira até o escolhido parar no bico; aro, luz e centro ficam. */
export function RodaDeAspectos({ valores, limite = 2, escolhido, aoEscolher, editavel = false, podeAumentar = true, motivo, aoMudar, className = '' }: PropsRodaDeAspectos) {
  const id = useId()
  const peca = useRef<HTMLDivElement>(null)
  const disco = useRef<SVGGElement>(null)
  const [sobre, setSobre] = useState<Aspecto | null>(null)
  const [foco, setFoco] = useState(0)
  const estreita = useEstreita(peca)
  const { engatado, mostrado } = useGiro(disco, escolhido, estreita)
  const girando = escolhido !== null && engatado === null
  const estado = engatado ? 'aberta' : girando ? 'girando' : 'fechada'
  const naTab = escolhido ? ASPECTOS.findIndex(([a]) => a === escolhido) : foco
  // Ao fechar, o pedaço espera a placa recolher antes de voltar.
  const solto = useMudou(engatado).anterior

  const teclar = (e: KeyboardEvent, i: number, a: Aspecto) => {
    const alvo = vizinho(i, e.key)
    if (alvo !== null) {
      e.preventDefault()
      disco.current?.querySelectorAll<SVGGElement>('[role=button]')[alvo]?.focus({ preventScroll: true })
      if (escolhido) aoEscolher(ASPECTOS[alvo]![0])
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      aoEscolher(escolhido === a ? null : a)
    } else if (e.key === 'Escape') aoEscolher(null)
  }

  return <div ref={peca} className={`dv-roda-cores dv-roda-peca ${className}`}>
    <div className="dv-roda-arranjo" data-placa={estado}>
      <svg className="dv-roda-disco-todo" viewBox="-396 -396 792 796" role="group" aria-label="Roda de aspectos">
        <Base />
        <g ref={disco}>
          {ASPECTOS.map(([a, nome], i) => <g key={a} className="dv-roda-setor" data-aspecto={a} data-meio={meioDe(i)} role="button"
            tabIndex={i === naTab ? 0 : -1} aria-pressed={escolhido === a}
            aria-label={`${nome}, ${valores[a]} de ${limite} pontos`}
            data-salta={engatado === a || undefined}
            data-sobre={(sobre === a && !girando) || undefined}
            data-solto={(!escolhido && solto === a) || undefined}
            onClick={() => { setSobre(null); aoEscolher(escolhido === a ? null : a) }}
            onKeyDown={e => teclar(e, i, a)}
            onFocus={e => { setFoco(i); if (e.currentTarget.matches(':focus-visible')) setSobre(a) }}
            onBlur={() => setSobre(null)}
            // Só o movimento do mouse conta: o disco girando por baixo dele não ergue ninguém.
            onPointerMove={e => { if (e.pointerType === 'mouse' && !girando) setSobre(a) }}
            onPointerLeave={() => setSobre(null)}>
            <path className="dv-roda-alvo" d={fatia(i, R.miolo, R.aro)} />
            <Pontos i={i} aspecto={a} valor={valores[a]} limite={limite} />
            <g className="dv-roda-salto">
              {/* Espessura do pedaço: cópias descendo, a última com contorno. */}
              <g className="dv-roda-salto-lado">
                <path d={pedaco(i)} style={paraBaixo(16)} />
                {[12, 8, 4].map(y => <path key={y} className="dv-roda-salto-miolo" d={pedaco(i)} style={paraBaixo(y)} />)}
              </g>
              <path className="dv-roda-salto-face" d={pedaco(i)} />
              {/* Fio de luz na quina de cima: a própria face, deslocada e recortada por ela. */}
              <clipPath id={`${id}-luz-${a}`}><path d={pedaco(i)} /></clipPath>
              <g clipPath={`url(#${id}-luz-${a})`}><path className="dv-roda-salto-luz" d={pedaco(i)} style={paraBaixo(8)} /></g>
              {/* O nome nos dois sentidos; o giro mostra o que fica de pé. */}
              {[false, true].map(baixo => <g key={String(baixo)} className={baixo ? 'dv-roda-de-baixo' : 'dv-roda-de-cima'} aria-hidden>
                <path id={`${id}-${a}-${baixo}`} d={arcoDoNome(i, R.anel - 37, 19, baixo)} fill="none" />
                <text className="dv-roda-rotulo">
                  <textPath href={`#${id}-${a}-${baixo}`} startOffset="50%" textAnchor="middle">{nome} {valores[a]}</textPath>
                </text>
              </g>)}
            </g>
            {['dv-roda-foco-fora', 'dv-roda-foco'].map(c => <path key={c} className={c} d={fatia(i, R.miolo + 9, R.aro - 12, 16)} />)}
          </g>)}
        </g>
        <Miolo />
        <Ponta />
      </svg>
      <Placa aspecto={mostrado} nome={ASPECTOS.find(([a]) => a === mostrado)![1]} valor={valores[mostrado]}
        limite={limite} editavel={editavel} podeAumentar={podeAumentar} motivo={motivo}
        aberta={estado === 'aberta'} aoMudar={v => aoMudar?.(mostrado, v)} />
    </div>
  </div>
}
