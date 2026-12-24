import { Children, useId, type ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ESTOJO, PLACA } from './formas'

/** Quadro escuro com alça, título e a grade de cartuchos, todos do mesmo tamanho. */
export function EstojoDeCartuchos({ titulo, compacto = false, children, className = '' }: {
  titulo: string
  /** Colunas na largura do cartucho compacto. */
  compacto?: boolean
  children?: ReactNode
  className?: string
}) {
  const id = useId()
  const itens = Children.toArray(children)
  return <section className={`dv-cartuchos-estojo ${className}`} aria-labelledby={id} data-compacto={compacto || undefined}>
    <Moldura desenho={ESTOJO} />
    <i className="dv-cartuchos-alca" aria-hidden />
    {([['a', 35], ['b', -20], ['c', 45], ['d', 10]] as const).map(([c, giro]) =>
      <ParafusoForte key={c} tamanho={21} giro={giro} className={`dv-cartuchos-canto dv-cartuchos-canto-${c}`} />)}
    <header className="dv-cartuchos-placa">
      <Moldura desenho={PLACA} />
      <ParafusoForte tipo="liso" tamanho={15} />
      <h3 id={id}>{titulo}</h3>
      <ParafusoForte tipo="liso" tamanho={15} />
    </header>
    {itens.length > 0 && <ul className="dv-cartuchos-grade">{itens.map((item, i) => <li key={(item as { key?: string }).key ?? i}>{item}</li>)}</ul>}
  </section>
}
