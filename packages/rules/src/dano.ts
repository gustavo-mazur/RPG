import type { Manifestation } from '@rpg/schemas';
import type { Attack, Power } from './rolagem';

// Dano escrito na arma ou na manifestação. O livro não traz fórmula de crítico nem o dano desarmado
// (notas-de-leitura.md, p. 4, e calculos.md, "Ataques"): o que não se lê aqui fica com a mesa.

/** Os dados que existem no jogo. */
const DICE = [4, 6, 8, 10, 12, 20];
/** Um texto como "50d6" não vira uma jogada. */
const MOST_DICE = 10;

export type DamageDie = { faces: number; source: 'base' | 'power' };
export type DamageRoll = { dice: DamageDie[]; bonus: number };

/** Lê só parcelas de dados e números, como "1d6 + 2" ou "1d8+1d4". Qualquer outra coisa é nula, sem palpite. */
export function parseDamage(text: string | undefined): { dice: number[]; bonus: number } | null {
  const clean = (text ?? '').toLowerCase().replace(/[−–]/g, '-').replace(/\s*([+-])\s*/g, '$1').trim();
  if (!/^\d*d\d+([+-]\d+|\+\d*d\d+)*$/.test(clean)) return null;
  const dice: number[] = [];
  let bonus = 0;
  for (const [, sign, count, faces] of clean.matchAll(/([+-]?)(\d*)(?:d(\d+))?/g)) {
    if (!count && !faces) continue;
    if (!faces) { bonus += Number(sign + count); continue; }
    const n = count === '' ? 1 : Number(count);
    if (!DICE.includes(Number(faces)) || n < 1 || dice.length + n > MOST_DICE) return null;
    for (let i = 0; i < n; i++) dice.push(Number(faces));
  }
  return { dice, bonus };
}

/** Q66: Ataque Poderoso soma um dado do mesmo tipo (p. 28). Com dados diferentes na arma, o livro não diz qual. */
export function attackDamage(weapon: Pick<Attack, 'damage' | 'damageBonus'>, power: Power = 'none'): DamageRoll | null {
  const read = parseDamage(weapon.damage);
  if (!read) return null;
  const dice: DamageDie[] = read.dice.map(faces => ({ faces, source: 'base' }));
  if (power !== 'none') {
    if (new Set(read.dice).size !== 1 || dice.length >= MOST_DICE) return null;
    dice.push({ faces: read.dice[0], source: 'power' });
  }
  return { dice, bonus: read.bonus + weapon.damageBonus };
}

/** O dano da manifestação é o que está escrito nela: nenhum atributo entra na conta. */
export function manifestationDamage(tech: Pick<Manifestation, 'damage'>): DamageRoll | null {
  const read = parseDamage(tech.damage);
  return read && { dice: read.dice.map(faces => ({ faces, source: 'base' })), bonus: read.bonus };
}

export function damageTotal(roll: DamageRoll, values: readonly number[]) {
  if (values.length !== roll.dice.length || roll.dice.some((d, i) => !Number.isInteger(values[i]) || values[i] < 1 || values[i] > d.faces))
    throw new Error('Resultado fora das faces do dado.');
  return values.reduce((a, b) => a + b, roll.bonus);
}
