'use client'

import { useEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { CaixaDeDados, type GrupoDeDados } from '../../caixa-dados/CaixaDeDados'
import { corDosIcones } from '../../caixa-dados/cores'
import { rotulos } from '../../caixa-dados/lugares'

export type PessoaNaCaixa = GrupoDeDados & {
  nome: string
  teste: string
  /** Nulo enquanto os dados caem. */
  total: number | null
}
type Props = Omit<ComponentProps<typeof CaixaDeDados>, 'grupos' | 'lance' | 'aoTerminar'> & { pessoas: PessoaNaCaixa[] }
/** A partir daqui não há lugar para o nome do teste. */
const MUITAS = 5

/** A mesma caixa de dados, com os de cada pessoa em um espaço só dela e a etiqueta na borda: quem, o teste e o total. */
export function CaixaDaCampanha({ pessoas, ...caixa }: Props) {
  const alvo = useRef<HTMLDivElement>(null)
  const [aspecto, medir] = useState(545 / 262)
  useEffect(() => {
    const no = alvo.current!, olhar = new ResizeObserver(() => { if (no.clientHeight) medir(no.clientWidth / no.clientHeight) })
    olhar.observe(no)
    return () => olhar.disconnect()
  }, [])
  const onde = useMemo(() => rotulos(aspecto, pessoas.length), [aspecto, pessoas.length])
  return <div ref={alvo} className="dv-caixa-campanha">
    <CaixaDeDados {...caixa} grupos={pessoas} />
    <ul className="dv-caixa-pessoas" data-muitas={pessoas.length >= MUITAS || undefined} aria-label="Dados da campanha">
      {pessoas.map((p, i) => <li key={p.id} style={{ '--cor': corDosIcones(p.conjunto, p.cor), '--x': onde[i].esquerda + '%', '--y': onde[i].topo + '%', '--l': onde[i].largura + '%' } as CSSProperties}>
        <span>{p.nome}</span><span>{p.teste}</span>{p.total !== null && <b>{p.total}</b>}
      </li>)}
    </ul>
    <p role="status" className="dv-oculto">{pessoas.filter(p => p.total !== null).map(p => `${p.nome}, ${p.teste}: ${p.total}.`).join(' ')}</p>
  </div>
}
