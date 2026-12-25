import { abilities } from '@rpg/catalog'
import { abilityOptions, paidInRoll, sectionErrors, type PaidInRoll } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Aspecto, PropsHabilidade, PropsPastaDeHabilidade } from '@rpg/ui/src/dossie'
import { faltaPe } from './texto'
import { ASPECTOS_DA_PECA, USOS } from './vocabulario'

const doLivro = (id: string) => abilities.find(a => a.id === id)!

export type HabilidadeDaFicha = Pick<PropsHabilidade, 'nome' | 'aspecto' | 'custo' | 'impedimento'> & {
  /** Estável enquanto a lista não muda: uma habilidade pode repetir. */
  chave: string
  id: string
  texto: string
  /** Falso nas sempre ativas, que ficam sem botão. */
  usavel: boolean
  /** Paga na rolagem: "Usar" só abre o teste. */
  naRolagem: PaidInRoll | null
  /** A carta ou a manifestação ligada a ela. */
  vinculo?: string
}
/** As habilidades aprendidas. A ficha não guarda o que já foi usado no turno: `usada` fica com a tela. */
export const habilidades = (s: Sheet): HabilidadeDaFicha[] => s.abilities.map(({ id, target }, i) => {
  const { name, aspect, description, usage } = doLivro(id)
  const opcoes = abilityOptions(s, id)
  const precos = [...new Set(opcoes.map(o => [o.pe && o.pe + ' PE', o.overload && '+' + o.overload + ' Sobrecarga'].filter(Boolean).join(' e ')))]
  const custos = precos.some(Boolean) ? precos.map(p => p || 'sem PE').join(' ou ') : ''
  const naRolagem = paidInRoll(id)
  const menor = opcoes.length ? Math.min(...opcoes.map(o => o.pe)) : 0
  const ligada = target ? [...s.cards, ...s.manifestations].find(x => x.id === target) : undefined
  return {
    chave: i + ':' + id, id, nome: name, aspecto: ASPECTOS_DA_PECA.para(aspect), texto: description,
    custo: [USOS[usage], custos].filter(Boolean).join(', '),
    usavel: usage !== 'Contínua', naRolagem, impedimento: menor > s.pe ? faltaPe(menor - s.pe) : undefined,
    vinculo: ligada && (ligada.name.trim() || 'Sem nome'),
  }
})

export type PastaDaEstante = Pick<PropsPastaDeHabilidade, 'nome' | 'nivel' | 'texto' | 'estado' | 'falta' | 'faltam'> & {
  id: string
  vezes: number
  /** Por que não dá para aprender agora, quando não é o aspecto. Sem ele, há botão. */
  recusa?: string
}
/** Todas as habilidades de um aspecto, para a estante. */
export const estante = (s: Sheet, aspecto: Aspecto): { aspecto: Aspecto; valor: number; pastas: PastaDaEstante[] } => {
  const id = ASPECTOS_DA_PECA.de(aspecto), valor = s.aspects[id]
  return {
    aspecto, valor,
    pastas: abilities.filter(a => a.aspect === id).map(a => {
      const vezes = s.abilities.filter(x => x.id === a.id).length, faltam = Math.max(0, a.level - valor)
      return {
        id: a.id, nome: a.name, nivel: a.level, texto: a.description, vezes,
        estado: vezes ? 'aprendida' : faltam ? 'bloqueada' : 'disponivel',
        faltam: faltam || undefined, falta: faltam ? (faltam === 1 ? 'Falta 1 ponto' : 'Faltam ' + faltam + ' pontos') + ' no aspecto' : undefined,
        recusa: sectionErrors(s, { ...s, ...aprender(s, a.id) }, 'abilities')[0],
      }
    }),
  }
}
/** Em ordem de nível, e na do livro dentro de cada um. */
export const porNivel = (pastas: readonly PastaDaEstante[]) => [...pastas].sort((a, b) => a.nivel - b.nivel)
export const aprender = (s: Sheet, id: string): Pick<Sheet, 'abilities'> => ({ abilities: [...s.abilities, { id }] })
/** Tira a última aquisição: as anteriores podem já ter uma carta ligada. */
export function esquecer(s: Sheet, id: string): Pick<Sheet, 'abilities'> {
  const ultima = s.abilities.findLastIndex(a => a.id === id)
  return { abilities: s.abilities.filter((_, i) => i !== ultima) }
}
/** Liga a habilidade a uma carta ou manifestação. `chave` é a de `habilidades`. */
export const vincular = (s: Sheet, chave: string, alvo: string): Pick<Sheet, 'abilities'> =>
  ({ abilities: s.abilities.map((a, i) => i + ':' + a.id === chave ? { ...a, target: alvo } : a) })
