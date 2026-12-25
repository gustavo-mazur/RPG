import { abilities, attributes, skills } from '@rpg/catalog';
import type { Item, Sheet } from '@rpg/schemas';
import { abilityOptions, rollPlan, rollTotal, selectDice, succeeds, type RollOptions } from './actions';
import { attributeValues, calculate, has, lacksProficiency, meleeAttribute } from './calculate';
import { applyResources } from './recursos';

// Preparo e confirmação de uma rolagem de perícia ou de ataque, sem tela e sem sorteio: quem chama
// entrega os valores dos dados. Fontes: rolagens.md (Q17 a Q21), p. 7 (Sobrecarga), pp. 28–29 e Q63 a Q67.

const signed = (n: number) => n > 0 ? '+' + n : String(n);
const abilityName = (id: string) => abilities.find(a => a.id === id)!.name;

export type Strike = 'unarmed' | 'melee' | 'ranged';
/** O que está sendo testado. `initial` é o atributo de partida, quando não é o primeiro da perícia. */
export type RollTest = { id: string; initial?: string; attack?: boolean; strike?: Strike; weapon?: Item };
/** Pagamento do Ataque Poderoso: 2 PE ou o maior dado de perícia. */
export type Power = 'none' | 'pe' | 'die';
// `from` é o atributo de partida: se a arma mudar na mochila, a rolagem antiga é descartada.
// `shape` são as faces dos dados quando foram rolados.
export type RollState = {
  from: string; shape: string; attribute: string; opts: RollOptions; values: number[]; locked: number[] | null;
  rerolls: number; skillReroll: boolean; physical: boolean; target: number | null; power: string; defense: boolean;
};

export function rollStart(id: string, initial?: string): RollState {
  const from = initial || skills.find(v => v.id === id)!.attributes[0] || 'forca';
  return {
    from, shape: '', attribute: from, opts: {}, values: [], locked: null, rerolls: 0, skillReroll: false,
    physical: false, target: null, power: 'none', defense: false,
  };
}

/** A rolagem guardada, ou uma nova quando não há nenhuma ou o atributo de partida mudou. */
export function currentRoll(test: RollTest, kept?: RollState): RollState {
  const start = rollStart(test.id, test.initial);
  return kept?.from === start.from ? kept : start;
}

/** Há dados rolados ou sendo digitados, ainda sem confirmação. */
export const pendingRoll = (state: unknown) =>
  !!state && ((state as RollState).physical || (state as RollState).values.length > 0);

/** Habilidades que mantêm um dado a mais quando a situação do teste se confirma. */
export const rollTriggers = [
  { key: 'social', ability: 'labia-aprimorada', label: 'Teste social' },
  { key: 'security', ability: 'infiltracao', label: 'Contornar segurança' },
  { key: 'sabotage', ability: 'sabotagem', label: 'Sabotagem tecnológica' },
  { key: 'stabilize', ability: 'primeiro-socorros', label: 'Estabilizar aliado' },
] as const;

/** Habilidade paga da defesa ativa de cada perícia (Q67). */
export const paidDefense: Partial<Record<string, string>> = {
  reflexos: 'esquiva-instintiva', resistencia: 'bloqueio-firme',
};

/** Atributos do teste, com os da perícia primeiro. A p. 14 permite outro que faça sentido. */
export function testAttributes(skillId: string) {
  const base = skills.find(v => v.id === skillId)!.attributes;
  return attributes.map(a => ({ id: a.id, name: a.name, base: base.includes(a.id) }))
    .sort((a, b) => Number(b.base) - Number(a.base));
}

/** A rodada em que a rerrolagem extra de Forçar Limites foi paga, e a Sobrecarga logo depois. */
export type Forced = { round: number; overload: number };
/**
 * P. 33: Forçar Limites vale uma vez por rodada. A ficha não guarda o uso: quem chama guarda este registro.
 * Se a Sobrecarga está abaixo do que ficou, a rolagem foi desfeita e o uso volta.
 */
export const forcedThisRound = (s: Sheet, forced: Forced | null | undefined) =>
  !!forced && forced.round === s.round && s.overload >= forced.overload;

/**
 * Tudo que a tela mostra de uma rolagem. Uma escolha guardada não vale depois que a ficha deixa de permitir.
 * `forced` é o último uso de Forçar Limites, se houve.
 */
export function prepareRoll(s: Sheet, test: RollTest, state: RollState, forced?: Forced | null) {
  const { id, strike, weapon } = test;
  const { attribute, opts, target } = state;
  // P. 7: só o atributo de Sobrecarga, e só quando ele tem dado.
  const force = attribute === s.overloadAttribute && attributeValues(s)[attribute] > 1;
  const twoBlows = strike === 'unarmed' && has(s, 'atualidade-marcial');
  const precise = strike === 'ranged' && has(s, 'atualidade-com-armas-de-fogo');
  const aim = precise && ['fogo', 'disparo'].includes(weapon?.proficiency ?? '');
  const acuity = strike === 'melee' && has(s, 'atualidade-com-armas-brancas');
  const powerful = !!test.attack && has(s, 'golpe-poderoso');
  const guard = paidDefense[id] ?? '';
  const guarding = !!opts.activeDefense && !!guard && has(s, guard);

  const defense = guarding && state.defense;
  const power = (powerful ? state.power : 'none') as Power;
  const removeSmallest = twoBlows && !!opts.removeSmallest, raiseSmallest = aim && !!opts.raiseSmallest;
  const plan = rollPlan(s, id, attribute, {
    ...opts, removeLargest: power === 'die', removeSmallest, raiseSmallest, defenseAbility: defense,
  });
  const shape = plan.dice.map(d => d.faces).join();
  // A ficha pode mudar os dados do teste depois de rolados; os valores antigos deixam de valer.
  const stale = state.shape !== shape;
  const values = stale ? [] : state.values, locked = stale ? null : state.locked;
  const skillReroll = !stale && state.skillReroll;
  const valid = plan.dice.every((d, i) => values[i] > 0 && values[i] <= d.faces && Number.isInteger(values[i]));
  const selected = locked ?? (valid ? selectDice(plan, values) : plan.mandatory);
  const total = valid && selected.length === plan.keep ? rollTotal(plan, values, selected) : null;
  // Únicos lugares em que Ataque Poderoso (Q66) e as defesas pagas (Q67) custam PE.
  const pe = (power === 'pe' ? 2 : 0) + (defense ? 1 : 0);
  const overload = force ? (opts.boost || 0) + Number(!!opts.keepAttribute) + state.rerolls : 0;
  return {
    /** O que a ficha permite oferecer neste teste. */
    can: {
      force, twoBlows, aim, power: powerful, guard: guarding ? guard : null,
      activeDefense: id in paidDefense,
      triggers: rollTriggers.filter(t => has(s, t.ability) && (t.key !== 'stabilize' || id === 'medicina')),
      // P. 7: uma rerrolagem do atributo. Forçar Limites (p. 33) dá mais uma.
      rerollAttribute: valid && force && state.rerolls < (has(s, 'forcar-limites') && !forcedThisRound(s, forced) ? 2 : 1),
      rerollSkill: acuity && valid && !skillReroll,
    },
    /** Avisos da arma. */
    needsCategory: precise && !weapon?.proficiency,
    unproficient: !!weapon && lacksProficiency(s, weapon),
    removeSmallest, raiseSmallest, defense, power,
    plan, shape, values, locked, skillReroll, valid, selected, total, pe, overload,
    /** Q19: no ataque, alcançar a Defesa já acerta. Nulo sem alvo ou sem resultado. */
    hit: test.attack && target !== null && total !== null ? succeeds('attack', total, target) : null,
    affordable: s.pe >= pe,
    ready: total !== null && s.pe >= pe,
  };
}
export type RollPreparation = ReturnType<typeof prepareRoll>;
/** A segunda rerrolagem do atributo só existe com Forçar Limites. */
export const usedForce = (r: Pick<RollPreparation, 'can'>, state: RollState) => r.can.force && state.rerolls > 1;

/** Volta ao ponto antes de rolar. Mudar qualquer opção também passa por aqui. */
export const resetRoll = (state: RollState, shape: string, patch: Partial<RollState> = {}): RollState =>
  ({ ...state, values: [], locked: null, rerolls: 0, skillReroll: false, shape, ...patch });

/** Põe ou tira um dado dos mantidos, trocando o último opcional quando não há lugar. */
export function toggleDie({ plan, selected }: Pick<RollPreparation, 'plan' | 'selected'>, i: number): number[] {
  if (plan.mandatory.includes(i)) return selected;
  const kept = selected.filter(k => k !== i);
  if (selected.includes(i)) return kept;
  if (kept.length === plan.keep) {
    const last = kept.filter(k => !plan.mandatory.includes(k)).at(-1);
    if (last === undefined) return selected;
    kept.splice(kept.indexOf(last), 1);
  }
  return [...kept, i];
}

/** P. 7: troca o dado de atributo por +1 de Sobrecarga. */
export const rerollAttribute = (state: RollState, value: number): RollState =>
  ({ ...state, values: state.values.map((v, i) => i === 1 ? value : v), locked: null, rerolls: state.rerolls + 1 });

/** Q64: troca um dado de perícia, uma vez por ataque. */
export const rerollSkill = (state: RollState, die: number, value: number): RollState =>
  ({ ...state, values: state.values.map((v, i) => i === die ? value : v), locked: null, skillReroll: true });

/** Cobra os custos e devolve a rolagem limpa, para que o mesmo resultado não seja cobrado de novo. */
export function confirmRoll(s: Sheet, test: RollTest, state: RollState) {
  const r = prepareRoll(s, test, state);
  if (r.total === null) throw new Error('Role os dados antes de confirmar.');
  if (!r.affordable) throw new Error('PE insuficientes.');
  const description = skills.find(v => v.id === test.id)!.name + ' · ' + r.total +
    ' (' + r.selected.map(i => r.values[i]).join(' + ') + (r.plan.bonus ? ' ' + signed(r.plan.bonus) : '') + ')';
  const sheet = applyResources(s, { overload: r.overload, pe: -r.pe });
  return {
    sheet, description,
    /** Nulo quando a rolagem não usou a rerrolagem extra de Forçar Limites. */
    forced: usedForce(r, state) ? { round: s.round, overload: sheet.overload } : null,
    state: resetRoll(state, r.shape, { opts: {}, power: 'none', defense: false, physical: false }),
  };
}

export type Attack = ReturnType<typeof calculate>['attacks'][number];
/** O teste de uma arma equipada. */
export const attackTest = (x: Attack): RollTest => ({
  id: x.skill || (x.melee ? 'luta' : 'pontaria'), initial: x.melee ? meleeAttribute(x) : x.attribute,
  attack: true, strike: x.melee ? 'melee' : 'ranged', weapon: x,
});
/** O ataque desarmado não é um item: usa Luta com Força. */
export const unarmedTest: RollTest = { id: 'luta', initial: 'forca', attack: true, strike: 'unarmed' };

/** Dano com o bônus somado; sem bônus não aparece o "0". */
export const damageText = (x: { damage?: string; damageBonus: number }) =>
  (x.damage || '?') + (x.damageBonus ? ' ' + signed(x.damageBonus) : '');

/** O livro não define o dano base desarmado: só o bônus é conhecido. */
export function unarmedDamage(s: Sheet) {
  const { attributes: a, parts } = calculate(s);
  return { strength: a.forca, adjustments: parts.filter(p => p.target === 'damage').reduce((n, p) => n + p.value, 0) };
}

export type AbilityForm = { complexity: number; pick: string; pe: number; strain: number; note: string };
export const emptyAbilityForm: AbilityForm = { complexity: 0, pick: '0', pe: 0, strain: 0, note: '' };

/** Onde uma habilidade é paga quando o custo entra na rolagem. Nulo quando ela é paga ao usar. */
export type PaidInRoll = { kind: 'attack' } | { kind: 'test'; skill: string };
export function paidInRoll(id: string): PaidInRoll | null {
  if (id === 'golpe-poderoso') return { kind: 'attack' };
  const skill = Object.keys(paidDefense).find(k => paidDefense[k] === id);
  return skill ? { kind: 'test', skill } : null;
}

/** "Usar" numa habilidade paga na rolagem: deixa a opção marcada, sem cobrar e sem apagar dados já rolados. */
export function openWithAbility(state: RollState, id: string, pick = 0): RollState {
  const roll = paidInRoll(id);
  if (!roll || pendingRoll(state)) return state;
  return roll.kind === 'attack' ? { ...state, power: pick === 1 ? 'die' : 'pe' }
    : { ...state, opts: { ...state.opts, activeDefense: true }, defense: true };
}

/** "Rolar" da defesa ativa: marca a opção, sem pagar a habilidade e sem apagar dados já rolados. */
export const openActiveDefense = (state: RollState): RollState =>
  pendingRoll(state) ? state : { ...state, opts: { ...state.opts, activeDefense: true } };

/** Uso de habilidade fora de rolagem: um preço do livro ou uma decisão da mesa, que pede anotação. */
export function prepareAbility(s: Sheet, id: string, form: AbilityForm) {
  const options = abilityOptions(s, id, form.complexity);
  const roll = paidInRoll(id);
  const preset = options[Number(form.pick)];
  const pe = roll ? 0 : preset?.pe ?? form.pe;
  const overload = roll ? 0 : preset?.overload ?? form.strain;
  return {
    options, preset, pe, overload, roll,
    ready: !roll && has(s, id) && pe <= s.pe && (!!preset || !!form.note.trim()),
  };
}

export function confirmAbility(s: Sheet, id: string, form: AbilityForm) {
  const use = prepareAbility(s, id, form);
  if (use.roll) throw new Error(abilityName(id) + ' é cobrada na rolagem.');
  if (!use.ready) throw new Error('Confira o custo e a decisão da mesa.');
  return {
    sheet: applyResources(s, { pe: -use.pe, overload: use.overload }),
    description: abilityName(id) + ' · ' + use.pe + ' PE · +' + use.overload + ' Sobrecarga · ' + (use.preset?.name ?? form.note),
    form: { ...form, pe: 0, strain: 0, note: '' },
  };
}
