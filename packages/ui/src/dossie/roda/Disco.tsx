'use client'

import { animate } from 'animejs/animation'
import { useId, useRef, type RefObject } from 'react'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { aneis, ASPECTOS, ESTRELA, fatia, paraBaixo, R, VAO, type Aspecto } from './formas'

/** Os pontos de um setor: um anel por ponto até o limite, cheio do miolo para fora. */
export function Pontos({ i, aspecto, valor, limite, vao = VAO }:
  { i: number; aspecto: Aspecto; valor: number; limite: number; vao?: number }) {
  const id = useId()
  const raiz = useRef<SVGGElement>(null)
  const { anterior, atual, vez } = useMudou(valor)
  // O ponto novo enche o anel de dentro para fora; o retirado esvazia de fora para dentro.
  useMovimento(raiz as unknown as RefObject<SVGSVGElement | null>, () => {
    raiz.current?.querySelectorAll<SVGCircleElement>('[data-enche]').forEach(el => {
      const sai = el.dataset.enche === 'sai', vazio = Number(el.dataset.vazio)
      const ponto = raiz.current!.querySelector<SVGGElement>(`[data-ponto="${el.dataset.k}"]`)!
      ponto.style.visibility = 'visible'
      animate(el, {
        scale: sai ? [1, vazio] : [vazio, 1], duration: TEMPO.medio,
        onComplete: () => { ponto.style.visibility = '' },
      })
    })
  }, [vez])

  return <g ref={raiz} data-aspecto={aspecto}>
    {aneis(limite, vao).map(([r0, r1], k) => {
      const d = fatia(i, r0, r1, vao), cheio = k < valor
      const novo = vez > 0 && cheio && k >= anterior, sai = !cheio && k < anterior && atual < anterior
      const alto = Math.min(11, (r1 - r0) * .3), borda = r1 + 16
      return <g key={k}>
        <path className="dv-roda-vaga" d={d} />
        {(cheio || sai) && <>
          {(novo || sai) && <clipPath id={`${id}-enche-${k}`}>
            <circle key={vez} r={borda} data-enche={sai ? 'sai' : 'entra'} data-k={k} data-vazio={(r0 - 5) / borda} />
          </clipPath>}
          <g className={`dv-roda-ponto ${sai ? 'dv-roda-saindo' : ''}`} data-ponto={k}
            clipPath={novo || sai ? `url(#${id}-enche-${k})` : undefined}>
            <clipPath id={`${id}-${k}`}><path d={d} /></clipPath>
            <path className="dv-roda-lado" d={d} />
            <g clipPath={`url(#${id}-${k})`}>
              <path className="dv-roda-face" d={d} style={paraBaixo(-alto)} />
            </g>
            <path className="dv-roda-risco" d={d} />
          </g>
        </>}
      </g>
    })}
  </g>
}

/** Corpo grosso: cilindro escuro embaixo, aro de metal em três tons entre duas linhas pretas e anel escuro. */
export function Base() {
  return <g aria-hidden>
    <g fill="var(--dv-tinta)"><circle r={R.aro} cy="24" /><rect x={-R.aro} width={R.aro * 2} height="24" /></g>
    <g fill="var(--dv-chassi-face)"><circle r={R.aro - 7} cy="23" /><rect x={7 - R.aro} width={R.aro * 2 - 14} height="23" /></g>
    <circle r={R.aro} fill="var(--dv-tinta)" />
    <circle r={R.aro - 7} fill="var(--dv-metal-sombra)" />
    <circle r={R.aro - 10} cx="-1.5" cy="-2.5" fill="var(--dv-metal-luz)" />
    <circle r={R.aro - 14} cx="1" cy="1.5" fill="var(--dv-metal)" />
    <circle r={R.anel + 11} fill="var(--dv-tinta)" />
    <circle r={R.anel + 6} fill="var(--dv-metal-luz)" />
    <circle r={R.anel + 3} fill="var(--dv-tinta)" />
    <circle r={R.anel - 1} fill="var(--dv-chassi)" />
    <circle r={R.disco + 5} fill="var(--dv-tinta)" />
    <circle r={R.disco} fill="var(--dv-folha)" />
  </g>
}

export function Miolo() {
  return <g aria-hidden pointerEvents="none">
    <circle r={R.miolo + 3} cy="8" fill="var(--dv-tinta)" />
    <circle r={R.miolo - 3} cy="7" fill="var(--dv-folha-sombra)" />
    <circle r={R.miolo + 2} fill="var(--dv-tinta)" />
    <circle r={R.miolo - 4} fill="var(--dv-folha-luz)" />
    <circle r={R.miolo - 7} cy="2" fill="var(--dv-folha)" />
    <path fill="var(--dv-tinta)" d={ESTRELA} />
  </g>
}

export const resumo = (valores: Readonly<Record<Aspecto, number>>) =>
  ASPECTOS.map(([id, nome]) => `${nome} ${valores[id]}`).join(', ')
