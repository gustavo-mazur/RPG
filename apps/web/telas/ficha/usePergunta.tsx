'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { BotaoPlaca, Janela } from '@rpg/ui/src/dossie'

type Pergunta = {
  titulo: string
  texto: ReactNode
  /** O botão que confirma. */
  sim: string
  nao?: string
  /** A resposta perde algo: o botão fica vermelho. */
  perde?: boolean
}
export type Perguntar = (pergunta: Pergunta) => Promise<boolean>

/** Confirmação em popup. Esc, o fundo e o segundo botão respondem não, e o foco começa nele. */
export function usePergunta() {
  const [aberta, abrir] = useState<Pergunta | null>(null)
  const responder = useRef<(sim: boolean) => void>(null)
  const fechar = useCallback((sim: boolean) => { responder.current?.(sim); responder.current = null; abrir(null) }, [])
  useEffect(() => () => { responder.current?.(false) }, [])
  const perguntar = useCallback<Perguntar>(pergunta => new Promise(resolver => {
    responder.current?.(false)
    responder.current = resolver
    abrir(pergunta)
  }), [])
  const janela = <Janela aberta={!!aberta} titulo={aberta?.titulo ?? ''} aoFechar={() => fechar(false)} acoes={<>
    <BotaoPlaca tom={aberta?.perde ? 'vermelho' : 'escuro'} onClick={() => fechar(true)}>{aberta?.sim}</BotaoPlaca>
    <BotaoPlaca data-foco-inicial onClick={() => fechar(false)}>{aberta?.nao ?? 'Cancelar'}</BotaoPlaca>
  </>}>{aberta?.texto}</Janela>
  return { perguntar, janela }
}
