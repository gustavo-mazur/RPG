'use client'

import { createTimeline } from 'animejs/timeline'
import { useId, useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { CURVA } from '../movimento/tempos'
import { useMudou } from '../movimento/useMudou'
import { BOTAO, FOCO_BOTAO } from './formas'
import { ArteDaPrensa } from './ArteDaPrensa'

export type PropsPrensa = {
  podeConcluir: boolean
  concluida?: boolean
  /** Frase para a prensa travada. */
  motivo: string
  aoConcluir: () => void
  idDoMotivo?: string
  /** Só para a vitrine: congela o pistão embaixo. */
  'data-estado'?: 'carimbando'
}

export function Prensa({ podeConcluir, concluida = false, motivo, aoConcluir, idDoMotivo, ...resto }: PropsPrensa) {
  const raiz = useRef<HTMLDivElement>(null)
  const proprio = useId()
  const id = idDoMotivo ?? `trilho-motivo-${proprio}`
  const travada = !podeConcluir && !concluida
  const solta = useMudou(!travada)
  const feita = useMudou(concluida)

  // A barra solta de um lado, gira no parafuso que ficou e cai. Para travar, volta pelo mesmo caminho.
  useMovimento(raiz, () => {
    if (!solta.vez) return
    const barra = raiz.current!.querySelector('.dv-trilho-tranca')!
    const linha = createTimeline()
    if (solta.atual) linha
      .add(barra, { rotate: [0, 34], translateY: [0, 0], opacity: [1, 1], duration: 240, ease: CURVA.bater })
      .add(barra, { rotate: 27, duration: 90, ease: CURVA.assentar })
      .add(barra, { rotate: 33, duration: 80, ease: CURVA.sair })
      .add(barra, { rotate: 58, translateY: 34, duration: 220, ease: CURVA.sair })
      .add(barra, { opacity: 0, duration: 120, ease: 'linear' }, '-=120')
    else linha
      .add(barra, { rotate: [34, 0], translateY: [50, 0], duration: 300, ease: CURVA.assentar })
      .add(barra, { opacity: [1, 1], duration: 1 }, 0)
  }, [solta.vez])

  // Papel na bigorna, o pistão pega impulso, desce com peso, bate, a base treme e ele sobe.
  useMovimento(raiz, () => {
    if (!feita.vez) return
    const um = (s: string) => raiz.current!.querySelector(s)!
    const papel = um('.dv-trilho-papel'), pistao = um('.dv-trilho-pistao'), marca = um('.dv-trilho-marca'), corpo = um('.dv-trilho-corpo')
    const linha = createTimeline()
    if (!feita.atual) return void linha.add(papel, { opacity: [1, 1], translateY: [0, 52], duration: 260, ease: CURVA.sair })
      .add(papel, { opacity: 0, duration: 1 })
    linha
      .add(marca, { opacity: [0, 0], duration: 1 }, 0)
      // O papel sai de trás da placa do botão.
      .add(papel, { opacity: [1, 1], translateY: [52, 0], duration: 220, ease: CURVA.assentar }, 0)
      .add(pistao, { translateY: [0, -6], duration: 130, ease: CURVA.assentar }, 120)
      .add(pistao, { translateY: 27, duration: 230, ease: CURVA.bater })
      .add(corpo, { translateY: [{ to: 2.6, duration: 45 }, { to: -.8, duration: 60 }, { to: 0, duration: 70 }] })
      .add(marca, { opacity: 1, duration: 1 }, '<<')
      .add(pistao, { translateY: 0, duration: 340, ease: CURVA.assentar }, '+=80')
  }, [feita.vez])

  return <div ref={raiz} className="dv-trilho-prensa" data-travada={travada || undefined} data-concluida={concluida || undefined} data-estado={resto['data-estado']}>
    <div className="dv-trilho-corpo">
      <ArteDaPrensa />
      <button type="button" className="dv-nativo dv-trilho-concluir" aria-disabled={travada || concluida || undefined}
        aria-describedby={travada ? id : undefined} onClick={() => { if (!travada && !concluida) aoConcluir() }}>
        <Moldura desenho={FOCO_BOTAO} className="dv-foco" />
        <Moldura desenho={BOTAO} />
        <span>Concluir criação</span>
      </button>
    </div>
    <span id={id} className="dv-oculto">{travada ? motivo : ''}</span>
    <span role="status" className="dv-oculto">{feita.vez && concluida ? 'Criação concluída.' : ''}</span>
  </div>
}
