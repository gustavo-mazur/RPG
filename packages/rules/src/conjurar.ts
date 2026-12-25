import { effects } from '@rpg/catalog';
import type { Manifestation, Sheet } from '@rpg/schemas';
import { castCost, castSpend } from './actions';
import { applyResources } from './recursos';

/** Se a manifestação pode ser conjurada e, se não, o que falta. Não confere o saldo de PE. */
export function manifestationUse(s: Sheet, tech: Manifestation) {
  const { total, errors } = castCost(s, tech);
  return { usable: total !== null, cost: total, errors };
}

export type CastForm = { cards: string[]; awake: boolean; outcome: string };
export const emptyCast: CastForm = { cards: [], awake: false, outcome: 'Sucesso' };
export const castOutcomes = ['Sucesso', 'Falha', 'Interrupção'] as const;

/** Prévia da conjuração (Q27): sucesso e falha pagam tudo; interrupção paga metade, para cima. */
export function prepareCast(s: Sheet, tech: Manifestation, form: CastForm) {
  // Uma carta removida depois de marcada não entra mais no custo.
  const cards = form.cards.filter(id => s.cards.some(c => c.id === id));
  const cost = castCost(s, tech, cards, form.awake);
  const interrupted = form.outcome === 'Interrupção';
  const spend = cost.total === null ? null : castSpend(cost.total, interrupted);
  // O saldo precisa cobrir o custo inteiro, mesmo quando a interrupção cobra só metade.
  const affordable = cost.total === null || cost.total <= s.pe;
  return { ...cost, cards, interrupted, spend, affordable, ready: spend !== null && affordable };
}

export function confirmCast(s: Sheet, tech: Manifestation, form: CastForm) {
  const c = prepareCast(s, tech, form);
  if (c.spend === null || !c.ready) throw new Error(c.errors[0] ?? 'PE insuficientes para conjurar.');
  return {
    sheet: applyResources(s, { pe: -c.spend, overload: c.overload }),
    description: 'Conjurar ' + tech.name + ' · ' + form.outcome + ' · −' + c.spend + ' PE',
    cast: { id: tech.id, cardIds: c.cards, awaken: form.awake, interrupted: c.interrupted },
  };
}

/** Efeitos conhecidos que ainda cabem na técnica: até 3, sem repetir os que não têm replicação (pp. 42–47). */
export function addableEffects(s: Sheet, tech: Manifestation) {
  if (tech.effects.length >= 3) return [];
  return effects.filter(e => s.essence.effects.includes(e.id) &&
    (!tech.effects.includes(e.id) || !e.replication.toLowerCase().includes('não se aplica')));
}
