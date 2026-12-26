import type { Sheet } from '@rpg/schemas'
import { ataques } from '../../traducao/combate'
import { pericias } from '../../traducao/pericias'
import { semAcento } from '../../traducao/texto'
import type { PedidoDeRolagem } from '../rolagem/pedido'

/** Opções à vista de uma vez. As outras aparecem pela busca. */
export const LUGARES = 9

type Item = { id: string; nome: string; pedido: PedidoDeRolagem }
export type GrupoDoChamado = { id: 'pericias' | 'ataques' | 'manifestacoes' | 'livre'; nome: string; itens: readonly Item[]; /** Quantas, do começo, aparecem sem busca. */ comuns: number }

/** Tudo o que a ficha pode rolar quando o mestre deixa o teste livre. */
export function gruposDoChamado(s: Sheet): GrupoDoChamado[] {
  const todas = pericias(s).toSorted((a, b) => b.grau - a.grau), treinadas = todas.filter(p => p.grau).length
  const grupo = (id: GrupoDoChamado['id'], nome: string, itens: Item[], comuns = itens.length): GrupoDoChamado => ({ id, nome, itens, comuns })
  return [
    grupo('pericias', 'Perícias', todas.map(({ id, nome }) => ({ id, nome, pedido: { tipo: 'pericia', id } })), treinadas || undefined),
    grupo('ataques', 'Ataques', ataques(s).map(({ id, nome }) => ({ id, nome, pedido: { tipo: 'ataque', id } }))),
    grupo('manifestacoes', 'Manifestações', s.manifestations.map(({ id, name }) => ({ id, nome: name.trim() || 'Sem nome', pedido: { tipo: 'manifestacao', id } }))),
    grupo('livre', 'Dados livres', [{ id: 'livre', nome: 'Dados livres', pedido: { tipo: 'livre' } }]),
  ].filter(g => g.itens.length)
}
export function aVista({ itens, comuns }: GrupoDoChamado, busca: string) {
  const procura = semAcento(busca), achadas = procura ? itens.filter(i => semAcento(i.nome).includes(procura)) : itens
  const vistas = achadas.slice(0, procura ? LUGARES : Math.min(comuns, LUGARES))
  return { itens: vistas, sobram: achadas.length - vistas.length }
}
