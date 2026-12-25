import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { abilities, effects, skills } from '@rpg/catalog';
import type { Item, Manifestation, Sheet } from '@rpg/schemas';
import {
  addableEffects, aspectCeiling, attackTest, attributeCeiling, calculate, cardSign, cardUse, changeItemKind, confirmAbility,
  confirmCast, confirmRoll, currentRoll, damageText, editItem, effectSign, emptyAbilityForm, emptyCast, emptySheet,
  essenceSigns, fitSkills, formulas, manifestationSign, manifestationUse, numberParts, openActiveDefense,
  openWithAbility, paidInRoll, pendingRoll, prepareAbility, prepareCast, prepareRoll, previewResource,
  proficiencyChoices, rerollAttribute, rerollSkill, resetRoll, rollStart, sectionErrors, setAspect, setAttribute,
  skillFits, testAttributes, toggleDie, trainingAspects, unarmedDamage, unarmedTest, type RollState, type RollTest,
} from './index';

const skill = (id: string, grade: 1 | 2 = 1, source: Sheet['skills'][number]['source'] = 'free') => ({ id, source, grade });
const sheet = (extra: Partial<Sheet> = {}): Sheet => ({
  ...emptySheet(), name: 'Teste',
  attributes: { forca: 2, destreza: 3, vigor: 3, cognicao: 1, brio: 1, ser: 2 },
  aspects: { combate: 2, defesa: 2, adaptacao: 1, manipulacao: 0, criacao: 0, introspeccao: 0 },
  overloadAttribute: 'destreza', skills: [skill('reflexos', 2), skill('luta', 2), skill('pontaria')], pv: 10, pe: 6, ...extra,
});
const learned = (...ids: string[]) => ids.map(id => ({ id }));
const item = (id: string, extra: Partial<Item> = {}): Item =>
  ({ id, name: id, description: '', kind: 'item', prepared: true, equipped: false, quantity: 1, spaces: 1, ...extra });
const tech = (extra: Partial<Manifestation> = {}): Manifestation => ({
  id: 't', name: 'Vendaval', description: '', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto',
  resolution: 'direct', complex: false, subtotal: 5, damage: '', ...extra,
});
const card = (extra = {}) => ({ id: 'c', name: 'Carta', description: '', suit: 'ataque', cost: 2 as number | null, known: true, carried: true, ...extra });
/** Uma rolagem com os valores informados, na forma que a tela guarda. */
const rolled = (s: Sheet, test: RollTest, patch: Partial<RollState>, values: number[]) => {
  const state = { ...rollStart(test.id, test.initial), ...patch };
  return resetRoll(state, prepareRoll(s, test, state).shape, { values });
};

describe('rolagem', () => {
  const reflexos: RollTest = { id: 'reflexos' };

  it('soma os maiores e deixa trocar um mantido, como no cenário da Q17', () => {
    const s = sheet(), state = rolled(s, reflexos, {}, [12, 5, 3, 6]);
    const r = prepareRoll(s, reflexos, state);
    expect(r.plan.dice.map(d => d.faces)).toEqual([20, 6, 4, 6]);
    expect([r.total, r.pe, r.overload]).toEqual([18, 0, 0]);
    expect(prepareRoll(s, reflexos, { ...state, locked: toggleDie(r, 1) }).total).toBe(17);
    expect(toggleDie(r, 0)).toEqual(r.selected);
    // Tirar um dado sem pôr outro deixa a rolagem incompleta.
    expect(prepareRoll(s, reflexos, { ...state, locked: toggleDie(r, 3) }).ready).toBe(false);
  });

  it('cobra 1 de Sobrecarga por rerrolagem, passo e dado mantido, só no atributo escolhido (p. 7)', () => {
    const s = sheet();
    let state = rolled(s, reflexos, { opts: { boost: 2, keepAttribute: true } }, [12, 5, 3, 6]);
    expect(prepareRoll(s, reflexos, state).plan.dice[1].faces).toBe(10);
    expect(prepareRoll(s, reflexos, state).can.rerollAttribute).toBe(true);
    state = rerollAttribute(state, 9);
    const r = prepareRoll(s, reflexos, state);
    expect([r.overload, r.total, r.can.rerollAttribute]).toEqual([4, 27, false]);
    expect(confirmRoll(s, reflexos, state).sheet.overload).toBe(4);
    expect(prepareRoll({ ...s, abilities: learned('forcar-limites') }, reflexos, state).can.rerollAttribute).toBe(true);
    const other = prepareRoll({ ...s, overloadAttribute: 'vigor' }, reflexos, state);
    expect([other.can.force, other.overload]).toEqual([false, 0]);
    // Atributo 1 não tem dado para forçar.
    const weak = sheet({ attributes: { ...s.attributes, destreza: 1 } });
    expect(prepareRoll(weak, reflexos, rollStart('reflexos')).can.force).toBe(false);
  });

  it('descarta valores quando os dados mudam e a rolagem quando a arma muda', () => {
    const s = sheet(), state = rolled(s, reflexos, {}, [12, 5, 3, 6]);
    const changed = prepareRoll({ ...s, skills: [skill('reflexos')] }, reflexos, state);
    expect([changed.values, changed.total]).toEqual([[], null]);
    expect(currentRoll(reflexos, state)).toBe(state);
    expect(currentRoll({ ...reflexos, initial: 'forca' }, state).values).toEqual([]);
    expect([pendingRoll(state), pendingRoll(rollStart('luta')), pendingRoll(undefined)]).toEqual([true, false, false]);
  });

  it('compara o ataque com a Defesa do alvo: empate acerta (Q19)', () => {
    const s = sheet(), state = rolled(s, unarmedTest, {}, [10, 1, 3, 2]);
    const hit = (target: number | null) => prepareRoll(s, unarmedTest, { ...state, target }).hit;
    expect([hit(13), hit(14), hit(null)]).toEqual([true, false, null]);
    expect(prepareRoll(s, { id: 'luta' }, { ...rolled(s, { id: 'luta' }, {}, [10, 1, 3, 2]), target: 1 }).hit).toBeNull();
  });

  it('oferece cada técnica só no ataque dela', () => {
    const s = sheet({ abilities: learned('atualidade-marcial', 'atualidade-com-armas-brancas', 'atualidade-com-armas-de-fogo') });
    const can = (test: RollTest) => {
      const c = prepareRoll(s, test, rolled(s, test, {}, prepareRoll(s, test, rollStart(test.id, test.initial)).plan.dice.map(() => 1))).can;
      return [c.twoBlows, c.rerollSkill, c.aim];
    };
    const gun = (proficiency?: Item['proficiency']): RollTest =>
      ({ id: 'pontaria', attack: true, strike: 'ranged', weapon: item('a', { kind: 'weapon', proficiency }) });
    expect(can(unarmedTest)).toEqual([true, false, false]);
    expect(can({ id: 'luta', attack: true, strike: 'melee' })).toEqual([false, true, false]);
    expect(can(gun('fogo'))).toEqual([false, false, true]);
    expect(can(gun('disparo'))).toEqual([false, false, true]);
    expect(can(gun('brancas'))).toEqual([false, false, false]);
    expect(prepareRoll(s, gun(), rollStart('pontaria')).needsCategory).toBe(true);
    expect(prepareRoll(s, gun('fogo'), rollStart('pontaria')).unproficient).toBe(true);
    const knife: RollTest = { id: 'luta', initial: 'forca', attack: true, strike: 'melee' };
    const again = rerollSkill(rolled(s, knife, {}, [10, 1, 3, 2]), 2, 4);
    expect([prepareRoll(s, knife, again).total, prepareRoll(s, knife, again).can.rerollSkill]).toEqual([14, false]);
  });

  it('pergunta a situação só a quem tem a habilidade, e a estabilização só em Medicina', () => {
    const s = sheet({ abilities: learned('labia-aprimorada', 'primeiro-socorros') });
    const keys = (id: string) => prepareRoll(s, { id }, rollStart(id)).can.triggers.map(t => t.key);
    expect(keys('medicina')).toEqual(['social', 'stabilize']);
    expect(keys('diplomacia')).toEqual(['social']);
    expect(testAttributes('furtividade')[0]).toEqual({ id: 'destreza', name: 'Destreza', base: true });
    expect(testAttributes('furtividade')).toHaveLength(6);
  });

  it('monta o ataque da arma equipada e o desarmado', () => {
    const s = sheet({
      items: [item('faca', { kind: 'weapon', equipped: true, melee: true, attribute: 'destreza', damage: '1d4' }),
        item('arco', { kind: 'weapon', equipped: true, attribute: 'destreza' })],
      adjustments: [{ target: 'damage', value: 1, reason: 'Bênção' }],
    });
    const [knife, bow] = calculate(s).attacks;
    expect(attackTest(knife)).toMatchObject({ id: 'luta', initial: 'destreza', strike: 'melee', attack: true });
    expect(attackTest(bow)).toMatchObject({ id: 'pontaria', initial: 'destreza', strike: 'ranged' });
    expect([damageText(knife), damageText(bow), damageText({ damageBonus: 0 })]).toEqual(['1d4 +4', '? +1', '?']);
    expect(unarmedDamage(s)).toEqual({ strength: 2, adjustments: 1 });
  });
});

describe('cobrança única de Ataque Poderoso e das defesas pagas', () => {
  const cases = [
    { id: 'golpe-poderoso', test: unarmedTest, pe: 2 },
    { id: 'esquiva-instintiva', test: { id: 'reflexos' }, pe: 1 },
    { id: 'bloqueio-firme', test: { id: 'resistencia' }, pe: 1 },
  ];
  it.each(cases)('$id: usar não cobra, confirmar cobra uma vez e a próxima rolagem volta sem pagar', ({ id, test, pe }) => {
    const s = sheet({ abilities: learned(id), skills: [skill('reflexos', 2), skill('resistencia', 2), skill('luta', 2)] });
    expect(paidInRoll(id)).not.toBeNull();
    // "Usar" não tem custo nem confirmação própria, nem com um ajuste da mesa preenchido.
    for (const pick of ['0', 'manual']) {
      const form = { ...emptyAbilityForm, pick, pe: 3, note: 'x' };
      expect(prepareAbility(s, id, form)).toMatchObject({ pe: 0, overload: 0, ready: false });
      expect(() => confirmAbility(s, id, form)).toThrow('cobrada na rolagem');
    }
    const open = openWithAbility(currentRoll(test), id);
    const plan = prepareRoll(s, test, open);
    expect([plan.pe, plan.ready]).toEqual([pe, false]);
    const state = resetRoll(open, plan.shape, { values: plan.plan.dice.map(() => 1) });
    const done = confirmRoll(s, test, state);
    expect(done.sheet.pe).toBe(6 - pe);
    expect(prepareRoll(done.sheet, test, done.state)).toMatchObject({ pe: 0, total: null, ready: false });
    expect(() => confirmRoll(done.sheet, test, done.state)).toThrow();
    // Sem saldo não confirma.
    expect(prepareRoll({ ...s, pe: pe - 1 }, test, state).ready).toBe(false);
    expect(() => confirmRoll({ ...s, pe: pe - 1 }, test, state)).toThrow('PE insuficientes.');
    // Uma escolha guardada não cobra depois que a habilidade sai da ficha.
    expect(prepareRoll({ ...s, abilities: [] }, test, state).pe).toBe(0);
  });

  it('a troca pelo maior dado não custa PE, e só ataques aceitam Ataque Poderoso', () => {
    const s = sheet({ abilities: learned('golpe-poderoso') });
    const state = openWithAbility(currentRoll(unarmedTest), 'golpe-poderoso', 1);
    const r = prepareRoll(s, unarmedTest, state);
    expect([r.power, r.pe, r.plan.dice.length]).toEqual(['die', 0, 3]);
    expect(prepareRoll(s, { id: 'luta' }, { ...state, power: 'pe' })).toMatchObject({ pe: 0, power: 'none' });
  });

  it('abrir de novo não apaga dados rolados, e a defesa ativa comum não paga', () => {
    const s = sheet({ abilities: learned('esquiva-instintiva') });
    const state = rolled(s, { id: 'reflexos' }, {}, [12, 5, 3, 6]);
    expect(openWithAbility(state, 'esquiva-instintiva')).toBe(state);
    expect(openActiveDefense(state)).toBe(state);
    const active = openActiveDefense(rollStart('reflexos'));
    expect(prepareRoll(s, { id: 'reflexos' }, active)).toMatchObject({ pe: 0, can: { guard: 'esquiva-instintiva' } });
  });

  it('as outras habilidades continuam pagas ao usar', () => {
    expect(abilities.filter(a => paidInRoll(a.id)).map(a => a.id).sort()).toEqual(cases.map(c => c.id).sort());
    const s = sheet({ abilities: learned('guardiao') });
    const done = confirmAbility(s, 'guardiao', { ...emptyAbilityForm, pick: '1' });
    expect([done.sheet.pe, done.description]).toEqual([5, 'Guardião · 1 PE · +0 Sobrecarga · Interceptar com PE']);
    const manual = { ...emptyAbilityForm, pick: 'manual', pe: 2, strain: 1 };
    expect(prepareAbility(s, 'guardiao', manual).ready).toBe(false);
    const agreed = confirmAbility(s, 'guardiao', { ...manual, note: 'Combinado' });
    expect([agreed.sheet.pe, agreed.sheet.overload, agreed.form.note]).toEqual([4, 1, '']);
  });
});

describe('conjuração e custo vazio', () => {
  it('sem custo, a carta e a manifestação não podem ser usadas', () => {
    const s = sheet({ cards: [card({ cost: null })], essence: { ...emptySheet().essence, suits: ['ataque'] } });
    expect(cardUse(s, s.cards[0])).toEqual({ usable: false, cost: null, errors: ['Falta o custo de Carta.'] });
    expect(cardUse(s, card({ cost: 0 }))).toEqual({ usable: true, cost: 0, errors: [] });
    expect(cardUse(s, card({ carried: false })).usable).toBe(false);
    expect(cardUse(s, card({ known: false })).usable).toBe(false);
    expect(manifestationUse(s, tech({ subtotal: null }))).toMatchObject({ usable: false, cost: null });
    expect(manifestationUse(s, tech())).toMatchObject({ usable: true, cost: 5 });
    const form = { ...emptyCast, cards: ['c'] };
    expect(prepareCast(s, tech(), form).ready).toBe(false);
    expect(() => confirmCast(s, tech(), form)).toThrow('Falta o custo de Carta.');
  });

  it('interrupção cobra metade para cima, e o saldo precisa cobrir o custo inteiro (Q27)', () => {
    const s = sheet({ pe: 8 });
    expect(confirmCast(s, tech(), emptyCast).sheet.pe).toBe(3);
    expect(confirmCast(s, tech(), { ...emptyCast, outcome: 'Falha' }).sheet.pe).toBe(3);
    const broken = confirmCast(s, tech(), { cards: ['sumiu'], awake: false, outcome: 'Interrupção' });
    expect(broken.sheet.pe).toBe(5);
    expect(broken.cast).toEqual({ id: 't', cardIds: [], awaken: false, interrupted: true });
    expect(prepareCast({ ...s, pe: 4 }, tech(), { ...emptyCast, outcome: 'Interrupção' })).toMatchObject({ affordable: false, ready: false });
  });

  it('só oferece efeitos conhecidos, até três, sem repetir os que não replicam', () => {
    const s = sheet({ essence: { ...emptySheet().essence, effects: ['dano', 'transmutacao'] } });
    const ids = (list: string[]) => addableEffects(s, tech({ effects: list })).map(e => e.id);
    expect(ids(['dano'])).toEqual(['dano', 'transmutacao']);
    expect(ids(['transmutacao'])).toEqual(['dano']);
    expect(ids(['dano', 'dano', 'dano'])).toEqual([]);
  });

  it('ajuste manual não passa do saldo nem do limite', () => {
    const s = sheet();
    expect(previewResource(s, 'pe', -7)).toBeNull();
    expect(previewResource(s, 'pe', -6)!.pe).toBe(0);
    expect(previewResource(s, 'pv', -99)!.pv).toBe(0);
    expect(previewResource(s, 'overload', 1_000_001)).toBeNull();
  });
});

describe('equipar', () => {
  it('uma armadura e um escudo por vez; armas não se excluem', () => {
    const items = [item('a', { kind: 'armor', equipped: true }), item('b', { kind: 'armor' }),
      item('c', { kind: 'shield', equipped: true }), item('d', { kind: 'weapon', equipped: true }), item('e', { kind: 'weapon' })];
    const inUse = (list: Item[]) => list.filter(x => x.equipped).map(x => x.id).join('');
    expect(inUse(editItem(items, 1, { equipped: true }))).toBe('bcd');
    expect(inUse(editItem(items, 4, { equipped: true }))).toBe('acde');
    expect(inUse(editItem(items, 0, { equipped: false }))).toBe('cd');
    expect(inUse(editItem(items, 1, { name: 'x' }))).toBe('acd');
    expect(inUse(items)).toBe('acd');
  });
  it('trocar o tipo tira de uso e apaga a categoria (Q71)', () => {
    const [x] = changeItemKind([item('a', { kind: 'armor', equipped: true, proficiency: 'protecao-2' })], 0, 'shield');
    expect(x).toMatchObject({ kind: 'shield', equipped: false, proficiency: '' });
    expect([proficiencyChoices('armor'), proficiencyChoices('shield')]).toEqual([['protecao-1', 'protecao-2'], ['protecao-1']]);
  });
});

describe('distribuir e vagas', () => {
  it('recalcula o Ser e limita cada valor aos pontos que restam', () => {
    const s = emptySheet();
    expect(setAttribute(s, 'vigor', 3).attributes).toMatchObject({ vigor: 3, ser: 2 });
    expect(attributeCeiling(s, 'vigor')).toBe(3);
    const spent = sheet({ attributes: { forca: 3, destreza: 2, vigor: 1, cognicao: 1, brio: 1, ser: 2 } });
    expect(attributeCeiling(spent, 'vigor')).toBe(2);
    expect([aspectCeiling(s, 'combate'), aspectCeiling(sheet(), 'criacao')]).toEqual([2, 0]);
  });

  it('refaz os aspectos de treinamento e mantém só o desempate que ainda vale (Q12)', () => {
    const s = sheet({ aspects: { combate: 2, defesa: 1, introspeccao: 1, manipulacao: 1, criacao: 0, adaptacao: 0 }, chosenAspects: ['combate', 'manipulacao'] });
    expect(trainingAspects(s)).toMatchObject({ fixed: ['combate'], tied: ['defesa', 'introspeccao', 'manipulacao'], selected: ['combate', 'manipulacao'], open: 1 });
    const { canToggle } = trainingAspects({ ...s, chosenAspects: ['combate', 'manipulacao', 'defesa'] });
    expect(['combate', 'defesa', 'introspeccao', 'criacao'].map(canToggle)).toEqual([false, true, false, false]);
    expect(setAspect(s, 'defesa', 2).chosenAspects).toEqual(['combate', 'defesa', 'manipulacao']);
    expect(setAspect(s, 'manipulacao', 0).chosenAspects).toEqual(['combate', 'defesa', 'introspeccao']);
  });

  // Combate, Defesa e Adaptação treinam. Cognição 1: 8 perícias ao todo.
  const eight = ['reflexos', 'atletismo', 'furtividade', 'medicina', 'percepcao', 'sobrevivencia', 'conjuracao', 'artes'];
  const fit = (ids: string[], extra: Partial<Sheet> = {}) => fitSkills(sheet({ skills: ids.map(id => skill(id)), ...extra }));
  it('encaixa em qualquer ordem, remanejando as já encaixadas', () => {
    for (const ids of [eight, [...eight].reverse(), [...eight.slice(4), ...eight.slice(0, 4)]]) {
      const r = fit(ids);
      expect(r.leftover).toEqual([]);
      expect(r.slots.map(x => [x.used, x.max])).toEqual([[1, 1], [1, 1], [5, 5], [1, 1]]);
      const s = sheet({ skills: r.skills });
      expect(sectionErrors(sheet({ skills: [] }), s, 'skills')).toEqual([]);
      expect(r.skills.find(x => x.id === 'conjuracao')!.source).toBe('combat');
      expect(r.skills.find(x => x.id === 'artes')!.source).toBe('free');
    }
  });
  it('aponta o que não cabe sem apagar, e conserva o grau', () => {
    const r = fit([...eight, 'religiao']);
    expect(r.leftover).toEqual(['religiao']);
    expect(r.skills).toHaveLength(9);
    expect(sectionErrors(sheet({ skills: [] }), sheet({ skills: r.skills }), 'skills')).not.toEqual([]);
    expect(fitSkills(sheet()).skills.map(x => x.grade)).toEqual([2, 2, 1]);
    // Cognição 3 abre mais duas vagas livres.
    expect(fit([...eight, 'religiao'], { attributes: { ...sheet().attributes, cognicao: 3 } }).leftover).toEqual([]);
  });
  it('diz se ainda cabe mais uma', () => {
    const s = sheet({ skills: eight.slice(0, 7).map(id => skill(id)) });
    expect([skillFits(s, 'artes'), skillFits(s, 'reflexos')]).toEqual([true, false]);
    expect(skillFits(sheet({ skills: eight.map(id => skill(id)) }), 'luta')).toBe(false);
  });
});

describe('parcelas', () => {
  it('as parcelas somam o número da ficha', () => {
    const s = sheet({
      items: [item('Colete', { kind: 'armor', equipped: true, defense: 4, penalty: 2, penaltyTarget: 'furtividade' })], defenseModifier: -1,
      conditions: [{ id: 'x', name: 'Foco', description: '', origin: '', target: 'furtividade', value: 3, duration: 'round', remaining: 1 }],
    });
    const c = calculate(s);
    expect([numberParts(s, 'pv').total, numberParts(s, 'pe').total, numberParts(s, 'defense').total]).toEqual([c.maxPv, c.maxPe, c.defense]);
    expect(numberParts(s, 'defense').parts.map(p => [p.name, p.value])).toEqual([['Base', 10], ['Destreza', 3], ['Colete', 4], ['Modificador de Defesa', -1]]);
    expect(numberParts(s, 'furtividade')).toMatchObject({ total: 1, parts: [{ name: 'Foco', value: 3 }, { name: 'Colete', value: -2 }] });
    expect(numberParts(s, 'artes')).toEqual({ total: 0, sum: 0, parts: [] });
    for (const id of ['pv', 'pe', 'defense', 'overload', 'dodge', 'block', 'movement', ...skills.map(x => x.id)])
      expect(numberParts(s, id).total).toBe(numberParts(s, id).parts.reduce((n, p) => n + p.value, 0));
  });
  it('mostra quando o valor para em zero', () => {
    const s = sheet({ adjustments: [{ target: 'pe', value: -20, reason: 'Maldição' }] });
    expect(numberParts(s, 'pe')).toMatchObject({ total: 0, sum: -14 });
  });
  it('escreve as fórmulas com os números da ficha', () => {
    const rows = formulas(sheet({ abilities: learned('limite-expandido') }));
    expect(rows.map(x => [x.id, x.total])).toEqual([['pv', 17], ['pe', 6], ['defense', 13], ['overload', 7], ['ser', 2]]);
    expect(rows[3].text).toBe('Destreza × 2 + Adaptação (1) − implantes · pp. 22–23');
    expect(formulas(emptySheet())[3].text).toBe('Atributo a escolher + Adaptação (0) − implantes · pp. 22–23');
  });
});

describe('sinal da Essência', () => {
  it('cada um dos 17 efeitos tem o seu', () => {
    const signs = effects.map(e => effectSign(e.id));
    expect(signs).not.toContain('padrao');
    expect(new Set([...signs, 'padrao'])).toEqual(new Set(essenceSigns));
    expect(effects.map(e => effectSign(e.name))).toEqual(signs);
  });
  it('usa o efeito principal na manifestação e o efeito primário nas cartas', () => {
    expect(manifestationSign(tech({ effects: ['protecao', 'dano'] }))).toBe('protecao');
    expect(manifestationSign(tech({ effects: [] }))).toBe('padrao');
    const written = (primaryEffect: string) => cardSign(sheet({ essence: { ...emptySheet().essence, primaryEffect } }));
    expect([written(' RECUPERACAO '), written('Cura'), written('')]).toEqual(['recuperacao', 'padrao', 'padrao']);
  });
  it('o pacote de regras não depende da interface', () => {
    const { dependencies } = JSON.parse(readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8'));
    expect(Object.keys(dependencies)).toEqual(['@rpg/catalog', '@rpg/schemas']);
  });
});
