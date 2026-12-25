import type { Sheet } from '@rpg/schemas'
import { Botao } from '@rpg/ui/src/dossie'
import { carga } from '../../traducao/mochila'
import type { EmEdicao } from './useEdicao'

/** A capacidade e os ajustes da mesa, com o valor de agora no próprio botão. */
export function AjustesDoAlto({ ficha, edicao, tipo }: { ficha: Sheet; edicao: EmEdicao; tipo?: 'pequeno' }) {
  const { limite } = carga(ficha)
  return <>
    <Botao tipo={tipo} onClick={edicao.editarCapacidade}>{`Capacidade: ${limite === null ? 'pendente' : limite.toLocaleString('pt-BR')}`}</Botao>
    <Botao tipo={tipo} onClick={edicao.editarAjustes}>{`Ajustes da mesa (${ficha.adjustments.length + (ficha.defenseModifier ? 1 : 0)})`}</Botao>
  </>
}
