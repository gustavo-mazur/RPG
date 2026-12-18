import { aspects, attributes, skills } from '@rpg/catalog';
import type { Sheet } from '@rpg/schemas';

export function emptySheet(): Sheet {
  return {
    name: '', player: '', motivation: '', rank: 'Recruta', squad: '', level: 1,
    attributes: Object.fromEntries(attributes.map(a => [a.id, 1])),
    aspects: Object.fromEntries(aspects.map(a => [a.id, 0])),
    peAttribute: '', overloadAttribute: '', chosenAspects: [],
    skills: [], abilities: [], items: [], implants: [], proficiencies: [],
    essence: { concept: '', description: '', primaryForm: '', primaryEffect: '', forms: [], effects: [], suits: [] },
    cards: [], manifestations: [], conditions: [], adjustments: [], capacity: null,
    pv: 0, pe: 0, overload: 0, money: 0, round: 1,
  };
}

export const has = (s: Sheet, id: string) => s.abilities.some(a => a.id === id);
export const grade = (s: Sheet, id: string) => s.skills.find(x => x.id === id)?.grade ?? 0;
export const attributeDie = (value: number) => [0, 0, 4, 6, 8, 10][value] ?? 0;
export const gradeDice = (value: number) => [
  [], [4,4], [4,6], [6,6], [6,8], [8,8], [8,10], [10,10], [10,12],
][value] ?? [];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function aspectChoices(s: Sheet) {
  const scores = s.aspects;
  const cutoff = Object.values(scores).sort((a, b) => b - a)[2];
  const matching = (test: (n: number) => boolean) => aspects.filter(a => test(scores[a.id])).map(a => a.id);
  const above = matching(n => n > cutoff);
  const tied = matching(n => n === cutoff);
  const forced = above.length + tied.length === 3;
  const requiredAspects = forced ? [...above, ...tied] : above;
  const optionalAspects = forced ? [] : tied;
  const selectedAspects = [...requiredAspects, ...optionalAspects.filter(id => s.chosenAspects.includes(id))];
  const eligibleSkills = skills.filter(skill => skill.aspects.some(id => selectedAspects.includes(id))).map(x => x.id);
  return { requiredAspects, optionalAspects, selectedAspects, eligibleSkills };
}

export interface Part { target: string; name: string; value: number; page: number }

export function modifiers(s: Sheet): Part[] {
  const parts: Part[] = [];
  for (const entry of s.adjustments) {
    if (entry.reason.trim()) parts.push({ target: entry.target, value: entry.value, name: entry.reason, page: 0 });
  }
  for (const effect of s.conditions) {
    if (effect.duration === 'manual' || effect.remaining > 0)
      parts.push({ target: effect.target, name: effect.name, value: effect.value, page: 21 });
  }
  for (const item of s.items) {
    if ((item.kind === 'armor' || item.kind === 'shield') && item.equipped && item.penalty && item.penaltyTarget)
      parts.push({ target: item.penaltyTarget, name: item.name, value: -Math.abs(item.penalty), page: 19 });
  }
  return parts;
}

export function calculate(s: Sheet) {
  const warnings: string[] = [];
  const parts = modifiers(s);
  const add = (target: string, name: string, value: number, page: number) =>
    parts.push({ target, name, value, page });
  const total = (key: string) => sum(parts.filter(x => x.target === key).map(x => x.value));
  const a = s.attributes;
  const peValue = Math.max(a.vigor, a.brio, a.ser);
  const peOptions = ['brio', 'vigor', 'ser'].filter(id => a[id] === peValue);
  const peAttribute = peOptions.length === 1 ? peOptions[0] : peOptions.includes(s.peAttribute) ? s.peAttribute : '';

  add('pv', 'Base', 5, 17);
  add('pv', '4 × Vigor', 4 * a.vigor, 17);
  add('pe', 'Base', 2, 18);
  add('pe', '2 × ' + (attributes.find(t => t.id === peAttribute)?.name ?? 'maior atributo elegível'), 2 * peValue, 18);
  add('defense', 'Base', 10, 19);
  add('defense', 'Destreza', a.destreza, 19);
  add('movement', 'Deslocamento', 6, 21);
  for (const kind of ['armor', 'shield']) {
    const protection = s.items.filter(item => item.equipped && item.kind === kind);
    if (protection.length > 1) warnings.push('Equipe apenas uma armadura e um escudo.');
    const item = protection[0];
    if (item) add('defense', item.name, item.defense ?? 0, 19);
  }

  for (const [target, id, ability, name] of [
    ['block', 'resistencia', 'bloqueio-firme', 'Bloqueio Firme'],
    ['dodge', 'reflexos', 'esquiva-instintiva', 'Esquiva Instintiva'],
  ]) {
    const dice = gradeDice(grade(s, id));
    if (has(s, ability) && dice.length) add(target, name, sum(dice) / 2, 29);
    else {
      add(target, 'Metade da maior face', Math.max(0, ...dice) / 2, 20);
      if (has(s, ability)) warnings.push(name + ' sem treinamento. A média dos dados está indefinida.');
    }
  }
  add('block', 'Vigor', a.vigor, 20);

  const stress = a[s.overloadAttribute] ?? 0;
  add('overload', 'Atributo de Sobrecarga', stress, 22);
  if (has(s, 'limite-expandido')) add('overload', 'Limite Expandido', stress, 33);
  add('overload', 'Adaptação', s.aspects.adaptacao, 22);
  for (const implant of s.implants.filter(i => i.installed)) {
    const adapted = has(s, 'implantes-adaptados') && implant.cybernetic && implant.days > 7;
    add('overload', implant.name, adapted ? -1 : -2, adapted ? 33 : 23);
  }
  const maxOverload = total('overload');
  if (maxOverload < 0) warnings.push('Limite de Sobrecarga negativo. O livro não define um piso.');
  const excess = Math.max(0, s.overload - maxOverload);
  const deferred = has(s, 'irrefreavel') && s.overload <= 2 * maxOverload;
  if (excess) warnings.push('Excesso de Sobrecarga: ' + excess + (deferred ? '. Irrefreável adia os efeitos até o fim do conflito.' : '.'));

  const spaces = (prepared: boolean) => sum(s.items.filter(i => i.prepared === prepared)
    .map(i => i.quantity * Math.round((i.spaces ?? 0) * 100))) / 100;
  const prepared = spaces(true), carried = spaces(false);
  for (const item of s.items.filter(x => x.spaces === null))
    warnings.push((item.name || 'Item') + ' sem espaços definidos. Carga parcial.');
  const load = Math.round((prepared + carried) * 100) / 100;
  if (s.capacity !== null && load > s.capacity) warnings.push('Carga acima da capacidade.');
  const count = (id: string) => s.abilities.filter(a => a.id === id).length;
  const maxCards = s.aspects.introspeccao + count('afinidade') +
    count('dominio-aprimorado') + Number(has(s, 'dominio-aprimorado'));
  const maxCarried = s.aspects.introspeccao;
  const attacks = s.items.filter(i => i.kind === 'weapon' && i.equipped).map(weapon => ({
    ...weapon, damageBonus: (weapon.melee ? a.forca : 0) + total('damage'),
  }));
  return {
    maxPv: Math.max(0, total('pv')), maxPe: Math.max(0, total('pe')), maxOverload,
    baseDefense: 10 + a.destreza, defense: total('defense'), dodge: total('dodge'),
    block: total('block'), movement: Math.max(0, total('movement')), excess,
    attributesLeft: 11 - sum(Object.values(a)), aspectsLeft: 6 - sum(Object.values(s.aspects)),
    peAttribute, peOptions, ...aspectChoices(s), maxCards, maxCarried, attacks,
    prepared, carried, load, parts, warnings,
  };
}

// P. 21: terreno desfavorável reduz o deslocamento de 2 a 4 m. Aclimatação (p. 33) remove a
// desvantagem depois de uma rodada no ambiente. O restante da frase falta no livro.
export function terrainMovement(s: Sheet, reduction: number, roundsInTerrain: number) {
  const penalty = Math.min(4, Math.max(2, reduction));
  const adapted = has(s, 'aclimatacao') && roundsInTerrain >= 1;
  return Math.max(0, calculate(s).movement - (adapted ? 0 : penalty));
}
