import { attackDamage, damageText, damageTotal, manifestationDamage, type Attack, type DamageRoll, type Power } from '@rpg/rules'
import type { Manifestation } from '@rpg/schemas'
import { nomeDaHabilidade } from './pedido'
import { separado } from './texto'

/** Um dano que dá para rolar: os dados, o bônus e o que fica escrito ao lado. */
export type Dano = {
  rolagem: DamageRoll
  /** Do que é, como "Machadinha". */
  de: string
  /** Como está na ficha, com o bônus: "1d6 +2". */
  texto: string
  /** "Cortante". */
  tipo?: string
  /** O crítico escrito na arma. O livro não traz a conta (docs/ficha-digital/calculos.md, "Ataques"). */
  critico?: string
}
/** O que a sessão da ficha guarda entre confirmar o ataque e terminar o dano. */
export type DanoNaMesa = { dano: Dano; valores: number[]; digitando: (number | null)[] | null; fisicos: boolean; vez: number }
export const chaveDoDano = (chave: string) => 'dano:' + chave
export const danoNaMesa = (dano: Dano, antes?: DanoNaMesa): DanoNaMesa => ({ dano, valores: [], digitando: null, fisicos: false, vez: antes?.vez ?? 0 })

const comTexto = (rolagem: DamageRoll | null, resto: Omit<Dano, 'rolagem'>): Dano | null => rolagem && { rolagem, ...resto }
/** Nulo quando o texto da arma não é uma conta de dados: aí ele só aparece escrito. */
export const danoDoAtaque = (arma: Attack, poder: Power) => comTexto(attackDamage(arma, poder), {
  de: arma.name.trim() || 'Arma sem nome', texto: damageText(arma), tipo: arma.damageType?.trim() || undefined, critico: arma.critical?.trim() || undefined,
})
export const danoDaManifestacao = (t: Manifestation) => comTexto(manifestationDamage(t), { de: t.name.trim() || 'Sem nome', texto: t.damage.trim() })

export const facesDoDano = ({ rolagem }: Dano) => rolagem.dice.map(d => d.faces)
export const origemDoDado = ({ rolagem }: Dano, i: number) => rolagem.dice[i].source === 'power' ? nomeDaHabilidade('golpe-poderoso') : 'Dano'
export const totalDoDano = ({ rolagem }: Dano, valores: readonly number[]) => damageTotal(rolagem, valores)
/** Como "2d6 + 2", na ordem em que os dados aparecem. */
export function formulaDoDano({ rolagem: { dice, bonus } }: Dano) {
  const quantos = new Map<number, number>()
  for (const { faces } of dice) quantos.set(faces, (quantos.get(faces) ?? 0) + 1)
  return [...quantos].map(([faces, n]) => n + 'd' + faces).join(' + ') + (bonus ? separado(bonus) : '')
}
/** Como "4 + 6 + 2". */
export const contaDoDano = ({ rolagem }: Dano, valores: readonly number[]) => valores.join(' + ') + (rolagem.bonus ? separado(rolagem.bonus) : '')
