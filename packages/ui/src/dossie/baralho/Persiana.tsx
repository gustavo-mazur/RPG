'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef, useState, type ReactNode } from 'react'
import { Simbolo } from '../../icones'
import { Moldura } from '../moldura/Moldura'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import type { NomeNaipe } from '../conjuracao/naipes'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { AVISO } from './formas'

/** Persiana do compartimento: as lâminas sobem e somem no rolo, uma a uma. */
export function Persiana({ naipe, fechada, aoFim, children }: { naipe: NomeNaipe; fechada: boolean; aoFim?: (fechada: boolean) => void; children?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { vez } = useMudou(fechada)
  /** Quanto está recolhida: 0 fechada, 1 aberta. Guardado para o clique no meio do caminho. */
  const aberta = useRef(fechada ? 0 : 1)
  // O aviso só sai do DOM depois que a persiana terminou de subir.
  const [recolhida, setRecolhida] = useState(!fechada)
  if (fechada && recolhida) setRecolhida(false)
  const acabar = () => { setRecolhida(!fechada); aoFim?.(fechada) }

  useMovimento(raiz, () => {
    if (vez === 0 || !raiz.current) return
    const caixa = raiz.current.querySelector<HTMLElement>('.dv-baralho-ripas')!
    const laminas = [...caixa.querySelectorAll<HTMLElement>('.dv-baralho-laminas i')]
    const soltas = [...caixa.querySelectorAll<HTMLElement>('.dv-baralho-frente, .dv-baralho-puxador')]
    const altura = caixa.clientHeight
    const estado = { p: aberta.current }
    const desenhar = () => {
      aberta.current = estado.p
      const subiu = estado.p * altura
      laminas.forEach(l => {
        const alta = l.offsetHeight, y = l.offsetTop - subiu
        // Ao chegar no rolo, a lâmina achata e some.
        l.style.transform = y >= 0 ? `translateY(${-subiu}px)` : `translateY(${-l.offsetTop}px) scaleY(${Math.max(0, 1 + y / alta)})`
      })
      soltas.forEach(s => { s.style.transform = `translateY(${-subiu}px)` })
    }
    const limpar = () => { caixa.style.visibility = ''; [...laminas, ...soltas].forEach(e => { e.style.transform = '' }) }
    caixa.style.visibility = 'visible'
    desenhar()
    const fim = fechada ? 0 : 1
    const t = createTimeline({ onComplete: () => { limpar(); acabar() } })
    // Abrir: o puxador cede, a persiana dispara e freia no rolo. Fechar: cai com peso e assenta.
    if (fechada) t.add(estado, { p: 0, duration: 420, ease: CURVA.bater, onUpdate: desenhar })
      .add(estado, { p: .035, duration: 80, onUpdate: desenhar }).add(estado, { p: fim, duration: 90, onUpdate: desenhar })
    else t.add(estado, { p: -.025, duration: 90, onUpdate: desenhar }).add(estado, { p: fim, duration: 520, ease: 'inOut(2.2)', onUpdate: desenhar })
    return limpar
  }, [vez], () => { aberta.current = fechada ? 0 : 1; acabar() })

  return <div ref={raiz} className="dv-baralho-persiana" data-fechada={fechada || undefined}>
    <div className="dv-baralho-ripas" inert={!fechada}>
      <div className="dv-baralho-laminas" aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>
      <div className="dv-baralho-frente">
        <div className="dv-baralho-aviso">
          <Moldura desenho={AVISO} />
          <span className="dv-baralho-selo"><ParafusoForte tipo="fenda" tamanho={14} giro={-35} /><Simbolo naipe={naipe} tamanho={32} /><ParafusoForte tipo="fenda" tamanho={14} giro={40} /></span>
          {!recolhida && children}
        </div>
      </div>
      <i className="dv-baralho-puxador" aria-hidden />
    </div>
    <i className="dv-baralho-rolo" aria-hidden />
  </div>
}
