import { attributes } from '@rpg/catalog'
import { aspectCeiling, aspectLimit, attributeDie, attributeLimit, calculate, formulas, setAspect, setAttribute } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Aspecto, Faces, NomeAtributo, PropsAtributo, PropsDistribuirAtributos, PropsRodaDeAspectos, ValoresDosAspectos } from '@rpg/ui/src/dossie'
import { ASPECTOS_DA_PECA, ATRIBUTOS_DA_PECA } from './vocabulario'

/** O dado do atributo, ou nulo quando ele não soma nenhum. */
export const dadoDoAtributo = (valor: number) => (attributeDie(valor) || null) as Faces | null

/** Os seis atributos, na ordem do livro, com o Ser já calculado. */
export function atributosDaFicha(s: Sheet): Pick<PropsAtributo, 'atributo' | 'valor' | 'dado'>[] {
  const valores = calculate(s).attributes
  return attributes.map(({ id }) => ({ atributo: ATRIBUTOS_DA_PECA.para(id), valor: valores[id], dado: dadoDoAtributo(valores[id]) }))
}

export function distribuicao(s: Sheet): Omit<PropsDistribuirAtributos, 'aoMudar' | 'aoEscolherSobrecarga'> {
  const todos = atributosDaFicha(s)
  const { valor, dado } = todos.find(a => a.atributo === 'ser')!
  return {
    atributos: todos.filter(a => a.atributo !== 'ser'), ser: { valor, dado, nota: formulas(s).find(f => f.id === 'ser')!.text },
    livres: calculate(s).attributesLeft, minimo: 1, maximo: attributeLimit,
    sobrecarga: s.overloadAttribute ? ATRIBUTOS_DA_PECA.para(s.overloadAttribute) : null,
  }
}
export const mudarAtributo = (s: Sheet, atributo: NomeAtributo, valor: number): Partial<Sheet> => setAttribute(s, ATRIBUTOS_DA_PECA.de(atributo), valor)
export const escolherSobrecarga = (atributo: NomeAtributo): Partial<Sheet> => ({ overloadAttribute: ATRIBUTOS_DA_PECA.de(atributo) })

export const valoresDosAspectos = (s: Sheet) =>
  Object.fromEntries(ASPECTOS_DA_PECA.daFicha.map(id => [ASPECTOS_DA_PECA.para(id), s.aspects[id]])) as ValoresDosAspectos

/** A roda, com o motivo de o aspecto escolhido não subir. */
export function rodaDeAspectos(s: Sheet, escolhido: Aspecto | null = null):
Pick<PropsRodaDeAspectos, 'valores' | 'limite' | 'escolhido' | 'podeAumentar' | 'motivo'> {
  const { aspectsLeft } = calculate(s)
  const sobe = escolhido ? s.aspects[escolhido] < aspectCeiling(s, escolhido) : aspectsLeft > 0
  return {
    valores: valoresDosAspectos(s), limite: aspectLimit, escolhido, podeAumentar: sobe,
    motivo: sobe ? undefined : aspectsLeft <= 0 ? 'Não há pontos para distribuir.' : 'No máximo.',
  }
}
export const mudarAspecto = (s: Sheet, aspecto: Aspecto, valor: number): Partial<Sheet> => setAspect(s, ASPECTOS_DA_PECA.de(aspecto), valor)
