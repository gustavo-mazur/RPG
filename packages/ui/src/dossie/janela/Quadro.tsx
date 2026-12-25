import type { ReactNode } from 'react'
import { PLACA, PRESA, QUADRO, TRILHO } from '../campos/formas'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'

/** Os dois trilhos por onde a janela corre. Vão ao lado do quadro, direto no `dialog`. */
export const Guias = () => <><i className="dv-janela-guia" data-lado="e" aria-hidden /><i className="dv-janela-guia" data-lado="d" aria-hidden /></>

/** Aro de metal com presas, a placa do título, o conteúdo e a fila de botões. */
export function Quadro({ titulo, idTitulo, escolheu, acoes, children }: {
  titulo: string
  idTitulo: string
  /** A saída espera a opção escolhida afundar. */
  escolheu?: boolean
  acoes: ReactNode
  children: ReactNode
}) {
  return <div className="dv-janela-quadro" data-escolheu={escolheu || undefined}>
    <Moldura desenho={QUADRO} />
    <Moldura desenho={TRILHO} className="dv-janela-trilho" />
    {(['e', 'd'] as const).flatMap(l => [1, 2].map(n => <span key={l + n} className="dv-janela-presa" data-lado={l} data-n={n} aria-hidden>
      <Moldura desenho={PRESA} /><ParafusoForte tipo="fenda" tamanho={18} giro={n === 1 ? -30 : 25} />
    </span>))}
    <div className="dv-janela-titulo">
      <Moldura desenho={PLACA} />
      <ParafusoForte tipo="liso" tamanho={15} /><h2 id={idTitulo} tabIndex={-1}>{titulo}</h2><ParafusoForte tipo="liso" tamanho={15} />
    </div>
    {children}
    <div className="dv-janela-acoes">{acoes}</div>
  </div>
}
