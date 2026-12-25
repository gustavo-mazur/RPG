import type { Sheet } from '@rpg/schemas'
import { Botao, CampoDeTexto } from '@rpg/ui/src/dossie'
import { ALVOS_DE_AJUSTE } from '../../traducao/mochila'
import { CampoNumero } from './CampoNumero'
import type { Valores } from './edicao'
import { Escolher } from './Escolher'

type V = Valores['ajustes']
type Ajuste = Sheet['adjustments'][number]

export function EditarAjustes({ valores: { adjustments, defenseModifier }, mudar }: { valores: V; mudar: (mudanca: Partial<V>) => void }) {
  const trocar = (i: number, m: Partial<Ajuste>) => mudar({ adjustments: adjustments.map((a, k) => k === i ? { ...a, ...m } : a) })
  return <>
    <p>Quando faltar uma regra, informe o valor e o motivo. Sem motivo, o ajuste não entra na conta.</p>
    {adjustments.map((a, i) => <fieldset className="mochila-ajuste" key={i}>
      <legend>Ajuste {i + 1}</legend>
      <Escolher rotulo="Aplicar em" opcoes={ALVOS_DE_AJUSTE} valor={a.target} aoMudar={target => trocar(i, { target })} />
      <CampoNumero rotulo="Modificador" min={-999} valor={a.value} aoMudar={value => trocar(i, { value })} />
      <CampoDeTexto compacto rotulo="Motivo" value={a.reason} onChange={e => trocar(i, { reason: e.target.value.slice(0, 1000) })} />
      <Botao tipo="pequeno" aria-label={'Remover ajuste ' + (i + 1)} onClick={() => mudar({ adjustments: adjustments.filter((_, k) => k !== i) })}>Remover</Botao>
    </fieldset>)}
    <Botao tipo="pequeno" onClick={() => mudar({ adjustments: [...adjustments, { target: 'defense', value: 0, reason: '' }] })}>Novo ajuste</Botao>
    <CampoNumero rotulo="Modificador de Defesa" min={-999} max={999} valor={defenseModifier} aoMudar={valor => mudar({ defenseModifier: valor })} />
    <p>Não repita aqui a armadura e o escudo: eles já entram na Defesa.</p>
  </>
}
