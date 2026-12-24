'use client'

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Carta, type PropsCarta } from './Carta'
import { leque, vizinha } from './leque'

export type CartaDaMao = Omit<PropsCarta, 'motivo'> & { id: string }

/** Linhas que a seta para cima ou para baixo rola em um texto que não coube. */
const ROLAGEM = 30

/** Leque de cartas. É uma parada só do Tab: as setas percorrem as cartas, e Enter ou espaço escolhe. */
export function MaoDeCartas({ cartas, motivo, aoEscolher, rotulo = 'Cartas na mão' }: {
  cartas: readonly CartaDaMao[]
  /** Sinal da Essência, para o verso das usadas. */
  motivo: string
  aoEscolher: (id: string) => void
  rotulo?: string
}) {
  const lista = useRef<HTMLUListElement>(null)
  const [atual, setAtual] = useState<string | null>(null)
  const n = cartas.length
  // Se a carta da parada saiu da mão, a primeira que aceita foco assume.
  const parada = cartas.find(c => c.id === atual && c.conhecida !== false) ?? cartas.find(c => c.conhecida !== false)

  const teclar = (e: KeyboardEvent<HTMLUListElement>) => {
    const botoes = [...lista.current!.querySelectorAll<HTMLButtonElement>('.dv-carta:enabled')]
    const aqui = botoes.findIndex(b => b.contains(e.target as Node))
    if (aqui < 0) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const texto = botoes[aqui].querySelector('.dv-carta-texto')
      if (!texto || texto.scrollHeight <= texto.clientHeight) return
      e.preventDefault()
      texto.scrollBy({ top: e.key === 'ArrowDown' ? ROLAGEM : -ROLAGEM })
      return
    }
    const proxima = vizinha(e.key, aqui, botoes.length)
    if (proxima === null) return
    e.preventDefault()
    botoes[proxima].focus()
  }

  if (!n) return <div className="dv-mao"><p className="dv-mao-vazia">
    <svg className="dv-carta-vaga" viewBox="0 0 150 235" aria-hidden><path d="M14 1.5H136L148.5 14V221L136 233.5H14L1.5 221V14Z" /></svg>
    Nenhuma carta na mão
  </p></div>

  return <div className="dv-mao" data-muitas={n > 12 || undefined}>
    <ul ref={lista} aria-label={rotulo} onKeyDown={teclar} style={{ '--cartas': n, gridTemplateColumns: n > 1 ? `repeat(${n - 1}, minmax(40px, 1fr)) 150px` : '150px' } as CSSProperties}>
      {cartas.map(({ id, ...carta }, i) => {
        const { giro, desce } = leque(i, n)
        return <li key={id} style={{ '--g': `${giro}deg`, '--d': `${desce}px` } as CSSProperties}>
          <Carta {...carta} motivo={motivo} tabIndex={id === parada?.id ? 0 : -1} onFocus={() => setAtual(id)} onClick={() => { setAtual(id); aoEscolher(id) }} />
        </li>
      })}
    </ul>
  </div>
}
