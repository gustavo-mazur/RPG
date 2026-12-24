'use client'

import { animate } from 'animejs/animation'
import type { RefObject } from 'react'
import { useMovimento } from '../movimento/useMovimento'
import { FIM, montarTrituradora } from './triturar'

/** Tritura o `papel` da peça. Sem `aoFim`, fica parado no meio do corte (vitrine). */
export function useTriturador(raiz: RefObject<HTMLElement | null>, papel: string, ligado?: boolean, aoFim?: () => void) {
  useMovimento(raiz, () => {
    const peca = raiz.current, folha = peca?.querySelector<HTMLElement>(papel)
    if (!ligado || !peca || !folha) return
    // Só a exclusão de verdade traz a ficha inteira para a vista; o quadro parado não mexe na página.
    if (aoFim) peca.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const { desenhar, desfazer } = montarTrituradora(peca, folha)
    if (!aoFim) { desenhar(FIM * .42); return desfazer }
    const relogio = { t: 0 }
    animate(relogio, { t: FIM, duration: FIM, ease: 'linear', onUpdate: () => desenhar(relogio.t), onComplete: () => aoFim() })
    return desfazer
  }, [ligado], () => { if (ligado) aoFim?.() })
}
