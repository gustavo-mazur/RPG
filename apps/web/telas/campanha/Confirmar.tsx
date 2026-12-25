'use client'
import { useState, type ReactNode } from 'react'
import { Botao, BotaoPlaca, Janela } from '@rpg/ui/src/dossie'

type Props = {
  /** Texto do botão. */
  acao: string
  /** Nome completo da ação, quando o texto do botão não basta. */
  rotulo?: string
  pergunta: string
  /** Texto do botão que confirma. */
  confirma: string
  ocupado: boolean
  aoConfirmar: () => void
  children: ReactNode
}

/** Botão que pergunta antes de agir. */
export function Confirmar({ acao, rotulo, pergunta, confirma, ocupado, aoConfirmar, children }: Props) {
  const [aberta, abrir] = useState(false)
  return <>
    <Botao tipo="pequeno" aria-label={rotulo} disabled={ocupado} onClick={() => abrir(true)}>{acao}</Botao>
    <Janela aberta={aberta} titulo={pergunta} largura="pequena" aoFechar={() => abrir(false)} acoes={<>
      <BotaoPlaca tom="vermelho" onClick={() => { abrir(false); aoConfirmar() }}>{confirma}</BotaoPlaca>
      <BotaoPlaca onClick={() => abrir(false)}>Cancelar</BotaoPlaca>
    </>}>{children}</Janela>
  </>
}
