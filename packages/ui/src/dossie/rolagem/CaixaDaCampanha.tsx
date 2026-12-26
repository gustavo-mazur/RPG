'use client'

import { useEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { CaixaDeDados, type GrupoDeDados } from '../../caixa-dados/CaixaDeDados'
import { corDosIcones } from '../../caixa-dados/cores'
import { rotulos } from '../../caixa-dados/lugares'
import { Moldura } from '../moldura/Moldura'
import { AVISO, AVISO_BAIXO } from './formas'
import { Segredo } from './Segredo'

export type PessoaNaCaixa = GrupoDeDados & {
  nome: string
  teste: string
  /** Qual dos grupos jogados de uma vez, a partir de 1. */
  grupo?: number
  /** Nulo enquanto os dados caem. */
  total: number | null
  /** Só o mestre vê estes dados. */
  oculta?: boolean
}
type Props = Omit<ComponentProps<typeof CaixaDeDados>, 'grupos' | 'lance' | 'aoTerminar'> & {
  pessoas: PessoaNaCaixa[]
  /** Frase curta sobre a caixa, como "O mestre rolou em segredo...". */
  aviso?: string
}
/** A partir daqui não há lugar para o nome do teste. */
const MUITAS = 5
/** Abaixo desta largura, em pixels, a etiqueta só tem lugar para o essencial. O número do grupo e o cadeado pedem mais. */
const APERTO = 84, MARCA = 30
/** Num grupo, abaixo disto o teste e o número tomam o lugar do nome: a cor já diz de quem é. */
const SEM_NOME = 240
/** Altura do aviso embaixo da caixa, quando há dados nela. */
const FAIXA = 32

/** A mesma caixa de dados, com os de cada pessoa em um espaço só dela e a etiqueta na borda: quem, o teste e o total. */
export function CaixaDaCampanha({ pessoas, aviso, ...caixa }: Props) {
  const alvo = useRef<HTMLDivElement>(null)
  const [{ largura, altura }, medir] = useState({ largura: 545, altura: 262 })
  useEffect(() => {
    const no = alvo.current!, olhar = new ResizeObserver(() => { if (no.clientHeight) medir({ largura: no.clientWidth, altura: no.clientHeight }) })
    olhar.observe(no)
    return () => olhar.disconnect()
  }, [])
  const aspecto = largura / altura, onde = useMemo(() => rotulos(aspecto, pessoas.length), [aspecto, pessoas.length])
  const cabe = (i: number) => onde[i].largura / 100 * largura, muitas = pessoas.length >= MUITAS
  const embaixo = !!aviso && pessoas.length > 0
  return <div ref={alvo} className="dv-caixa-campanha">
    {/* A caixa encolhe por `scale`: mudar o tamanho dela faria os dados caírem de novo. */}
    <div className="dv-caixa-tudo" style={embaixo ? { scale: String(Math.max(.6, 1 - FAIXA / altura)) } : undefined}>
      <CaixaDeDados {...caixa} grupos={pessoas} />
      <ul className="dv-caixa-pessoas" data-muitas={muitas || undefined} aria-label="Dados da campanha">
        {pessoas.map((p, i) => <li key={p.id} data-sem-nome={p.grupo && !muitas && cabe(i) < SEM_NOME || undefined} data-apertada={cabe(i) < APERTO + (p.grupo ? MARCA : 0) + (p.oculta ? MARCA : 0) || undefined} style={{ '--cor': corDosIcones(p.conjunto, p.cor), '--x': onde[i].esquerda + '%', '--y': onde[i].topo + '%', '--l': onde[i].largura + 'cqw' } as CSSProperties}>
          <span>{p.nome}</span><span>{p.teste}</span>{p.grupo && <small> {p.grupo}</small>}{p.oculta && <i><Segredo titulo="em segredo" /></i>}{p.total !== null && <b>{p.total}</b>}
        </li>)}
      </ul>
    </div>
    {aviso && <Aviso key={String(embaixo)} embaixo={embaixo} letra={Math.min(44, Math.max(19, largura / 18))}>{aviso}</Aviso>}
    <p role="status" className="dv-oculto">{pessoas.filter(p => p.total !== null).map(p => `${p.nome}, ${p.teste}${p.grupo ? ' ' + p.grupo : ''}${p.oculta ? ', em segredo' : ''}: ${p.total}.`).join(' ')}</p>
    <p role="status" className="dv-oculto">{aviso}</p>
  </div>
}

/** Uma placa escura que se abre no meio da caixa. As reticências do fim entram uma a uma. */
function Aviso({ children, embaixo, letra }: { children: string; embaixo: boolean; letra: number }) {
  const frase = children.replace(/(\.{3}|…)$/, '')
  return <p className="dv-caixa-aviso" data-embaixo={embaixo || undefined} style={{ '--letra': letra + 'px' } as CSSProperties} aria-hidden>
    <Moldura desenho={embaixo ? AVISO_BAIXO : AVISO} />
    <span>{frase}{frase !== children && [0, 1, 2].map(i => <i key={i} style={{ '--i': i } as CSSProperties}>.</i>)}</span>
  </p>
}
