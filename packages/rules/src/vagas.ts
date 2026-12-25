import { combatSkills, defenseSkills, skills } from '@rpg/catalog';
import type { Sheet } from '@rpg/schemas';
import { aspectChoices } from './calculate';

type Source = Sheet['skills'][number]['source'];
export type SkillSlot = { source: Source; label: string; max: number; pool: readonly string[] };

/** Vagas de perícia da criação (pp. 12–13 e Q13): 1 de Combate, 1 de Defesa, 5 dos aspectos e as livres da Cognição. */
export function skillSlots(s: Sheet): SkillSlot[] {
  return [
    { source: 'combat', label: 'Combate obrigatório', max: 1, pool: combatSkills },
    { source: 'defense', label: 'Defesa obrigatória', max: 1, pool: defenseSkills },
    { source: 'aspect', label: 'Vagas de aspecto', max: 5, pool: aspectChoices(s).eligibleSkills },
    { source: 'free', label: 'Escolhas livres', max: s.attributes.cognicao, pool: skills.map(x => x.id) },
  ];
}

/**
 * Encaixa as perícias da ficha nas vagas, mudando as já encaixadas quando isso abre lugar. Só o que não
 * cabe de jeito nenhum vai para `leftover`; essas mantêm a vaga antiga em `skills`, para nada ser apagado.
 */
export function fitSkills(s: Sheet) {
  const slots = skillSlots(s);
  const places = slots.flatMap(slot => Array.from({ length: slot.max }, () => ({ slot, skill: '' })));
  const place = (id: string, seen: Set<number>): boolean => places.some((p, i) => {
    if (seen.has(i) || !p.slot.pool.includes(id)) return false;
    seen.add(i);
    if (p.skill && !place(p.skill, seen)) return false;
    p.skill = id;
    return true;
  });
  const leftover = s.skills.map(x => x.id).filter(id => !place(id, new Set()));
  const source = (id: string) => places.find(p => p.skill === id)?.slot.source;
  return {
    skills: s.skills.map(x => ({ ...x, source: source(x.id) ?? x.source })),
    slots: slots.map(slot => ({ ...slot, used: places.filter(p => p.slot === slot && p.skill).length })),
    leftover,
  };
}

/** Se ainda há vaga para mais esta perícia, com ou sem remanejar as outras. */
export const skillFits = (s: Sheet, id: string) => !s.skills.some(x => x.id === id) &&
  !fitSkills({ ...s, skills: [...s.skills, { id, source: 'free', grade: 1 }] }).leftover.includes(id);
