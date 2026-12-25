import type { Sheet } from '@rpg/schemas'
import { Botao, Painel, PericiaEditavel } from '@rpg/ui/src/dossie'
import { mudarGrau, periciasParaEditar } from '../../traducao/pericias'
import { emGrau2, vagasDaEdicao } from '../../traducao/personagem'
import type { Mudar } from './useEdicao'

/** Quanto de cada vaga já foi usado. O que falta fica em alerta. */
export function Vagas({ ficha }: { ficha: Sheet }) {
  const contas = [...vagasDaEdicao(ficha), { id: 'grau', nome: 'Grau 2', usadas: emGrau2(ficha), total: 2 }]
  return <ul className="personagem-vagas" aria-label="Vagas de perícia">{contas.map(({ id, nome, usadas, total }) =>
    <li key={id} data-falta={usadas < total || undefined}>{nome} <b>{usadas} de {total}</b></li>)}</ul>
}

/** As perícias treinadas, com o grau, e uma vaga tracejada para cada uma que falta. */
export function PericiasEmEdicao({ ficha, mudar, aoEscolher }: { ficha: Sheet; mudar: Mudar; aoEscolher: () => void }) {
  const treinadas = periciasParaEditar(ficha).filter(p => p.grau > 0)
  const vazias = vagasDaEdicao(ficha).flatMap(({ id, nome, usadas, total }) => Array.from({ length: Math.max(0, total - usadas) }, (_, i) => ({ chave: id + i, nome })))
  return <Painel titulo="Perícias" className="personagem-escolhidas" acoes={<><Vagas ficha={ficha} /><Botao tipo="pequeno" onClick={aoEscolher}>Escolher perícias</Botao></>}>
    <ul className="personagem-treinadas" aria-label="Perícias treinadas">
      {treinadas.map(({ id, doAtributo, ...p }) => <li key={id}><PericiaEditavel {...p} compacta aoMudarGrau={grau => mudar(s => mudarGrau(s, id, grau))} /></li>)}
      {vazias.map(({ chave, nome }) => <li key={chave}><button type="button" className="dv-nativo personagem-vaga" onClick={aoEscolher}>+ Vaga: {nome}</button></li>)}
    </ul>
  </Painel>
}
