'use client'

import { animate } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { CONSULTA_REDUZIR } from '../movimento/tempos'

export const DURACAO = 840
/** A capa é pesada: custa a sair, ganha velocidade e chega devagar. */
const PESO = cubicBezier(.5, .05, .25, 1)
const trecho = (p: number, de: number, ate: number) => Math.min(1, Math.max(0, (p - de) / (ate - de)))
const arco = (t: number) => Math.sin(Math.PI * t)

/**
 * Um instante da abertura: `p` vai de 0 (fechada) a 1 (aberta), e fechar percorre o mesmo caminho ao contrário.
 * Primeiro o trinco gira, depois a lingueta recolhe, a capa vira e o livro assenta onde ela pousou.
 */
export function quadro(p: number, abrindo: boolean) {
  const giro = PESO(trecho(p, .2, .84))
  const pouso = abrindo ? trecho(p, .84, 1) : 1 - trecho(p, .04, .2)
  const assenta = abrindo || p < .2 ? arco(pouso) : 0
  return {
    trinco: 90 * trecho(p, 0, .11),
    lingueta: -16 * trecho(p, .09, .2),
    /** 0 é a capa deitada à direita (fechada); 1, à esquerda (aberta). */
    giro,
    /** Ao pousar, a capa volta uns graus e o livro afunda. */
    repique: 2.5 * assenta * (abrindo ? 1 : -1),
    baque: 5 * assenta,
  }
}

const PECAS = ['livro', 'folhagiro', 'capa', 'trinco', 'lingueta'] as const

function pintar(raiz: HTMLElement, p: number, abrindo: boolean) {
  const [livro, folha, capa, trinco, lingueta] = PECAS.map(n => raiz.querySelector<HTMLElement>(`.dv-credencial-${n}`))
  if (!livro) return
  const q = quadro(p, abrindo)
  // Em tela estreita as metades ficam empilhadas: a capa abre como porta, presa pela esquerda.
  const empilhada = getComputedStyle(livro).getPropertyValue('--dv-credencial-empilhada').trim() === '1'
  livro.style.transform = empilhada ? `translateY(${q.baque}px)`
    : `translate(calc(${(q.giro - 1) * 25}% - ${(1 - q.giro) * 7}px), ${q.baque}px)`
  if (folha) folha.style.transform = empilhada ? 'none' : `rotateY(${180 * (1 - q.giro) + q.repique}deg)`
  if (capa && empilhada) {
    capa.style.transform = `rotateY(${-92 * q.giro}deg)`
    capa.style.opacity = q.giro === 1 ? '0' : ''
  }
  if (trinco) trinco.style.transform = `rotate(${q.trinco}deg)`
  if (lingueta) lingueta.style.transform = `translateX(${q.lingueta}px)`
}

function limpar(raiz: HTMLElement) {
  for (const n of PECAS) {
    const el = raiz.querySelector<HTMLElement>(`.dv-credencial-${n}`)
    if (el) el.style.transform = el.style.opacity = ''
  }
}

/**
 * Leva a credencial de um estado ao outro e diz se ainda está em movimento.
 * Um clique no meio inverte o caminho a partir de onde a capa estava. `congelado` para num instante (galeria).
 */
export function useAbertura(raiz: RefObject<HTMLElement | null>, aberta: boolean, vez: number, congelado?: number) {
  const [fim, setFim] = useState(vez)
  const lugar = useRef(aberta ? 1 : 0)

  useLayoutEffect(() => {
    const el = raiz.current
    if (!el) return
    if (congelado !== undefined) return pintar(el, congelado, true)
    if (vez === 0) return
    const alvo = aberta ? 1 : 0
    const acabar = () => { lugar.current = alvo; limpar(el); setFim(vez) }
    if (matchMedia(CONSULTA_REDUZIR).matches) return acabar()
    const t = { p: lugar.current }
    pintar(el, t.p, aberta)
    const anima = animate(t, {
      p: alvo, ease: 'linear', duration: DURACAO * Math.abs(alvo - t.p),
      onUpdate: () => { lugar.current = t.p; pintar(el, t.p, aberta) },
      onComplete: acabar,
    })
    return () => { anima.pause() }
  }, [vez])

  return vez !== fim
}
