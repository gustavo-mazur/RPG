'use client'
import type { ReactNode } from 'react'
import { Barra, type Area } from './Barra'
import { Mesa, type PropsMesa } from './Mesa'
import { useAcao } from './useAcao'
import './moldura.css'

type Props = PropsMesa & {
  /** Aba acesa na barra. */
  area: Area
  children: ReactNode
}

/**
 * Moldura das telas da conta: barra, título e a área útil sobre a mesa.
 * No computador ela tem a altura da janela, e o conteúdo recebe o que sobra: quem passar disso rola por dentro.
 */
export function MolduraDaConta({ area, aviso, ...mesa }: Props) {
  // Falhar ao sair não é assunto da tela: a própria moldura avisa.
  const saida = useAcao()
  const mostra = saida.erro ? { texto: saida.erro, aoFechar: saida.limpar } : aviso
  return <div className="conta">
    <Barra area={area} saida={saida} />
    <Mesa {...mesa} aviso={mostra} />
  </div>
}
