import type { Ref } from 'react'
import { Moldura } from '../moldura/Moldura'
import { Furo } from '../pecas/Metal'
import { PLACA, VAGA } from './formas'

export type ResultadoDaRolagem = {
  /** Nulo enquanto a escolha dos dados não fecha. */
  total: number | null
  /** Como "Acertou". */
  veredito?: string
  /** Como "12 + 5". */
  conta: string
  /** O que vem depois, como o dano. */
  nota?: string
  /** A frase inteira, para o leitor de tela. */
  fala: string
}

/** O lugar do resultado, entre a bandeja e as fichas. Ele existe desde o começo, e por isso nada se mexe. */
export function PlacaDoResultado({ resultado, rolando, espera, aoPular, ref }: {
  resultado: ResultadoDaRolagem | null
  rolando: boolean
  espera: string
  aoPular: () => void
  ref?: Ref<HTMLDivElement>
}) {
  return <div ref={ref} tabIndex={-1} className="dv-rolagem-placa" data-cheia={!!resultado || undefined}>
    <Moldura desenho={resultado ? PLACA : VAGA} />
    {resultado ? <>
      <Furo tamanho={11} />
      <strong>{resultado.total ?? '?'}</strong>
      <span className="dv-rolagem-veredito" data-so={!resultado.veredito || undefined}>
        {resultado.veredito && <b>{resultado.veredito}</b>}<span>{resultado.conta}</span>
      </span>
      {resultado.nota && <p>{resultado.nota}</p>}
      <Furo tamanho={11} />
    </> : <>
      <p className="dv-rolagem-espera">{rolando ? 'Rolando…' : espera}</p>
      {rolando && <button type="button" className="dv-nativo dv-rolagem-pular" onClick={aoPular}>Pular</button>}
    </>}
  </div>
}
