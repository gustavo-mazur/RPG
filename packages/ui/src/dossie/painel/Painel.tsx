import { useId, type ReactNode } from 'react'
import { entrePontas, recortar } from '../moldura/contorno'
import { CONTORNO, FIO } from '../moldura/medidas'
import { chassi, folha } from '../moldura/materiais'
import { desenhar, Moldura } from '../moldura/Moldura'
import { Furo, Parafuso, Trava, Trilho } from '../pecas/Metal'

const corpo = recortar({ corte: 17, base: entrePontas(62, 5) })
const CORPO = desenhar(corpo, [...chassi(3), ...folha({ margem: [0, 0, 6, 0], fio: 5 })])
const aba = recortar({ corte: [9, 3], base: entrePontas(20, -5) })
const ABA = desenhar(aba, [
  ...chassi(0), ...folha({ margem: [0, 0, 2, 0] }),
  { cor: `linear-gradient(transparent calc(100% - ${FIO}px), var(--dv-tinta) 0)`, contorno: recortar({ corte: 0 }), margem: [0, 28, 5 + CONTORNO, 28] },
])

/** Folha presa em um trilho, com aba de título. `acoes` fica no alto, à direita. */
export function Painel({ titulo, nivel = 2, acoes, children, className = '' }: {
  titulo: string
  /** Nível do título na página. */
  nivel?: 2 | 3 | 4
  acoes?: ReactNode
  children: ReactNode
  className?: string
}) {
  const id = useId()
  const Titulo = `h${nivel}` as const
  return <section aria-labelledby={id} className={`dv-painel ${className}`}>
    <Moldura desenho={CORPO} />
    <Trilho className="dv-painel-trilho" />
    <Trava className="dv-painel-trava" />
    <Furo tamanho={11} className="dv-painel-furo" />
    <header className="dv-painel-topo">
      <Titulo id={id} className="dv-aba"><Moldura desenho={ABA} /><Parafuso tipo="cruz" /><span>{titulo}</span><Parafuso tipo="cruz" /></Titulo>
      {acoes && <div className="dv-painel-acoes">{acoes}</div>}
    </header>
    <div className="dv-painel-miolo">{children}</div>
  </section>
}
