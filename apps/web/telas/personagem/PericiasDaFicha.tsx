import type { Sheet } from '@rpg/schemas'
import { Atributo, Pericia, Pericias, type NomeAtributo } from '@rpg/ui/src/dossie'
import { atributosDaFicha } from '../../traducao/atributos'
import { pericias, porAtributo } from '../../traducao/pericias'
import { contas } from '../../traducao/personagem'

const COMBATE = ['defense', 'dodge', 'block', 'movement']
/** Os grupos curtos dividem uma coluna, para as cinco terem altura parecida. */
const COLUNAS: NomeAtributo[][] = [['forca', 'vigor'], ['destreza'], ['cognicao'], ['brio'], ['ser']]
type Props = { ficha: Sheet; aoVerPericia: (id: string) => void; aoVerAtributo: (atributo: NomeAtributo) => void }

/** Cada atributo é a cabeça da coluna das perícias que começam nele. */
export function PericiasDaFicha({ ficha, aoVerPericia, aoVerAtributo }: Props) {
  const atributos = atributosDaFicha(ficha), grupos = porAtributo(pericias(ficha))
  return <section className="personagem-pericias" aria-label="Atributos e perícias">
    {COLUNAS.map(coluna => <div key={coluna[0]}>{grupos.filter(g => coluna.includes(g.atributo)).map(({ atributo, nome, pericias }) => <div key={atributo}>
      <Atributo {...atributos.find(a => a.atributo === atributo)!} aoEscolher={() => aoVerAtributo(atributo)} />
      <Pericias rotulo={`Perícias de ${nome}`} compactas>{pericias.map(({ id, doAtributo, ...p }) =>
        <li key={id}><Pericia {...p} compacta aoEscolher={() => aoVerPericia(id)} /></li>)}</Pericias>
    </div>)}
      {coluna.includes('ser') && <dl className="personagem-numeros">
        {contas(ficha).filter(c => COMBATE.includes(c.id)).map(c => <div key={c.id}><dt>{c.nome}</dt><dd>{c.total}</dd></div>)}
      </dl>}
    </div>)}
  </section>
}
