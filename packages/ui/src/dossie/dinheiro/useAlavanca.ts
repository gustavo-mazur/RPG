'use client'

import { createTimeline } from 'animejs/timeline'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'

/** Comprimento da haste em repouso e curso do carro, em px. */
const HASTE = 59, CURSO = 36

/** A alavanca gira 120 graus num eixo que desce pela fenda. `p` vai de 0 (em cima) a 1 (no fim). */
function posar(botao: HTMLElement, p: number) {
  const giro = p * Math.PI * 2 / 3, braco = HASTE * Math.cos(giro), carro = CURSO * p
  const por = (seletor: string, valor: string) =>
    botao.querySelectorAll<HTMLElement>(seletor).forEach(el => { el.style.transform = p ? valor : '' })
  // No meio do arco o punho vem na direção de quem olha: cresce e a haste some atrás dele.
  por('.dv-dinheiro-punho', `translateY(${carro + HASTE - braco}px) scale(${1 + .2 * Math.sin(giro)})`)
  por('.dv-dinheiro-haste', `translateY(${carro}px) scaleY(${braco / HASTE})`)
  por('.dv-dinheiro-gola, .dv-dinheiro-trava', `translateY(${carro}px)`)
}

/** Puxão inteiro quando `vez` muda; puxão que trava no meio quando `tentativa` muda. */
export function useAlavanca(raiz: RefObject<HTMLElement | null>, vez: number, tentativa: number) {
  const posicao = useRef({ p: 0 })
  const atual = useRef<ReturnType<typeof createTimeline> | null>(null)
  const visto = useRef({ vez, tentativa })

  useLayoutEffect(() => {
    const puxou = visto.current.vez !== vez, travou = visto.current.tentativa !== tentativa
    visto.current = { vez, tentativa }
    const botao = raiz.current?.querySelector<HTMLElement>('.dv-dinheiro-alavanca')
    if (!botao || !(puxou || travou) || semMovimento()) return

    atual.current?.cancel()
    const alvo = posicao.current
    botao.dataset.movendo = ''
    const linha = createTimeline({
      onUpdate: () => posar(botao, alvo.p),
      onComplete: () => { alvo.p = 0; posar(botao, 0); delete botao.dataset.movendo },
    })
    if (puxou) linha
      .add(alvo, { p: -.07, duration: 90, ease: CURVA.assentar })
      .add(alvo, { p: 1, duration: 250, ease: CURVA.bater })
      .add(alvo, { p: .92, duration: 55, ease: CURVA.assentar })
      .add(alvo, { p: 1, duration: 55, ease: CURVA.sair })
      .add(alvo, { p: -.08, duration: 270, ease: CURVA.assentar }, '+=120')
      .add(alvo, { p: 0, duration: 120, ease: CURVA.assentar })
    else {
      linha
        .add(alvo, { p: .4, duration: 190, ease: CURVA.bater })
        .add(alvo, { p: .31, duration: 60, ease: CURVA.assentar })
        .add(alvo, { p: .4, duration: 70, ease: CURVA.sair })
        .add(alvo, { p: .34, duration: 60, ease: CURVA.assentar })
        .add(alvo, { p: -.05, duration: 220, ease: CURVA.assentar }, '+=90')
        .add(alvo, { p: 0, duration: 100, ease: CURVA.assentar })
      const aviso = raiz.current?.querySelector<HTMLElement>('.dv-dinheiro-aviso')
      if (aviso) linha.add(aviso, { scale: [{ from: 1, to: 1.06, duration: 90 }, { to: 1, duration: 160 }], ease: CURVA.assentar }, 190)
    }
    atual.current = linha
  }, [raiz, vez, tentativa])
}
