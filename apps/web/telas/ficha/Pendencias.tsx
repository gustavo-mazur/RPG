'use client'
import { Botao, Janela } from '@rpg/ui/src/dossie'
import type { Aba } from '../../app/_rotas/enderecos'
import type { pendenciasPorAba } from '../../traducao/pendencias'
import { NOMES } from './abas'

type Props = { grupos: ReturnType<typeof pendenciasPorAba>; aberta: boolean; aoFechar: () => void; aoIr: (aba: Aba) => void }

/** O que falta na ficha, com a aba onde se resolve. */
export function Pendencias({ grupos, aberta, aoFechar, aoIr }: Props) {
  return <Janela aberta={aberta} titulo="Pendências" aoFechar={aoFechar}>
    {grupos.map(({ aba, textos }) => <section key={aba} className="ficha-pendencias">
      <ul>{textos.map(texto => <li key={texto}>{texto}</li>)}</ul>
      <Botao tipo="pequeno" onClick={() => aoIr(aba)}>Ir para {NOMES[aba]}</Botao>
    </section>)}
    {!grupos.length && <p>Nada pendente.</p>}
  </Janela>
}
