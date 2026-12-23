import { describe, expect, it } from 'vitest';
import { sheetSchema, type Manifestation, type Sheet } from '@rpg/schemas';
import {
  abilityOptions, applyResources, calculate, castCost, castSpend, emptySheet, rollPlan, rollTotal,
  selectDice, startGame, succeeds, validateCreation, advanceRound,
} from './index';

// Um linha de teste para cada cenário das tabelas de docs/ficha-digital (plano, cálculos e rolagens).

function recruit(): Sheet {
  return {
    ...emptySheet(), name: 'Jade', player: 'Ana',
    attributes: { forca: 2, destreza: 2, vigor: 3, cognicao: 1, brio: 1, ser: 2 },
    aspects: { combate: 1, defesa: 2, adaptacao: 2, manipulacao: 0, criacao: 0, introspeccao: 0 },
    overloadAttribute: 'vigor',
    skills: [
      { id: 'luta', source: 'combat', grade: 2 }, { id: 'reflexos', source: 'defense', grade: 1 },
      { id: 'resistencia', source: 'aspect', grade: 1 }, { id: 'medicina', source: 'aspect', grade: 1 },
      { id: 'acrobacia', source: 'aspect', grade: 2 }, { id: 'atletismo', source: 'aspect', grade: 1 },
      { id: 'pontaria', source: 'aspect', grade: 1 }, { id: 'conjuracao', source: 'free', grade: 1 },
    ],
    abilities: [{ id: 'atualidade-marcial' }, { id: 'guardiao' }, { id: 'aclimatacao' }],
    trained: ['brancas', 'fogo'],
    essence: { concept: 'Luz', description: '', primaryForm: 'Feixes', primaryEffect: 'dano',
      forms: ['emanacao'], effects: ['dano', 'protecao'], suits: [] },
  };
}

// Vigor 3 e Brio 3 dão Ser 3, ou seja, 8 PE.
const withEightPe = (): Sheet => ({
  ...recruit(), attributes: { forca: 1, destreza: 1, vigor: 3, cognicao: 1, brio: 3, ser: 3 },
});

const tech: Manifestation = {
  id: 'solar', name: 'Clarão', description: '', form: 'emanacao', effects: ['dano'],
  time: 'padrao', range: 'curto', resolution: 'passive', complex: false,
  subtotal: 1, reason: '', damage: '',
};
const item = (extra: object) => ({
  id: 'x', name: 'Item', description: '', kind: 'item' as const, prepared: true,
  equipped: false, quantity: 1, spaces: 1, ...extra,
});

describe('plano.md · Exemplos para testar o desenho', () => {
  it('1 · Força 2, Destreza 2, Vigor 3, Cognição 1, Brio 1 e Ser calculado 2, sem equipamento: PV 17, PE 6, Defesa 12, esquiva +2, bloqueio 5', () => {
    const s = recruit();
    expect(validateCreation(s)).toEqual([]);
    expect(calculate(s)).toMatchObject({
      attributesLeft: 0, maxPv: 17, maxPe: 6, defense: 12, baseDefense: 12, dodge: 2, block: 5,
    });
  });

  it('2 · Vigor 3, Brio 3, Cognição 1 e Ser calculado 3: 8 PE pelo Ser, sem escolha de atributo', () => {
    const s = recruit();
    s.attributes = { forca: 1, destreza: 1, vigor: 3, cognicao: 1, brio: 3, ser: 1 };
    // Fichas da regra anterior podem trazer outro atributo salvo. Ele não conta mais.
    for (const saved of ['', 'brio', 'vigor', 'ser']) {
      expect(calculate({ ...s, peAttribute: saved }).maxPe).toBe(8);
      expect(validateCreation({ ...s, peAttribute: saved })).toEqual([]);
      expect(startGame({ ...s, peAttribute: saved })).toMatchObject({ pe: 8, peAttribute: 'ser' });
    }
  });

  it('3 · Combate 3, Defesa 3, demais em zero: inclui os dois e oferece os quatro empatados', () => {
    const s = recruit();
    Object.assign(s.aspects, { combate: 3, defesa: 3, adaptacao: 0 });
    const result = calculate(s);
    expect(result.requiredAspects).toEqual(['combate', 'defesa']);
    expect(result.optionalAspects.sort()).toEqual(['adaptacao', 'criacao', 'introspeccao', 'manipulacao']);
    expect(result.selectedAspects).toEqual(['combate', 'defesa']);
    s.chosenAspects = ['criacao'];
    expect(calculate(s).selectedAspects).toEqual(['combate', 'defesa', 'criacao']);
  });

  it('4 · Cognição 3 e Luta obrigatória: 10 perícias distintas (8 de grau 1, 2 de grau 2) e Luta não repete', () => {
    const s = recruit();
    s.attributes = { forca: 1, destreza: 1, vigor: 3, cognicao: 3, brio: 1, ser: 3 };
    s.skills.push({ id: 'artes', source: 'free', grade: 1 }, { id: 'engenharia', source: 'free', grade: 1 });
    expect(s.skills).toHaveLength(10);
    expect(new Set(s.skills.map(x => x.id)).size).toBe(10);
    expect(s.skills.filter(x => x.grade === 1)).toHaveLength(8);
    expect(s.skills.filter(x => x.grade === 2)).toHaveLength(2);
    expect(validateCreation(s)).toEqual([]);
    const repeated = { ...s, skills: [...s.skills.slice(0, -1), { id: 'luta', source: 'free' as const, grade: 1 as const }] };
    expect(sheetSchema.safeParse(repeated).success).toBe(false);
    expect(validateCreation(repeated).length).toBeGreaterThan(0);
  });

  it('5 · Combate e Adaptação: Acrobacia uma única vez e Destreza sugerida para Furtividade', () => {
    const s = recruit();
    const eligible = calculate(s).eligibleSkills;
    expect(eligible.filter(id => id === 'acrobacia')).toHaveLength(1);
    const furtive = rollPlan(s, 'furtividade', 'destreza');
    expect(furtive.dice[0].faces).toBe(20);
    // A tabela do livro não lista Furtividade; Q14 vincula Destreza.
    expect(calculate({ ...s, aspects: { ...s.aspects, combate: 2, adaptacao: 1, defesa: 2 } }).eligibleSkills)
      .toContain('furtividade');
  });

  it('6 · Vigor 3, Adaptação 2, Limite Expandido, sem implantes: 0 de 8; com um implante comum, limite 6', () => {
    const s = recruit();
    s.abilities = [{ id: 'limite-expandido' }];
    expect(s.overload).toBe(0);
    expect(calculate(s).maxOverload).toBe(8);
    s.implants.push({ id: 'i', name: 'Implante', cybernetic: false, days: 0, installed: true, description: '' });
    expect(calculate(s).maxOverload).toBe(6);
  });

  it('7 · Vigor 3, Adaptação 2, um implante e sem Limite Expandido: limite 3; ao acumular 4, 1 de excesso', () => {
    const s = recruit();
    s.abilities = [];
    s.implants.push({ id: 'i', name: 'Implante', cybernetic: false, days: 0, installed: true, description: '' });
    expect(calculate(s).maxOverload).toBe(3);
    expect(calculate(applyResources(s, { overload: 4 }))).toMatchObject({ maxOverload: 3, excess: 1 });
  });

  it('8 · Trocar armadura +2 por +3: Defesa de 14 para 15 sem somar as duas e PV inalterados', () => {
    const s = startGame(recruit());
    s.items = [
      item({ id: 'a', kind: 'armor', equipped: true, defense: 2 }),
      item({ id: 'b', kind: 'armor', defense: 3 }),
    ];
    expect(calculate(s).defense).toBe(14);
    s.items[0].equipped = false;
    s.items[1].equipped = true;
    expect(calculate(s).defense).toBe(15);
    s.items[0].equipped = true;
    expect(calculate(s).warnings).toContainEqual(expect.stringMatching(/apenas uma armadura/));
    expect(s.pv).toBe(17);
  });

  it('9 · Subtotal 2 PE, ação livre e alcance médio: 5 PE e, se passiva, DT 15', () => {
    const s = startGame(recruit());
    const t = { ...tech, subtotal: 2, reason: 'Mesa', time: 'livre', range: 'medio' };
    expect(castCost(s, t)).toMatchObject({ total: 5, dt: 15, errors: [] });
    expect(castCost(s, { ...t, resolution: 'direct' })).toMatchObject({ total: 5, dt: null });
  });

  it('10 · Técnica ativa prolongada de custo 5: interrupção custa 3 e falha após concluir custa 5', () => {
    const s = startGame(withEightPe());
    const t: Manifestation = { ...tech, subtotal: 7, reason: 'Mesa', time: 'duas-rodadas', resolution: 'direct', complex: true };
    const { total } = castCost(s, t);
    expect(total).toBe(5);
    expect(castSpend(total!, true)).toBe(3);
    expect(castSpend(total!, false)).toBe(5);
    expect(applyResources(s, { pe: -castSpend(total!, true) }).pe).toBe(5);
  });

  it('11 · Repetir Dano gratuitamente: a segunda aplicação ocupa outro espaço e um quarto efeito é impedido', () => {
    const s = startGame(recruit());
    const two = { ...tech, effects: ['dano', 'dano'] };
    expect(castCost(s, two)).toMatchObject({ total: 1, errors: [] });
    expect(two.effects.length).toBe(2);
    const three = { ...tech, effects: ['dano', 'dano', 'dano'] };
    expect(castCost(s, three).errors).toEqual([]);
    const four = { ...tech, effects: ['dano', 'dano', 'dano', 'dano'] };
    expect(castCost(s, four).total).toBeNull();
    expect(castCost(s, four).errors).toContainEqual(expect.stringMatching(/efeitos/));
    expect(sheetSchema.safeParse({ ...emptySheet(), manifestations: [four] }).success).toBe(false);
  });

  it('12 · Implantes Adaptados com cibernético de 7 e depois 8 dias: penalidade 2 no sétimo dia e 1 no oitavo', () => {
    const s = recruit();
    s.abilities = [{ id: 'implantes-adaptados' }];
    s.implants.push({ id: 'i', name: 'Olho', cybernetic: true, days: 7, installed: true, description: '' });
    const penalty = () => calculate(s).parts.filter(p => p.target === 'overload' && p.name === 'Olho').map(p => p.value);
    expect(penalty()).toEqual([-2]);
    s.implants[0].days = 8;
    expect(penalty()).toEqual([-1]);
  });
});

describe('calculos.md · Exemplos de teste com valores fictícios', () => {
  it('mover dois itens de um espaço para preparados com outro de três na mochila: 2, 3 e total 5, sem sobrecarga presumida', () => {
    const s = recruit();
    s.items = [
      item({ id: 'a', prepared: false }), item({ id: 'b', prepared: false }),
      item({ id: 'c', prepared: false, spaces: 3 }),
    ];
    s.items[0].prepared = true;
    s.items[1].prepared = true;
    const result = calculate(s);
    expect(result).toMatchObject({ prepared: 2, carried: 3, load: 5 });
    expect(s.capacity).toBeNull();
    expect(result.warnings).not.toContainEqual(expect.stringMatching(/capacidade/));
  });

  it('arma corpo a corpo 1d8 com Força 2, Destreza 3 e teste de Destreza: dano 1d8 + 3, uma única entrada e um único bônus', () => {
    const s = recruit();
    s.attributes.destreza = 3;
    s.items = [item({ id: 'w', kind: 'weapon', melee: true, equipped: true, skill: 'luta', attribute: 'destreza', damage: '1d8' })];
    const first = calculate(s);
    const reopened = calculate(sheetSchema.parse(JSON.parse(JSON.stringify(s))));
    for (const r of [first, reopened]) {
      expect(r.attacks).toHaveLength(1);
      expect(r.attacks[0]).toMatchObject({ damage: '1d8', damageBonus: 3 });
    }
    expect(calculate({ ...s, items: [{ ...s.items[0], attribute: 'forca' }] }).attacks[0].damageBonus).toBe(2);
    s.items[0].melee = false;
    expect(calculate(s).attacks[0].damageBonus).toBe(0);
  });

  it('Destreza 3, armadura +4, escudo +2 e efeito +2: 19, 21, 19 sem escudo e 17 ao encerrar', () => {
    const s = recruit();
    s.attributes.destreza = 3;
    s.attributes.forca = 1;
    s.items = [
      item({ id: 'a', kind: 'armor', equipped: true, defense: 4 }),
      item({ id: 's', kind: 'shield', equipped: true, defense: 2 }),
    ];
    expect(calculate(s).defense).toBe(19);
    s.conditions = [{ id: 'e', name: 'Bênção', origin: '', description: '', target: 'defense', value: 2, duration: 'round', remaining: 3 }];
    expect(calculate(s).defense).toBe(21);
    s.items[1].equipped = false;
    expect(calculate(s).defense).toBe(19);
    s.conditions = [];
    expect(calculate(s).defense).toBe(17);
  });

  it('limite 5, Implantes Adaptados e cibernéticos de 7 e 8 dias: limite 2; sem o mais recente, 4', () => {
    const s = recruit();
    s.abilities = [{ id: 'implantes-adaptados' }];
    expect(calculate(s).maxOverload).toBe(5);
    s.implants = [
      { id: 'a', name: 'A', cybernetic: true, days: 7, installed: true, description: '' },
      { id: 'b', name: 'B', cybernetic: true, days: 8, installed: true, description: '' },
    ];
    expect(calculate(s).maxOverload).toBe(2);
    s.implants[1].installed = false;
    expect(calculate(s).maxOverload).toBe(3);
    s.implants = [s.implants[1], s.implants[0]];
    s.implants[0].installed = true;
    s.implants[1].installed = false;
    expect(calculate(s).maxOverload).toBe(4);
  });

  it('saldo 0, entrada de 50 e saída de 12: saldo 38 e duas movimentações', () => {
    const s = startGame(recruit());
    expect(s.money).toBe(0);
    const after = applyResources(applyResources(s, { money: 50 }), { money: -12 });
    expect(after.money).toBe(38);
    expect(() => applyResources(after, { money: -39 })).toThrow();
  });
});

describe('calculos.md · Casos para a implementação de conjuração', () => {
  const s = startGame(withEightPe());
  it('subtotal 1, ação padrão e alcance curto: 1 PE', () => {
    expect(castCost(s, tech)).toMatchObject({ total: 1, errors: [] });
  });
  it('subtotal 2, ação livre e alcance médio: 5 PE e DT 15 se passiva', () => {
    expect(castCost(s, { ...tech, subtotal: 2, reason: 'Mesa', time: 'livre', range: 'medio' })).toMatchObject({ total: 5, dt: 15 });
  });
  it('técnica ativa complexa prolongada, subtotal 1, duas rodadas e curto: 1 − 2 + 0 vira 1 pelo piso', () => {
    const t: Manifestation = { ...tech, time: 'duas-rodadas', resolution: 'direct', complex: true };
    expect(castCost(s, t)).toMatchObject({ total: 1, time: -2, range: 0 });
  });
  it('manifestação passiva prolongada é impedida', () => {
    const t: Manifestation = { ...tech, time: 'duas-rodadas', complex: true };
    expect(castCost(s, t).total).toBeNull();
    expect(castCost(s, t).errors).toContainEqual(expect.stringMatching(/prolongada/));
    expect(castCost(s, { ...t, resolution: 'direct', complex: false }).total).toBeNull();
  });
  it('8 PE e técnica ativa prolongada de 5 PE: interrupção deixa 5, conclusão deixa 3, fechar a prévia deixa 8', () => {
    const t: Manifestation = { ...tech, subtotal: 7, reason: 'Mesa', time: 'duas-rodadas', resolution: 'direct', complex: true };
    expect(s.pe).toBe(8);
    const cost = castCost(s, t).total!;
    expect(cost).toBe(5);
    expect(s.pe).toBe(8);
    expect(applyResources(s, { pe: -castSpend(cost, true) }).pe).toBe(5);
    expect(applyResources(s, { pe: -castSpend(cost, false) }).pe).toBe(3);
  });
  it('repetição paga com preço ausente: indica a parcela faltante e aceita o valor informado', () => {
    const t = { ...tech, effects: ['protecao', 'protecao'], subtotal: 1 };
    const missing = castCost(s, t);
    expect(missing.total).toBeNull();
    expect(missing.errors).toContainEqual('Falta o custo de replicação de Proteção.');
    expect(castCost(s, { ...t, subtotal: 3 })).toMatchObject({ total: 3, errors: [] });
  });
});

describe('rolagens.md · Cenários para a implementação', () => {
  it('Destreza 3 e Reflexos grau 2 com 12, 5, 3 e 6: prévia 18, e ao trocar o 6 pelo 5, 17', () => {
    const s = recruit();
    s.attributes.destreza = 3;
    s.skills[1].grade = 2;
    const plan = rollPlan(s, 'reflexos', 'destreza');
    expect(plan.dice.map(d => d.faces)).toEqual([20, 6, 4, 6]);
    expect(rollTotal(plan, [12, 5, 3, 6])).toBe(18);
    expect(rollTotal(plan, [12, 5, 3, 6], [0, 1])).toBe(17);
  });
  it('mesmo teste em esquiva ativa com Esquiva Instintiva: d20 e mais dois dados, 12 + 6 + 5 = 23', () => {
    const s = recruit();
    s.attributes.destreza = 3;
    s.skills[1].grade = 2;
    s.abilities = [{ id: 'esquiva-instintiva' }];
    const plan = rollPlan(s, 'reflexos', 'destreza', { activeDefense: true, defenseAbility: true });
    expect(plan.keep).toBe(3);
    expect(rollTotal(plan, [12, 5, 3, 6])).toBe(23);
  });
  it('perícia destreinada com atributo 1: apenas o d20', () => {
    const s = recruit();
    const plan = rollPlan(s, 'artes', 'brio');
    expect(plan.dice).toHaveLength(1);
    expect(plan.keep).toBe(1);
  });
  it('4 PE: cancelar conserva 4, confirmar uma vez deixa 1', () => {
    const s = { ...startGame(recruit()), pe: 4 };
    const preview = castCost(s, { ...tech, subtotal: 3, reason: 'Mesa' });
    expect(preview.total).toBe(3);
    expect(s.pe).toBe(4);
    expect(applyResources(s, { pe: -3 }).pe).toBe(1);
  });
  it('sobrecarga 3 com limite 3 e uma rerrolagem: 4 de 3, 1 de excesso', () => {
    const s = recruit();
    s.abilities = [];
    s.aspects.adaptacao = 0;
    expect(calculate(s).maxOverload).toBe(3);
    const next = applyResources({ ...s, overload: 3 }, { overload: 1 });
    expect(next.overload).toBe(4);
    expect(calculate(next)).toMatchObject({ maxOverload: 3, excess: 1 });
  });
  it('empates: ataque contra Defesa Passiva acerta, trajetória falha e efeito direto não resiste', () => {
    expect([succeeds('attack', 14, 14), succeeds('trajectory', 14, 14), succeeds('trajectory', 15, 14)])
      .toEqual([true, false, true]);
    expect([succeeds('direct', 14, 14), succeeds('direct', 14, 15)]).toEqual([true, false]);
  });
  it('avança uma rodada e encerra o efeito', () => {
    const s = recruit();
    s.conditions = [{ id: 'e', name: 'Efeito', origin: '', description: '', target: 'defense', value: 2, duration: 'round', remaining: 1 }];
    expect(calculate(s).defense).toBe(14);
    const next = advanceRound(s);
    expect(next.round).toBe(2);
    expect(calculate(next).defense).toBe(12);
  });
});

describe('Defeitos corrigidos', () => {
  const kept = (grade: number, opts = {}) => {
    const s = recruit();
    s.attributes.vigor = 3;
    s.skills = [{ id: 'resistencia', source: 'defense', grade: grade as 1 }];
    const plan = rollPlan(s, 'resistencia', 'vigor', opts);
    return plan.keep;
  };

  it('p. 16 · dados mantidos crescem com o grau: 1 nos graus 1–2, 2 nos 3–5 e 3 nos 6–8, além do d20', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(g => kept(g))).toEqual([2, 2, 3, 3, 3, 4, 4, 4]);
    expect(kept(0)).toBe(2);
    expect(kept(3, { extraKeep: 1 })).toBe(4);
  });

  it('p. 16 · a seleção dos dados respeita o limite do grau', () => {
    const s = recruit();
    s.skills = [{ id: 'resistencia', source: 'defense', grade: 3 as 1 }];
    const plan = rollPlan(s, 'resistencia', 'vigor');
    expect(plan.dice.map(d => d.faces)).toEqual([20, 6, 6, 6]);
    expect(selectDice(plan, [10, 1, 5, 6])).toEqual([0, 3, 2]);
    expect(rollTotal(plan, [10, 1, 5, 6])).toBe(21);
  });

  it('p. 33 · Forçar Limites oferece rerrolagem e aumento com a Sobrecarga correspondente', () => {
    const s = recruit();
    expect(abilityOptions(s, 'forcar-limites')).toEqual([]);
    s.abilities = [{ id: 'forcar-limites' }];
    const options = abilityOptions(s, 'forcar-limites');
    expect(options.map(o => o.overload)).toEqual([1, 1, 2]);
    expect(options.every(o => o.pe === 0)).toBe(true);
  });

  it('p. 28 · as três técnicas de Combate 1 oferecem a regra atualizada em 23/12/2026', () => {
    const s = recruit();
    s.abilities = [{ id: 'atualidade-marcial' }, { id: 'atualidade-com-armas-brancas' }, { id: 'atualidade-com-armas-de-fogo' }];
    expect(abilityOptions(s, 'atualidade-marcial')).toHaveLength(1);
    expect(abilityOptions(s, 'atualidade-com-armas-brancas')[0].name).toMatch(/Rerrolar um dado de perícia/);
    expect(abilityOptions(s, 'atualidade-com-armas-de-fogo')[0].name).toMatch(/ação de movimento/);
  });

  it('p. 31 e 32 · Análise e Projeto são ativadas e aparecem nas opções', () => {
    const s = recruit();
    s.abilities = [{ id: 'analise' }, { id: 'projeto' }];
    expect(abilityOptions(s, 'analise')[0].name).toMatch(/Tática/);
    expect(abilityOptions(s, 'projeto')[0].name).toMatch(/projeto/i);
  });
});
