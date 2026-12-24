import { Children, useId, type CSSProperties, type ReactNode } from 'react'
import { MarcaAspecto, NOME_ASPECTO, type Aspecto } from '../combate/icones'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Divisoria } from '../pecas/Papel'
import { ARMARIO, PLACA } from './formas'

/** Estante das pastas de um aspecto. Enche a altura que receber e a lista rola por dentro. */
export function EstanteDeHabilidades({ aspecto, valor, children, titulo = 3, semPlaca = false, vazio = 'Nenhuma habilidade neste aspecto.' }: {
  aspecto: Aspecto
  /** Pontos do personagem no aspecto. */
  valor: number
  /** Uma `PastaDeHabilidade` por habilidade. */
  children?: ReactNode
  /** Nível do título na página. */
  titulo?: 2 | 3 | 4
  /** Só os encaixes, para mostrar pastas soltas. */
  semPlaca?: boolean
  vazio?: string
}) {
  const id = useId()
  const Titulo = `h${titulo}` as const
  const nome = `${NOME_ASPECTO[aspecto]} ${valor}`
  return <section className="dv-estante" aria-labelledby={semPlaca ? undefined : id} aria-label={semPlaca ? nome : undefined}>
    {!semPlaca && <header className="dv-estante-placa">
      <Moldura desenho={PLACA} />
      <ParafusoForte tipo="fenda" giro={-45} tamanho={15} />
      <span className="dv-estante-marca"><MarcaAspecto aspecto={aspecto} tamanho={60} /></span>
      <Divisoria />
      <Titulo id={id} style={{ '--dv-letras': nome.length } as CSSProperties}>{nome}</Titulo>
      <ParafusoForte tipo="fenda" giro={-45} tamanho={15} />
    </header>}
    <div className="dv-estante-armario">
      <Moldura desenho={ARMARIO} />
      {Children.count(children)
        ? <ul className="dv-rola" aria-label={`Habilidades de ${NOME_ASPECTO[aspecto]}`}>{children}</ul>
        : <p className="dv-estante-vazio">{vazio}</p>}
    </div>
  </section>
}
