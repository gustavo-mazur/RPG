'use client'
import type { ReactNode } from 'react'
import { Plaqueta, Trava } from '@rpg/ui/src/dossie'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { Aviso, type PropsAviso } from './Aviso'
import { Barra, type Area } from './Barra'
import { MESA } from './formas'
import { useAcao } from './useAcao'
import './moldura.css'

type Props = {
  /** Aba acesa na barra. */
  area: Area
  titulo: string
  /** Contagens curtas ao lado do título, como "3 em jogo". */
  resumo?: readonly string[]
  /** Falha de uma ação. Aparece ao lado do título, sem empurrar a tela. */
  aviso?: PropsAviso | null
  /** Botões do canto direito do título. */
  acoes?: ReactNode
  children: ReactNode
}

/**
 * Moldura das telas da conta: barra, título e a área útil sobre a mesa.
 * No computador ela tem a altura da janela, e o conteúdo recebe o que sobra: quem passar disso rola por dentro.
 */
export function MolduraDaConta({ area, titulo, resumo = [], aviso, acoes, children }: Props) {
  // Falhar ao sair não é assunto da tela: a própria moldura avisa.
  const saida = useAcao()
  const mostra = saida.erro ? { texto: saida.erro, aoFechar: saida.limpar } : aviso
  return <div className="conta">
    <Barra area={area} saida={saida} />
    <main className="conta-mesa">
      <Moldura desenho={MESA} />
      <Trava className="conta-trava" />
      <header className="conta-topo">
        <h1>{titulo}</h1>
        {resumo.map(texto => <Plaqueta key={texto} className="conta-resumo">{texto}</Plaqueta>)}
        {mostra && <Aviso {...mostra} />}
        {acoes && <div className="conta-acoes">{acoes}</div>}
      </header>
      <div className="conta-area">{children}</div>
    </main>
  </div>
}
