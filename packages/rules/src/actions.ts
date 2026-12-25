import { abilities, effects, ranges, times } from '@rpg/catalog';
import type { Card, Manifestation, Sheet } from '@rpg/schemas';
import { attributeDie, attributeValues, gradeDice, grade, has, modifiers } from './calculate';

export type RollOptions = {
  activeDefense?: boolean;
  extraKeep?: number;
  boost?: number;
  keepAttribute?: boolean;
  removeLargest?: boolean;
  removeSmallest?: boolean;
  raiseSmallest?: boolean;
  defenseAbility?: boolean;
  social?: boolean;
  security?: boolean;
  sabotage?: boolean;
  stabilize?: boolean;
};

// P. 16: além do d20, mantém 1 dado nos graus 1–2, 2 nos graus 3–5 e 3 nos graus 6–8.
// Destreinado mantém 1 dado quando houver dado de atributo.
export const keptByGrade = (value: number) => value >= 6 ? 3 : value >= 3 ? 2 : 1;

export function rollPlan(s: Sheet, skill: string, attribute: string, opts: RollOptions = {}) {
  const level = grade(s, skill);
  const dice = [{ faces: 20, source: 'Situação' }];
  const mandatory = [0];
  const attr = attributeDie(attributeValues(s)[attribute]);
  const canForce = attribute === s.overloadAttribute && attr !== 0;
  const boost = canForce ? Math.max(0, Math.min(opts.boost ?? 0, 2)) : 0;
  if (attr) {
    dice.push({ faces: attr + 2 * boost, source: 'Atributo' });
    if (opts.keepAttribute && canForce) mandatory.push(1);
  }
  const training = gradeDice(level);
  // Os dados vêm em ordem crescente. Primeiro saem os retirados, depois sobe o menor dos que restam.
  if (opts.removeSmallest) training.shift();
  if (opts.removeLargest) training.pop();
  if (opts.raiseSmallest && training.length) training[0] = Math.min(12, training[0] + 2);
  for (const faces of training) dice.push({ faces, source: 'Perícia' });
  const triggers: Record<string, boolean | undefined> = {
    'esquiva-instintiva': skill === 'reflexos' && opts.activeDefense && opts.defenseAbility,
    'bloqueio-firme': skill === 'resistencia' && opts.activeDefense && opts.defenseAbility,
    'primeiro-socorros': skill === 'medicina' && opts.stabilize,
    'sorrateiro': skill === 'furtividade',
    'labia-aprimorada': opts.social, 'infiltracao': opts.security, 'sabotagem': opts.sabotage,
  };
  const applied = abilities.filter(a => triggers[a.id] && has(s, a.id)).map(a => a.name);
  const keep = Math.min(dice.length, mandatory.length + keptByGrade(level) + applied.length + Math.max(0, opts.extraKeep ?? 0));
  const bonus = modifiers(s).filter(m => m.target === skill).reduce((n, m) => n + m.value, 0);
  return { dice, mandatory, keep, bonus, applied };
}

type Plan = ReturnType<typeof rollPlan>;
export function selectDice(plan: Plan, values: number[]) {
  const indices = plan.dice.map((_, i) => i).filter(i => !plan.mandatory.includes(i));
  indices.sort((a, b) => values[b] - values[a]);
  return [...plan.mandatory, ...indices].slice(0, plan.keep);
}

export function rollTotal(plan: Plan, values: number[], selected = selectDice(plan, values)) {
  if (plan.dice.length !== values.length || plan.dice.some((d, i) =>
    !Number.isInteger(values[i]) || values[i] < 1 || values[i] > d.faces))
    throw new Error('Resultado fora das faces do dado.');
  if (selected.length !== plan.keep || new Set(selected).size !== selected.length ||
      !plan.mandatory.every(i => selected.includes(i)) ||
      selected.some(i => !Number.isInteger(i) || i < 0 || i >= values.length))
    throw new Error('Confira os dados mantidos.');
  return selected.reduce((sum, i) => sum + values[i], plan.bonus);
}

// O primeiro argumento é o teste do agente. No efeito direto, o segundo é a resistência do alvo.
export function succeeds(kind: 'attack' | 'direct' | 'trajectory' | 'passive', test: number, target: number) {
  return kind === 'trajectory' ? test > target : test >= target;
}

/** Se a carta pode modificar uma conjuração, por quanto e, se não, o que falta. */
export function cardUse(s: Sheet, card: Card | undefined, awaken = false) {
  const no = (error: string) => ({ usable: false, cost: null as number | null, errors: [error] });
  if (!card || !card.carried) return no('Escolha uma carta transportada.');
  if (card.cost === null) return no('Falta o custo de ' + card.name + '.');
  const errors: string[] = [];
  const surcharge = card.known ? 0 : s.essence.suits.includes(card.suit) ? 1 : 2;
  if (surcharge && !has(s, 'versatilidade')) errors.push('Carta desconhecida requer Versatilidade.');
  const efficient = s.abilities.some(a => a.id === 'eficiencia' && a.target === card.id);
  if (efficient && card.cost < 1)
    errors.push('Eficiência exige custo ajustado de pelo menos 1 PE em ' + card.name + '.');
  return { usable: !errors.length, cost: Math.max(0, card.cost + surcharge - (awaken ? 2 : 0)) as number | null, errors };
}

export function castCost(s: Sheet, tech: Manifestation, cardIds: string[] = [], awaken = false) {
  const errors: string[] = [];
  const time = times.find(x => x.id === tech.time)?.modifier ?? 0;
  const range = ranges.find(x => x.id === tech.range)?.modifier ?? 0;
  if (!tech.time || !tech.range || !tech.form || !tech.effects.length || tech.effects.length > 3)
    errors.push('Confira a forma, os efeitos, o tempo e o alcance da técnica.');
  if (tech.time === 'duas-rodadas' && (tech.resolution === 'passive' || !tech.complex))
    errors.push('Conjuração prolongada exige uma técnica ativa e complexa.');
  if (tech.subtotal === null) errors.push('Informe o subtotal dos efeitos em PE.');
  for (const [i, id] of tech.effects.entries()) {
    if (tech.effects.indexOf(id) === i) continue;
    const effect = effects.find(e => e.id === id);
    if (effect?.replication === 'Não se Aplica') errors.push('Replicação não aplicável a ' + effect.name + '.');
    if (effect?.replication.startsWith('Paga') && !(tech.subtotal && tech.subtotal > 1))
      errors.push('Falta o custo de replicação de ' + effect.name + '.');
  }

  if (awaken && !s.abilities.some(a => a.id === 'despertar-simples' && a.target === tech.id))
    errors.push('Despertar Simples não está vinculado a esta técnica.');
  if (new Set(cardIds).size !== cardIds.length && !has(s, 'combinacao'))
    errors.push('Repetir uma carta requer Combinação.');
  let cardCost = 0;
  for (const id of cardIds) {
    const use = cardUse(s, s.cards.find(c => c.id === id), awaken);
    errors.push(...use.errors);
    cardCost += use.cost ?? 0;
  }
  const total = errors.length || tech.subtotal === null ? null :
    Math.max(1, tech.subtotal + time + range - (awaken ? 2 : 0) + cardCost);
  const dt = total !== null && tech.resolution === 'passive' ? 10 + total : null;
  return { total, dt, time, range, cardCost, errors, overload: awaken ? 3 : 0 };
}

export function castSpend(total: number, interrupted: boolean) {
  return interrupted ? Math.ceil(total / 2) : total;
}

export function advanceDuration(s: Sheet, unit: 'round' | 'scene'): Sheet {
  const conditions = s.conditions.map(c =>
    c.duration === unit ? { ...c, remaining: Math.max(0, c.remaining - 1) } : c);
  return { ...s, conditions, round: s.round + Number(unit === 'round') };
}
export const advanceRound = (s: Sheet) => advanceDuration(s, 'round');
export const advanceScene = (s: Sheet) => advanceDuration(s, 'scene');

// As prévias não alteram a ficha. Escolhas narrativas ou trechos incompletos
// continuam disponíveis no catálogo para resolução pela mesa.
export function abilityOptions(s: Sheet, id: string, complexity?: number) {
  const option = (name: string, pe = 0, overload = 0) => ({ name, pe, overload });
  if (!has(s, id)) return [];
  switch (id) {
    case 'golpe-poderoso':
      return [option('Dado de dano extra', 2), option('Retirar o maior dado de perícia')];
    case 'combate-com-duas-armas':
      return [option('Retirar o maior dado de perícia'), option('Remover a penalidade', 2)];
    case 'incansavel':
      return [option('Ação ofensiva adicional', 2), option('Ação com dado extra mantido', 2, 2)];
    case 'primeiro-socorros':
      return [option('Curar aliado adjacente em 2d6 PV'), option('Estabilizar aliado')];
    case 'guardiao':
      return [option('Usar reação'), option('Interceptar com PE', 1)];
    case 'inabalavel':
      return [option('Adiar por ' + s.attributes.vigor + ' rodadas'),
        option('Adiar mais uma rodada', 1), option('Adiar até o fim do combate e dobrar o efeito', 3)];
    case 'no-limite':
      return [option('Escolher defesa após o ataque', 2), option('Repetir defesa após falha', 0, 2)];
    case 'faro-de-pistas':
      return [option('Aprofundar investigação', 1)];
    case 'estrategista':
      return [option('Analisar o campo', 2), ...[1, 2, 3].map(n =>
        option('Análise aprofundada para ' + n, 2, n))];
    case 'gambiarra':
      return [option('Dispositivo d6 · limite ' + s.attributes.cognicao)];
    case 'reposicao':
      return [option('Reduzir a qualidade do descanso e reparar até ' + s.aspects.criacao + ' itens')];
    case 'reparo-de-emergencia':
      return [option('Consertar item', 2), option('Tentar repor cargas', 2)];
    case 'modulador':
      return complexity !== undefined && Number.isInteger(complexity) && complexity >= 0
        ? [option('Modificação temporária de complexidade ' + complexity, 1 + complexity)] : [];
    case 'atualidade-marcial':
      return [option('Dois golpes sem o menor dado de perícia')];
    case 'atualidade-com-armas-brancas':
      return [option('Rerrolar um dado de perícia e manter o novo resultado')];
    case 'atualidade-com-armas-de-fogo':
      return [option('Aumentar o menor dado de perícia · gasta a ação de movimento')];
    case 'bloqueio-firme':
    case 'esquiva-instintiva':
      return [option('Usar reação e 1 PE', 1)];
    case 'forcar-limites':
      return [option('Rerrolar um dado mais uma vez na rodada', 0, 1),
        option('Aumentar um dado em 1 passo mais uma vez na rodada', 0, 1),
        option('Aumentar um dado em 2 passos mais uma vez na rodada', 0, 2)];
    case 'analise':
      return [option('Teste de Tática para analisar inimigo, ambiente ou objeto')];
    case 'projeto':
      return [option('Tentar criar acessório, modificador ou melhoria (projeto salvo após falha)')];
    case 'camaleao':
      return [option('Obter treinamento temporário', 1), option('Aumentar bônus de treino', 3)];
    default:
      return [];
  }
}
