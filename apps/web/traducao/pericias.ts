import { skills } from '@rpg/catalog'
import { fitSkills, grade, rollPlan, rollStart, sectionErrors, skillFits } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { ATRIBUTOS, type Faces, type Grau, type NomeAtributo, type PropsPericia, type PropsPericiaEditavel } from '@rpg/ui/src/dossie'
import { ATRIBUTOS_DA_PECA } from './vocabulario'

export type PericiaDaFicha = Pick<PropsPericia, 'nome' | 'atributo' | 'grau' | 'dados' | 'ajuste'> & { id: string; doAtributo: NomeAtributo }
/** Todas as perícias, no atributo em que a rolagem delas começa. O d20 é igual em todas e não entra em `dados`. */
export const pericias = (s: Sheet): PericiaDaFicha[] => skills.map(({ id, name }) => {
  const doAtributo = ATRIBUTOS_DA_PECA.para(rollStart(id).attribute)
  const { dice, bonus } = rollPlan(s, id, doAtributo)
  const dados = ['Perícia', 'Atributo'].flatMap(de => dice.filter(d => d.source === de)).map(d => d.faces as Faces)
  return { id, nome: name, doAtributo, atributo: ATRIBUTOS[doAtributo].sigla, grau: grade(s, id) as Grau, dados, ajuste: bonus }
})
/** Para a versão compacta, que não escreve o atributo. Só os grupos com alguma perícia. */
export const porAtributo = <T extends { doAtributo: NomeAtributo }>(lista: readonly T[]) => ATRIBUTOS_DA_PECA.daPeca
  .map(atributo => ({ atributo, nome: ATRIBUTOS[atributo].nome, pericias: lista.filter(p => p.doAtributo === atributo) }))
  .filter(g => g.pericias.length)

export const vagasDePericia = (s: Sheet) => fitSkills(s).slots.map(v => ({ nome: v.label, usadas: v.used, total: v.max }))

/** Marca, desmarca ou muda o grau, e encaixa tudo de novo nas vagas. A ficha só guarda os graus 1 e 2. */
export function mudarGrau(s: Sheet, id: string, grau: Grau): Pick<Sheet, 'skills'> {
  if (!grau) return { skills: fitSkills({ ...s, skills: s.skills.filter(x => x.id !== id) }).skills }
  const novo = grau === 1 ? 1 : 2
  const mudadas = s.skills.some(x => x.id === id) ? s.skills.map(x => x.id === id ? { ...x, grade: novo as 1 | 2 } : x)
    : [...s.skills, { id, source: 'free' as const, grade: novo as 1 | 2 }]
  return { skills: fitSkills({ ...s, skills: mudadas }).skills }
}

export type PericiaParaEditar = Pick<PropsPericiaEditavel, 'nome' | 'atributo' | 'grau' | 'maximo' | 'motivo' | 'alerta'> & { id: string; doAtributo: NomeAtributo }
export function periciasParaEditar(s: Sheet): PericiaParaEditar[] {
  const sobram = fitSkills(s).leftover
  return pericias(s).map(({ id, nome, atributo, doAtributo, grau }) => {
    const cabe = grau > 0 || skillFits(s, id)
    const recusa = cabe && grau < 2 ? sectionErrors(s, { ...s, ...mudarGrau(s, id, 2) }, 'skills')[0] : undefined
    return {
      id, nome, atributo, doAtributo, grau, maximo: !cabe ? 0 : recusa ? 1 : 2, motivo: cabe ? recusa : 'Sem vaga',
      alerta: sobram.includes(id) ? 'Não cabe em nenhuma vaga' : undefined,
    }
  })
}
