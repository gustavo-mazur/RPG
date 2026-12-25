'use client'
import type { Card } from '@rpg/schemas'
import { Botao, Janela } from '@rpg/ui/src/dossie'
import { COMPARTIMENTOS } from '@rpg/ui/src/dossie/baralho/logica'
import { excluirCarta, mudarCarta } from '../../traducao/cartas'
import type { Mudar } from './useMudar'

type Props = { cartas: readonly Card[]; mudar: Mudar; aberta: boolean; aoFechar: () => void }

/** Fichas antigas podem ter cartas sem naipe, que não têm lugar na caixa: aqui cada uma ganha o seu. */
export function CartasSemNaipe({ cartas, mudar, aberta, aoFechar }: Props) {
  return <Janela aberta={aberta} titulo="Cartas sem naipe" aoFechar={aoFechar}>
    <ul className="essencia-sem-naipe">{cartas.map(c => {
      const nome = c.name.trim() || 'Sem nome'
      return <li key={c.id}>
        <b>{nome}</b>
        <div role="group" aria-label={'Naipe de ' + nome}>
          {COMPARTIMENTOS.map(({ id, nome: naipe }) => <Botao key={id} tipo="pequeno" onClick={() => mudar(s => mudarCarta(s, c.id, { naipe: id }))}>{naipe}</Botao>)}
          <Botao tipo="pequeno" aria-label={'Excluir ' + nome} onClick={() => mudar(s => excluirCarta(s, c.id))}>Excluir</Botao>
        </div>
      </li>
    })}</ul>
  </Janela>
}
