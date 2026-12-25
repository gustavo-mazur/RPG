'use client'

import { useEffect, useRef, useState } from 'react'
import { BotaoPlaca } from '../campos/BotaoPlaca'
import { Botao } from '../botoes/Botao'
import { Janela } from '../janela/Janela'
import { Moldura } from '../moldura/Moldura'
import { Grampo } from './Ferragens'
import { ETIQUETA } from './formas'
import { textoDasFichas } from './logica'

export type JogadorDaCampanha = { id: string; nome: string; /** Quantas fichas levou para esta campanha. */ fichas: number }
export type PropsListaDeJogadores = {
  jogadores: readonly JogadorDaCampanha[]
  /** Chamado depois da confirmação. Sem ação, a lista só mostra. */
  aoRemover?: (id: string) => void
  /** Há um pedido em andamento: os botões esperam. */
  ocupado?: boolean
}

/** Quem está na campanha, para o mestre: uma etiqueta por jogador, com as fichas que levou. */
export function ListaDeJogadores({ jogadores, aoRemover, ocupado = false }: PropsListaDeJogadores) {
  const lista = useRef<HTMLUListElement>(null)
  const [alvo, setAlvo] = useState<string | null>(null)
  const pessoa = jogadores.find(j => j.id === alvo)
  // O botão apertado some com a pessoa: o foco segue para a lista.
  const antes = useRef(jogadores.length)
  useEffect(() => {
    if (jogadores.length < antes.current && document.activeElement === document.body) lista.current?.focus({ preventScroll: true })
    antes.current = jogadores.length
  }, [jogadores.length])

  if (!jogadores.length) return <p className="dv-campanha-ninguem">Ninguém entrou ainda.</p>
  return <>
    <ul ref={lista} tabIndex={-1} className="dv-campanha-jogadores" aria-label="Jogadores">
      {jogadores.map(j => <li key={j.id}>
        <Moldura desenho={ETIQUETA} />
        <Grampo />
        <span className="dv-campanha-jogador"><strong title={j.nome}>{j.nome}</strong><span>{textoDasFichas(j.fichas)}</span></span>
        {aoRemover && <Botao tipo="pequeno" disabled={ocupado} aria-label={`Remover ${j.nome}`} onClick={() => setAlvo(j.id)}>Remover</Botao>}
      </li>)}
    </ul>
    {aoRemover && <Janela aberta={!!pessoa} titulo={`Remover ${pessoa?.nome ?? ''}?`} largura="pequena" aoFechar={() => setAlvo(null)}
      seQuemAbriuSumiu={() => lista.current?.focus({ preventScroll: true })} acoes={<>
      <BotaoPlaca tom="vermelho" onClick={() => { setAlvo(null); aoRemover(pessoa!.id) }}>Remover</BotaoPlaca>
      <BotaoPlaca onClick={() => setAlvo(null)}>Cancelar</BotaoPlaca>
    </>}>
      <p>{pessoa?.fichas ? 'As fichas dessa pessoa saem da campanha e continuam na conta dela.' : 'Essa pessoa sai da campanha.'} O convite é trocado, e o código antigo deixa de valer.</p>
    </Janela>}
  </>
}
