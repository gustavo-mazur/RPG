'use client'

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type MouseEvent } from 'react'
import { semMovimento } from '../movimento/semMovimento'
import { filaDoTab, proximoDoTab } from './teclado'

/** Quanto dura a saída: as presas soltam e a janela sobe. Igual ao css. */
export const SAIDA = 300

type Opcoes = {
  aberta: boolean
  aoFechar: () => void
  /** Tempo a mais antes de sair, em ms. */
  espera?: (dialogo: HTMLDialogElement) => number
  /** Quem recebe o foco ao abrir. Sem retorno, o título. */
  foco?: (dialogo: HTMLDialogElement) => HTMLElement | null
  fecharNoFundo?: boolean
  /** O botão que abriu a janela saiu da tela (uma exclusão, por exemplo): decida quem recebe o foco. */
  seQuemAbriuSumiu?: () => void
}

/**
 * Vida de uma janela nativa: `showModal`, fase de entrada e saída para o css, Tab preso, Esc, clique no fundo
 * e foco devolvido. `montada` diz se o conteúdo existe; `vez` muda a cada abertura e serve de `key`.
 */
export function useJanela({ aberta, aoFechar, espera, foco, fecharNoFundo = false, seQuemAbriuSumiu }: Opcoes) {
  const ref = useRef<HTMLDialogElement>(null)
  const quemAbriu = useRef<HTMLElement | null>(null)
  const apertouFundo = useRef(false)
  const [montada, setMontada] = useState(false)
  if (aberta && !montada) setMontada(true)
  // Cada abertura começa limpa, mesmo que a anterior ainda estivesse saindo.
  const [abertura, setAbertura] = useState({ aberta, vez: 0 })
  if (abertura.aberta !== aberta) setAbertura({ aberta, vez: abertura.vez + (aberta ? 1 : 0) })

  const sumiu = useRef(seQuemAbriuSumiu)
  useLayoutEffect(() => { sumiu.current = seQuemAbriuSumiu })
  const desligar = () => {
    const d = ref.current, dono = quemAbriu.current
    if (!d?.open) return
    d.close()
    if (dono?.isConnected) dono.focus(); else sumiu.current?.()
  }

  useLayoutEffect(() => {
    const d = ref.current!
    if (!montada) return
    if (aberta) {
      if (!d.open) {
        quemAbriu.current = document.activeElement as HTMLElement | null
        d.showModal()
        ;(foco?.(d) ?? d.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true })
      }
      void d.offsetHeight // o navegador precisa ver a janela em cima antes de ela descer
      d.dataset.fase = 'dentro'
      return
    }
    d.dataset.fase = 'saindo'
    const t = setTimeout(() => { desligar(); setMontada(false) }, semMovimento() ? 0 : SAIDA + (espera?.(d) ?? 0))
    return () => clearTimeout(t)
  }, [aberta, montada])

  // Quem desmonta a janela aberta também devolve o foco.
  useEffect(() => desligar, [])

  return {
    montada, vez: abertura.vez,
    dialogo: {
      ref,
      onKeyDown: (e: KeyboardEvent<HTMLDialogElement>) => {
        // Uma janela aberta por cima desta cuida do próprio Tab.
        if (e.key !== 'Tab' || (e.target as Element).closest('dialog') !== e.currentTarget) return
        const alvo = proximoDoTab(filaDoTab(e.currentTarget), document.activeElement, e.shiftKey)
        if (alvo) { e.preventDefault(); alvo.focus() }
      },
      onCancel: (e: { preventDefault: () => void; target: EventTarget; currentTarget: EventTarget }) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault(); aoFechar()
      },
      onClose: () => { if (aberta && !ref.current?.open) aoFechar() },
      // O fundo é o próprio `dialog`. Vale só o clique que começou nele, para não fechar ao arrastar uma seleção para fora.
      onPointerDown: (e: PointerEvent) => { apertouFundo.current = e.target === e.currentTarget },
      onClick: (e: MouseEvent) => { if (fecharNoFundo && apertouFundo.current && e.target === e.currentTarget) aoFechar() },
    },
  }
}
