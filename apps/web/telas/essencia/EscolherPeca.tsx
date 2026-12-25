'use client'
import type { Sheet } from '@rpg/schemas'
import { IconeEssencia, JanelaDeEscolha, type ItemDaRoleta } from '@rpg/ui/src/dossie'
import { alternarEfeito, alternarForma, efeitosQueFaltam, formasQueFaltam, type TipoDePeca } from '../../traducao/essencia'
import type { Mudar } from './useMudar'

type Props = { ficha: Sheet; mudar: Mudar; tipo: TipoDePeca | null; aoFechar: () => void }

/** As formas ou os efeitos que ainda não são conhecidos. */
export function EscolherPeca({ ficha, mudar, tipo, aoFechar }: Props) {
  const janela = (qual: TipoDePeca, titulo: string, busca: string, itens: readonly (ItemDaRoleta & { frase: string })[]) =>
    <JanelaDeEscolha aberta={tipo === qual} titulo={titulo} rotuloBusca={busca} aoFechar={aoFechar}
      opcoes={itens.map(({ id, nome, frase, icone }) => ({ id, nome, frase, icone: <IconeEssencia nome={icone} /> }))}
      aoEscolher={id => { mudar(s => (qual === 'forma' ? alternarForma : alternarEfeito)(s, id)) }} />
  return <>
    {janela('forma', 'Nova forma', 'Buscar forma', formasQueFaltam(ficha))}
    {janela('efeito', 'Novo efeito', 'Buscar efeito', efeitosQueFaltam(ficha))}
  </>
}
