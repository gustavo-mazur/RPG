'use client'

import { animate } from 'animejs/animation'
import { useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { usePresenca } from '../movimento/usePresenca'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Barra } from './arte'
import { POCO, TAMPA } from './formas'
import { vagas } from './logica'

export const Peso = () => <span className="dv-distribuir-peso"><Barra /></span>

/** Preparação (solta), voo em arco e assentamento (bate e achata). */
const VOO = { solta: 80, voo: 340, bate: 160 }

/**
 * O poço com um peso por ponto. O peso sai da bandeja de pontos livres e cai na coluna; tirado, volta.
 * Sem bandeja por perto (ou no Ser, que é calculado), cai do alto do poço.
 */
export function Pilha({ valor, maximo, daBandeja = false }: { valor: number; maximo: number; daBandeja?: boolean }) {
  const raiz = useRef<HTMLSpanElement>(null)
  const { anterior, vez } = useMudou(valor)
  const pesos = Array.from({ length: Math.max(0, valor) }, (_, i) => ({ id: String(i) }))
  const { saindo, concluir } = usePresenca(pesos)
  const cheia = valor > 0 && valor >= maximo
  const tampa = usePresenca(cheia ? [{ id: 'tampa' }] : [])
  const mudouTampa = useMudou(cheia)

  const bandeja = () => daBandeja ? raiz.current!.closest('.dv-distribuir')?.querySelector<HTMLElement>('.dv-distribuir-bandeja') ?? null : null
  /** Do lugar do peso até a bandeja, ou até o alto do poço. */
  const caminho = (peso: HTMLElement) => {
    const de = bandeja()?.getBoundingClientRect(), p = peso.getBoundingClientRect()
    if (!de) return { x: 0, y: raiz.current!.getBoundingClientRect().top - p.top - p.height / 2 }
    return { x: de.left + de.width / 2 - p.left - p.width / 2, y: de.top + de.height / 2 - p.top - p.height / 2 }
  }

  useMovimento(raiz, () => {
    const lista = raiz.current!.querySelectorAll<HTMLElement>('.dv-distribuir-vaga')
    const pesoDa = (i: number) => lista[i]?.querySelector<HTMLElement>('.dv-distribuir-peso') ?? null
    const { solta, voo, bate } = VOO
    if (vez) for (let i = anterior; i < valor; i++) {
      const peso = pesoDa(i)
      if (!peso) continue
      const { x, y } = caminho(peso)
      animate(peso, {
        x: [{ from: x, to: x, duration: solta }, { to: 0, duration: voo, ease: 'inOutSine' }],
        y: [{ from: y, to: y - 14, duration: solta }, { to: Math.min(y, 0) - 26, duration: voo * .5, ease: 'outQuad' }, { to: 0, duration: voo * .5, ease: CURVA.bater }],
        rotate: [{ from: 0, to: -8, duration: solta }, { to: 5, duration: voo * .6 }, { to: 0, duration: voo * .4 }],
        scaleY: [{ from: 1, to: 1, duration: solta + voo }, { to: .74, duration: bate * .35 }, { to: 1, duration: bate * .65 }],
        delay: (i - anterior) * 60,
      })
    }
    for (const { id } of saindo) {
      const peso = pesoDa(Number(id))
      if (!peso) { concluir(id); continue }
      const { x, y } = caminho(peso), chega = bandeja()?.querySelector<HTMLElement>('.dv-distribuir-peso:last-child')
      if (chega) animate(chega, { opacity: [{ from: 0, to: 0, duration: solta + voo }, { to: 1, duration: 1 }] })
      animate(peso, {
        x: [{ from: 0, to: 0, duration: solta }, { to: x, duration: voo, ease: 'inOutSine' }],
        y: [{ from: 0, to: -12, duration: solta, ease: 'outQuad' }, { to: Math.min(y, 0) - 26, duration: voo * .55, ease: 'outQuad' }, { to: y, duration: voo * .45, ease: CURVA.bater }],
        rotate: [{ from: 0, to: 6, duration: solta }, { to: -5, duration: voo * .6 }, { to: 0, duration: voo * .4 }],
        onComplete: () => concluir(id),
      })
    }
  }, [valor, saindo.length], () => saindo.forEach(p => concluir(p.id)))

  // A tampa fecha depois que o último peso assenta e abre antes de ele sair.
  useMovimento(raiz, () => {
    const el = raiz.current!.querySelector<HTMLElement>('.dv-distribuir-tampa')
    if (!el || !mudouTampa.vez) return
    const parafusos = el.querySelectorAll('.dv-parafuso')
    if (cheia) {
      const espera = VOO.solta + VOO.voo
      animate(el, { opacity: [{ from: 0, to: 0, duration: espera }, { to: 1, duration: 40 }], y: [{ from: -18, to: -18, duration: espera }, { to: 1.5, duration: 140, ease: CURVA.bater }, { to: 0, duration: 90 }] })
      animate(parafusos, { rotate: [-180, 0], delay: espera + 150, duration: 260 })
    } else animate(el, { y: [0, -18], opacity: [{ from: 1, to: 1, duration: 100 }, { to: 0, duration: 60 }], duration: 160, ease: CURVA.sair, onComplete: () => tampa.concluir('tampa') })
  }, [cheia], () => tampa.concluir('tampa'))

  const total = vagas(Math.max(valor, ...saindo.map(p => Number(p.id) + 1)), maximo)
  return <span ref={raiz} className="dv-distribuir-poco" aria-hidden>
    <Moldura desenho={POCO} />
    {Array.from({ length: total }, (_, i) =>
      <span key={i} className="dv-distribuir-vaga" data-cheia={i < valor || undefined}>
        {(i < valor || saindo.some(p => p.id === String(i))) && <Peso />}
      </span>)}
    {(cheia || tampa.saindo.length > 0) && <span className="dv-distribuir-tampa">
      <Moldura desenho={TAMPA} /><ParafusoForte tipo="cruz" tamanho={14} /><ParafusoForte tipo="cruz" tamanho={14} giro={45} />
    </span>}
  </span>
}
