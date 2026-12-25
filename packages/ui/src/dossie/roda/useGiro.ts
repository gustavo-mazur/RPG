'use client'

import { animate, type JSAnimation } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { ASPECTOS, caminho, type Aspecto } from './formas'
import { semMovimento } from '../movimento/semMovimento'

/** Tempo de recolher a placa e abaixar o pedaço antes de girar. Acompanha `girando` nas folhas de estilo. */
const RECOLHER = 180
const TRANCO = 90
const PESO = cubicBezier(.55, 0, .3, 1)

/** Põe o disco em `graus`: gira, mantém a luz vinda de cima e endireita os nomes de baixo. */
function aplicar(disco: SVGGElement, graus: number) {
  const rad = graus * Math.PI / 180
  disco.setAttribute('transform', `rotate(${graus.toFixed(2)})`)
  disco.style.setProperty('--dv-sen', Math.sin(rad).toFixed(4))
  disco.style.setProperty('--dv-cos', Math.cos(rad).toFixed(4))
  disco.querySelectorAll('[data-meio]').forEach(el => {
    const onde = ((Number(el.getAttribute('data-meio')) + graus) % 360 + 360) % 360
    // A folga passa do tranco (3,5°): o nome parado de lado não pisca quando o disco passa do ponto.
    el.toggleAttribute('data-baixo', onde > 95 && onde < 265)
  })
}

/**
 * Gira o disco até o escolhido parar no bico (3 horas; 6 horas na tela estreita).
 * `engatado` é o aspecto já parado ali: só ele salta e vai para a placa.
 * Sem escolha, o disco fica como parou.
 */
export function useGiro(disco: RefObject<SVGGElement | null>, escolhido: Aspecto | null, estreita: boolean) {
  const [engatado, setEngatado] = useState(escolhido)
  const [mostrado, setMostrado] = useState<Aspecto>(escolhido ?? 'combate')
  const angulo = useRef(0)
  const giro = useRef<JSAnimation | null>(null)
  const pedido = useRef<Aspecto | null | undefined>(undefined)
  /** Quando algo esteve para fora pela última vez. */
  const solto = useRef(-Infinity)
  /** Se o último quadro mostrado tinha um pedaço engatado. */
  const aberto = useRef(false)

  useLayoutEffect(() => {
    const g = disco.current
    if (!g) return
    // Primeira montagem ou mudança de largura: vai direto, sem animar.
    const direto = pedido.current === undefined || pedido.current === escolhido
    pedido.current = escolhido
    if (aberto.current) solto.current = performance.now()
    if (!escolhido) {
      setEngatado(null)
      // Fechar no meio do giro deixa o disco terminar; na montagem, só desenha.
      if (!giro.current) aplicar(g, angulo.current)
      return
    }
    const falta = caminho(angulo.current, ASPECTOS.findIndex(([a]) => a === escolhido), estreita)
    const fim = angulo.current + falta
    const parar = () => {
      giro.current = null
      angulo.current = fim
      aplicar(g, fim)
      setEngatado(escolhido)
      setMostrado(escolhido)
    }
    giro.current?.pause()
    if (direto || Math.abs(falta) < .5 || semMovimento()) return parar()
    setEngatado(null)
    const passos = Math.max(1, Math.abs(falta) / 60)
    const ida = Math.min(600, 225 + 125 * passos) - TRANCO
    const quadro = { a: angulo.current }
    giro.current = animate(quadro, {
      a: [{ to: fim + Math.sign(falta) * 3.5, duration: ida, ease: PESO }, { to: fim, duration: TRANCO, ease: CURVA.assentar }],
      delay: performance.now() - solto.current < 420 ? RECOLHER : 0,
      onUpdate: () => { angulo.current = quadro.a; aplicar(g, quadro.a) },
      onComplete: parar,
    })
  }, [escolhido, estreita, disco])

  // Depois do efeito acima: ali ainda vale o que estava na tela antes desta mudança.
  useLayoutEffect(() => { aberto.current = escolhido !== null && engatado === escolhido })
  useEffect(() => () => { giro.current?.pause() }, [])

  return { engatado: escolhido !== null && engatado === escolhido ? escolhido : null, mostrado }
}

