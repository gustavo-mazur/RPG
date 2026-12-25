'use client'
import { Botao, Janela } from '@rpg/ui/src/dossie'

/** `lugar` é a aba da ficha, ou a etapa da criação. */
type Props<T> = { grupos: readonly { lugar: T; nome: string; textos: readonly string[] }[]; aberta: boolean; aoFechar: () => void; aoIr: (lugar: T) => void }

/** O que falta na ficha, com o lugar onde se resolve. */
export function Pendencias<T extends string | number>({ grupos, aberta, aoFechar, aoIr }: Props<T>) {
  return <Janela aberta={aberta} titulo="Pendências" aoFechar={aoFechar}>
    {grupos.map(({ lugar, nome, textos }) => <section key={lugar} className="ficha-pendencias">
      <ul>{textos.map(texto => <li key={texto}>{texto}</li>)}</ul>
      <Botao tipo="pequeno" onClick={() => aoIr(lugar)}>Ir para {nome}</Botao>
    </section>)}
    {!grupos.length && <p>Nada pendente.</p>}
  </Janela>
}
