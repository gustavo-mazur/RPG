import { Botao, CaixaDeMarcar, CampoDeTexto } from '@rpg/ui/src/dossie'
import { PROFICIENCIAS } from '../../traducao/mochila'
import type { Valores } from './edicao'

type V = Valores['proficiencias']

export function EditarProficiencias({ valores: { trained, proficiencies }, mudar }: { valores: V; mudar: (mudanca: Partial<V>) => void }) {
  return <>
    <p>Marque outra quando o mestre conceder (p. 35).</p>
    <div className="mochila-marcas">{PROFICIENCIAS.map(({ id, nome }) => <CaixaDeMarcar key={id} compacto rotulo={nome} checked={trained.includes(id)}
      onChange={e => mudar({ trained: e.target.checked ? [...trained, id] : trained.filter(x => x !== id) })} />)}</div>
    <h3>Outras</h3>
    {proficiencies.map((texto, i) => <div className="mochila-outra" key={i}>
      <CampoDeTexto compacto rotulo={'Proficiência ' + (i + 1)} value={texto} onChange={e => mudar({ proficiencies: proficiencies.map((p, k) => k === i ? e.target.value.slice(0, 240) : p) })} />
      <Botao tipo="pequeno" aria-label={'Retirar proficiência ' + (i + 1)} onClick={() => mudar({ proficiencies: proficiencies.filter((_, k) => k !== i) })}>Retirar</Botao>
    </div>)}
    <Botao tipo="pequeno" onClick={() => mudar({ proficiencies: [...proficiencies, ''] })}>Outra proficiência</Botao>
  </>
}
