import { aspects, attributes, proficiencies, skills } from '@rpg/catalog';
import type { Item, Sheet } from '@rpg/schemas';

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

// Regra atualizada pelo autor em 18/12/2026. O PDF do playtest (p. 10) trazia 6 pontos e máximo 3.
export const aspectPoints = 5;
export const aspectLimit = 2;

// Regra atualizada pelo autor em 21/12/2026. O PDF (p. 6) trazia 5 pontos, e o Ser também os recebia.
export const attributePoints = 4;

// Ser = média entre Brio, Cognição e o maior atributo físico, arredondada para cima.
export function attributeValues(s: Pick<Sheet, 'attributes'>): Sheet['attributes'] {
  const a = s.attributes;
  return { ...a, ser: Math.ceil((a.brio + a.cognicao + Math.max(a.forca, a.destreza, a.vigor)) / 3) };
}

export const has = (s: Sheet, id: string) => s.abilities.some(a => a.id === id);
export const grade = (s: Sheet, id: string) => s.skills.find(x => x.id === id)?.grade ?? 0;
export const attributeDie = (value: number) => [0, 0, 4, 6, 8, 10][value] ?? 0;
export const gradeDice = (value: number) => [
  [], [4,4], [4,6], [6,6], [6,8], [8,8], [8,10], [10,10], [10,12],
][value] ?? [];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// Regra atualizada pelo autor em 21/12/2026. O PDF (p. 4) somava sempre a Força ao dano corpo a corpo.
// Na arma corpo a corpo o atributo escolhido vale para o teste e o dano. Sem escolha, usa a Força.
export const meleeAttribute = (weapon: { attribute?: string }) => weapon.attribute === 'destreza' ? 'destreza' : 'forca';

// Q70: sem a proficiência o uso é mais difícil, mas o livro não define quanto. Só avisa.
export const lacksProficiency = (s: Sheet, item: Item) => !!item.proficiency && !s.trained?.includes(item.proficiency);
const proficiencyWarning = (name: string, id: string) =>
  name + ' sem proficiência em ' + proficiencies.find(p => p.id === id)!.name + '. O uso é mais difícil; o mestre define quanto.';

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
  const a = attributeValues(s);
  const spent = sum(Object.keys(a).filter(id => id !== 'ser').map(id => a[id] - 1));

  add('pv', 'Base', 5, 17);
  add('pv', '4 × Vigor', 4 * a.vigor, 17);
  add('pe', 'Base', 2, 18);
  // Regra atualizada pelo autor em 21/12/2026. O PDF (p. 18) usava o maior entre Brio, Vigor e Ser.
  add('pe', '2 × Ser', 2 * a.ser, 18);
  add('defense', 'Base', 10, 19);
  add('defense', 'Destreza', a.destreza, 19);
  add('movement', 'Deslocamento', 6, 21);
  for (const kind of ['armor', 'shield']) {
    const protection = s.items.filter(item => item.equipped && item.kind === kind);
    if (protection.length > 1) warnings.push('Equipe apenas uma armadura e um escudo.');
    const item = protection[0];
    if (item) add('defense', item.name, item.defense ?? 0, 19);
  }
  if (s.defenseModifier) add('defense', 'Modificador de Defesa', s.defenseModifier, 19);

  for (const [target, id, ability, name] of [
    ['block', 'resistencia', 'bloqueio-firme', 'Bloqueio Firme'],
    ['dodge', 'reflexos', 'esquiva-instintiva', 'Esquiva Instintiva'],
  ]) {
    const dice = gradeDice(grade(s, id));
    add(target, 'Metade da maior face', Math.max(0, ...dice) / 2, 20);
    if (has(s, ability) && !dice.length) warnings.push(name + ' sem treinamento. A média dos dados está indefinida.');
  }
  add('block', 'Vigor', a.vigor, 20);
  // Q67: paga a reação e 1 PE, a média das duas faces máximas entra no lugar da metade da maior.
  const boosted = (target: string, id: string, ability: string) => {
    const dice = gradeDice(grade(s, id));
    return has(s, ability) && dice.length ? total(target) - Math.max(...dice) / 2 + sum(dice) / 2 : null;
  };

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
  for (const item of s.items.filter(x => x.equipped && lacksProficiency(s, x)))
    warnings.push(proficiencyWarning(item.name || 'Item', item.proficiency!));
  if (!s.trained?.includes('ciberneticos')) {
    for (const implant of s.implants.filter(i => i.installed && i.cybernetic))
      warnings.push(proficiencyWarning(implant.name || 'Implante', 'ciberneticos'));
  }
  const load = Math.round((prepared + carried) * 100) / 100;
  if (s.capacity !== null && load > s.capacity) warnings.push('Carga acima da capacidade.');
  const count = (id: string) => s.abilities.filter(a => a.id === id).length;
  const maxCards = s.aspects.introspeccao + count('afinidade');
  // Q69: 5 efeitos conhecidos, contando o primário; Domínio Aprimorado ensina mais 2.
  const maxEffects = has(s, 'dominio-aprimorado') ? 7 : 5;
  // Regra atualizada pelo autor em 18/12/2026. O PDF (p. 9) igualava as transportadas à Introspecção.
  const maxCarried = 2 * s.aspects.introspeccao;
  const attacks = s.items.filter(i => i.kind === 'weapon' && i.equipped).map(weapon => ({
    ...weapon, damageBonus: (weapon.melee ? a[meleeAttribute(weapon)] : 0) + total('damage'),
  }));
  return {
    maxPv: Math.max(0, total('pv')), maxPe: Math.max(0, total('pe')), maxOverload,
    baseDefense: 10 + a.destreza, defense: total('defense'), dodge: total('dodge'),
    block: total('block'), dodgeBoosted: boosted('dodge', 'reflexos', 'esquiva-instintiva'),
    blockBoosted: boosted('block', 'resistencia', 'bloqueio-firme'), movement: Math.max(0, total('movement')), excess,
    attributes: a, attributesLeft: attributePoints - spent, aspectsLeft: aspectPoints - sum(Object.values(s.aspects)),
    ...aspectChoices(s), maxCards, maxCarried, maxEffects, attacks,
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
