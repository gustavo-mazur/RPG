'use client'

import { animate } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { useRef, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import type { Soltura } from './AnelDaRoleta'
import { curto } from './formas'

/** Preparação (a garra abre), giro com inércia, assentamento (volta do dente) e fecho. Em ms. */
const T = { abre: 130, giro: 520, assenta: 170, fecha: 160, cresce: 260 } as const
const GIRAR = cubicBezier(.5, 0, .2, 1)

/** O React já desenha o anel no lugar final; `--sobra` é o caminho que ainda falta percorrer. */
export function useGiro(raiz: RefObject<HTMLDivElement | null>, giro: number, total: number, soltura: Soltura) {
  const antes = useRef(giro)
  const sobra = useRef(0)
  const vista = useRef(soltura.vez)

  useMovimento(raiz, () => {
    const el = raiz.current!
    const solto = soltura.vez !== vista.current ? soltura.de : 0
    const de = curto(antes.current + sobra.current + solto - giro)
    antes.current = giro
    vista.current = soltura.vez
    if (Math.abs(de) < .5) return
    sobra.current = de
    el.style.setProperty('--sobra', `${de}deg`)
    // Passa um pouco do dente e volta para travar. Depois do arrasto não há o que esperar.
    const passa = -Math.sign(de) * Math.min(7, 90 / total, Math.abs(de) / 2)
    animate(el, {
      '--sobra': [
        { from: `${de}deg`, to: `${de}deg`, duration: solto ? 1 : T.abre },
        { to: `${passa}deg`, duration: solto ? T.giro / 2 : T.giro, ease: solto ? CURVA.assentar : GIRAR },
        { to: '0deg', duration: T.assenta, ease: CURVA.assentar },
      ],
      onRender: () => { sobra.current = parseFloat(el.style.getPropertyValue('--sobra')) || 0 },
      onComplete: () => { sobra.current = 0 },
    })
  }, [giro, soltura.vez], () => { antes.current = giro; vista.current = soltura.vez; sobra.current = 0 })
}

type Escolha = { forma?: string; efeito?: string; vezForma: number; vezEfeito: number }

/** A garra abre antes do giro e fecha depois; a ligação violeta se recolhe e cresce até o novo escolhido. */
export function useGarraELigacao(raiz: RefObject<HTMLDivElement | null>, { forma, efeito, vezForma, vezEfeito }: Escolha) {
  const garra = useRef({ chave: `${efeito} ${vezEfeito}`, vez: vezEfeito, abre: 0 })
  const liga = useRef({ chave: `${forma} ${efeito} ${vezForma} ${vezEfeito}`, vezes: vezForma + vezEfeito, v: 1 })

  const mover = (svg: string, nome: string, guarda: { current: Record<string, unknown> }, campo: string, de: number, quadros: { to: number; duration: number }[]) => {
    const el = raiz.current!.querySelector<SVGSVGElement>(svg)
    if (!el) return
    el.style.setProperty(nome, `${de}`)
    animate(el, {
      [nome]: quadros.map((q, i) => ({ ...q, ...(i === 0 && { from: de }), ease: CURVA.assentar })),
      onRender: () => { guarda.current[campo] = parseFloat(el.style.getPropertyValue(nome)) },
    })
  }

  useMovimento(raiz, () => {
    const g = garra.current, chave = `${efeito} ${vezEfeito}`
    if (chave === g.chave) return
    // Depois de arrastar, a garra já está aberta: só espera o anel assentar.
    const solta = g.vez !== vezEfeito, de = solta ? 1 : g.abre
    g.chave = chave
    g.vez = vezEfeito
    mover('.dv-roleta-garra', '--abre', garra, 'abre', de, [
      { to: 1, duration: solta ? 1 : T.abre },
      { to: 1, duration: solta ? T.giro / 2 + T.assenta / 2 : T.giro + T.assenta / 2 },
      { to: 0, duration: T.fecha },
    ])
  }, [efeito, vezEfeito])

  useMovimento(raiz, () => {
    const l = liga.current, chave = `${forma} ${efeito} ${vezForma} ${vezEfeito}`
    if (chave === l.chave) return
    const solta = l.vezes !== vezForma + vezEfeito, de = solta ? 0 : l.v
    l.chave = chave
    l.vezes = vezForma + vezEfeito
    mover('.dv-roleta-ligacao', '--liga', liga, 'v', de, [
      { to: 0, duration: solta ? 1 : T.abre },
      { to: 0, duration: solta ? T.giro / 2 + T.assenta : T.giro + T.assenta },
      { to: 1, duration: T.cresce },
    ])
  }, [forma, efeito, vezForma, vezEfeito])
}
