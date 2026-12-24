import { describe, expect, it } from 'vitest';
import { abilities, aspects, attributes, effects, forms, skills } from '@rpg/catalog';
import { sheetSchema, type Manifestation, type Sheet } from '@rpg/schemas';
import {
  abilityOptions, advanceRound, advanceScene, applyResources, calculate, castCost, castSpend, emptySheet,
  rollPlan, rollTotal, selectDice, startGame, succeeds, validateCreation,
} from './index';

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
  time: 'livre', range: 'medio', resolution: 'passive', complex: false,
  subtotal: 2, reason: 'Definido para esta mesa', damage: '',
};

describe('Catálogo do primeiro playtest', () => {
  it('tem identificadores distintos, texto e referências de página', () => {
    for (const [data, size] of [
      [aspects, 6], [attributes, 6], [skills, 26], [abilities, 36], [effects, 17], [forms, 5],
    ] as const) {
      expect(data.length).toBe(size);
      expect(new Set(data.map(x => x.id)).size).toBe(size);
      expect(data.every(x => x.description && x.name && x.page)).toBe(true);
    }
    expect(skills.find(x => x.id === 'acrobacia')?.aspects).toEqual(['combate', 'adaptacao']);
    expect(skills.find(x => x.id === 'furtividade')?.attributes).toEqual(['destreza']);
    expect(skills.every(x => x.attributes.length && x.aspects.length)).toBe(true);
    for (const a of aspects) {
      const group = abilities.filter(x => x.aspect === a.id);
      expect(group.map(x => x.level).sort()).toEqual([1, 1, 1, 2, 2, 3]);
    }
  });
});

describe('Rascunho e criação', () => {
  it('distingue incompleto de malformado e não aceita identificadores desconhecidos', () => {
    const s = emptySheet();
    expect(sheetSchema.parse(s)).toEqual(s);
    expect(() => startGame(s)).toThrow();
    for (const patch of [
      { level: 2 }, { id: 'remoto' }, { pv: -1 }, { attributes: {} },
      { attributes: { ...s.attributes, vigor: 4 } }, { aspects: { ...s.aspects, falso: 0 } },
      { abilities: [{ id: 'falsa' }] }, { skills: [recruit().skills[0], recruit().skills[0]] },
      { manifestations: [{ ...tech, effects: Array(4).fill('dano') }] },
    ]) expect(sheetSchema.safeParse({ ...s, ...patch }).success).toBe(false);
  });

  it('inicializa saldos e escolhas inequívocas sem alterar o rascunho', () => {
    const s = recruit();
    expect(validateCreation(s)).toEqual([]);
    const character = startGame(s);
    expect(character).toMatchObject({ pv: 17, pe: 6, overload: 0, peAttribute: 'ser' });
    expect(character.chosenAspects).toHaveLength(3);
    expect(s.pv).toBe(0);
    expect(calculate(character)).toMatchObject({
      attributesLeft: 0, aspectsLeft: 0, maxPv: 17, maxPe: 6, maxOverload: 5,
      defense: 12, dodge: 2, block: 5, movement: 6,
    });
  });

  it('dá 4 pontos de atributo e não conta o Ser (regra atualizada em 21/12/2026)', () => {
    const s = recruit();
    expect(calculate(emptySheet())).toMatchObject({ attributesLeft: 4, attributes: { ser: 1 } });
    s.attributes.forca = 3;
    expect(calculate(s).attributesLeft).toBe(-1);
    expect(validateCreation(s)).toEqual(['Distribua exatamente 4 pontos de atributo.']);
  });

  it('calcula o Ser pela média de Brio, Cognição e maior físico, ignorando o valor salvo', () => {
    const ser = (forca: number, destreza: number, vigor: number, cognicao: number, brio: number) =>
      calculate({ ...recruit(), attributes: { forca, destreza, vigor, cognicao, brio, ser: 3 } }).attributes.ser;
    expect(ser(1, 1, 3, 1, 1)).toBe(2); // 5/3
    expect(ser(2, 1, 1, 2, 2)).toBe(2);
    expect(ser(1, 3, 1, 2, 2)).toBe(3); // 7/3
    expect(ser(3, 1, 1, 2, 3)).toBe(3); // 8/3
    expect(ser(3, 1, 1, 3, 3)).toBe(3);
    const s = { ...recruit(), attributes: { forca: 3, destreza: 1, vigor: 1, cognicao: 3, brio: 1, ser: 1 } };
    expect(calculate(s)).toMatchObject({ maxPe: 8 });
    expect(rollPlan(s, 'misticismo', 'ser').dice.map(d => d.faces)).toEqual([20, 6]);
    s.skills.push({ id: 'artes', source: 'free', grade: 1 }, { id: 'engenharia', source: 'free', grade: 1 });
    expect(startGame(s).attributes.ser).toBe(3);
  });

  it('exige 5 pontos de aspecto com máximo 2 (regra atualizada em 18/12/2026)', () => {
    const errors = (aspects: object) => validateCreation({ ...recruit(), aspects: { ...recruit().aspects, ...aspects } })
      .filter(e => /pontos/.test(e));
    expect(errors({})).toEqual([]);
    expect(errors({ combate: 0 })).toEqual(['Distribua exatamente 5 pontos de aspecto.']);
    expect(errors({ combate: 2 })).toEqual(['Distribua exatamente 5 pontos de aspecto.']);
    expect(errors({ defesa: 3, combate: 0 })).toEqual(['Reduza Defesa para no máximo 2 pontos.']);
    // Um rascunho da regra antiga ainda abre e pode ser corrigido.
    const old = { ...recruit(), aspects: { ...recruit().aspects, defesa: 3 } };
    expect(sheetSchema.safeParse(old).success).toBe(true);
    expect(calculate(old).aspectsLeft).toBe(-1);
  });

  it('permite transportar o dobro da Introspecção em cartas (regra atualizada em 18/12/2026)', () => {
    const s = recruit();
    Object.assign(s.aspects, { adaptacao: 1, introspeccao: 1 });
    s.essence.suits = ['ataque'];
    const card = (id: string, known = false) => ({ id, name: id, cost: 2, description: '', known, carried: true, suit: 'ataque' as const });
    const limit = /cartas/;
    s.cards = [card('a', true), card('b')];
    expect(calculate(s)).toMatchObject({ maxCards: 1, maxCarried: 2 });
    expect(validateCreation(s).filter(e => limit.test(e))).toEqual([]);
    s.cards.push(card('c'));
    expect(validateCreation(s).filter(e => limit.test(e))).toEqual(['O número de cartas transportadas supera o dobro da Introspecção.']);
    s.aspects.introspeccao = 0;
    expect(calculate(s).maxCarried).toBe(0);
  });

  it('preserva desempates entre os aspectos de mesmo valor', () => {
    const s = recruit();
    s.attributes.vigor = 2;
    s.attributes.brio = 2;
    Object.assign(s.aspects, { combate: 1, defesa: 2, adaptacao: 1, criacao: 1 });
    expect(calculate(s)).toMatchObject({ maxPe: 6, requiredAspects: ['defesa'] });
    expect(calculate(s).optionalAspects).toEqual(['combate', 'criacao', 'adaptacao']);
    expect(validateCreation(s)).toContain('Escolha os três maiores aspectos e confira o desempate.');
    s.chosenAspects = ['combate', 'adaptacao'];
    expect(startGame(s).chosenAspects.sort()).toEqual(['adaptacao', 'combate', 'defesa']);
  });

  it('exige cinco vagas dos aspectos, livres por Cognição e exatamente duas especializações', () => {
    const s = recruit();
    Object.assign(s.attributes, { cognicao: 3, forca: 1, destreza: 1 });
    expect(validateCreation(s)).toContainEqual(expect.stringMatching(/Cognição/));
    s.skills.push({ id: 'artes', source: 'free', grade: 1 }, { id: 'engenharia', source: 'free', grade: 1 });
    expect(validateCreation(s)).toEqual([]);
    s.skills[3].id = 'misticismo';
    s.skills[7].grade = 2;
    expect(validateCreation(s)).toHaveLength(2);
  });

  it('verifica treino, kit, repetição e nível das habilidades', () => {
    const s = recruit();
    s.abilities = [{id:'primeiro-socorros'}, {id:'guardiao'}, {id:'guardiao'}];
    expect(validateCreation(s)).toHaveLength(2);
    s.abilities[2] = {id:'incansavel'};
    s.items.push({ id:'kit', name:'Kit', description:'', kind:'kit', prepared:true, equipped:false, quantity:1, spaces:1 });
    expect(validateCreation(s)).toEqual(['Aspecto insuficiente para Incansável.']);
    s.abilities[2] = {id:'bloqueio-firme'};
    expect(validateCreation(s)).toEqual([]);
  });
});

describe('Edição de uma ficha pronta', () => {
  it('mantém dano, PE gastos, Sobrecarga e rodada, e segue os máximos novos', () => {
    const played = { ...startGame(withEightPe()), pv: 10, pe: 5, overload: 2, round: 4 };
    const edited = { ...played, attributes: { ...played.attributes, forca: 3, vigor: 2, brio: 2 } };
    // PV 17 → 13 com 7 de dano; PE 8 → 6 com 3 gastos.
    expect(startGame(edited, played)).toMatchObject({ pv: 6, pe: 3, overload: 2, round: 4 });
    expect(startGame(edited, { ...played, pv: 1 }).pv).toBe(0);
    expect(startGame(edited, { ...played, pv: 17, pe: 12 })).toMatchObject({ pv: 13, pe: 6 });
  });
});

describe('Modificadores e sessão', () => {
  it('oferece somente opções adquiridas e mostra o custo de cada alternativa', () => {
    const s = recruit();
    expect(abilityOptions(s, 'guardiao').map(x => x.pe)).toEqual([0, 1]);
    expect(abilityOptions(s, 'estrategista')).toEqual([]);
    s.abilities = [{ id: 'estrategista' }, { id: 'modulador' }];
    expect(abilityOptions(s, 'estrategista').map(x => x.overload)).toEqual([0, 1, 2, 3]);
    expect(abilityOptions(s, 'modulador')).toEqual([]);
    expect(abilityOptions(s, 'modulador', 3)[0].pe).toBe(4);
  });

  it('soma o modificador de Defesa, positivo ou negativo, sem mexer na base, na esquiva ou no bloqueio', () => {
    const s = recruit(), before = calculate(s);
    expect(s.defenseModifier).toBeUndefined();
    expect(before.parts.some(p => p.name === 'Modificador de Defesa')).toBe(false);
    s.items.push({ id:'a', name:'Armadura', kind:'armor', quantity:1, prepared:true, equipped:true, description:'', spaces:1, defense:2 });
    for (const [value, total] of [[3, 17], [-2, 12], [0, 14]]) {
      const c = calculate({ ...s, defenseModifier: value });
      expect(c).toMatchObject({ defense: total, baseDefense: before.baseDefense, dodge: before.dodge, block: before.block });
    }
    expect(validateCreation({ ...recruit(), defenseModifier: 3 })).toEqual(validateCreation(recruit()));
  });

  it('só aplica ajustes justificados e separa modificadores de defesa e perícia', () => {
    const s = recruit();
    s.items.push({
      id:'a', name:'Armadura', kind:'armor', quantity:1, prepared:true, equipped:true, description:'',
      spaces:null, defense:3, penalty:2, penaltyTarget:'furtividade',
    });
    s.adjustments = [{target:'defense', value:1, reason:'Escudo de luz'}, {target:'defense', value:3, reason:''}];
    expect(calculate(s).defense).toBe(16);
    expect(rollPlan(s, 'furtividade', 'destreza').bonus).toBe(-2);
    expect(validateCreation(s)).toContainEqual(expect.stringMatching(/motivo/));
    expect(calculate(s).warnings).toContainEqual(expect.stringMatching(/parcial/));
  });

  it('distingue média da maior face e ausência de treinamento', () => {
    const s = recruit();
    s.skills[1].grade = 2;
    s.skills[2].grade = 2;
    expect(calculate(s)).toMatchObject({ dodge: 3, block: 6 });
    s.abilities = [{id:'bloqueio-firme'}, {id:'esquiva-instintiva'}];
    expect(calculate(s)).toMatchObject({ dodge: 3, dodgeBoosted: 5, block: 6, blockBoosted: 8 });
    s.skills = [];
    expect(calculate(s)).toMatchObject({ dodge: 0, block: 3 });
    expect(calculate(s).warnings).toHaveLength(2);
  });

  it('aplica Limite Expandido e avalia os dias de cada implante instalado', () => {
    const s = recruit();
    s.abilities = [{id:'limite-expandido'}, {id:'implantes-adaptados'}];
    expect(calculate(s).maxOverload).toBe(8);
    s.implants.push({id:'i',name:'Olho',cybernetic:true,days:7,installed:true,description:''});
    expect(calculate(s).maxOverload).toBe(6);
    s.implants[0].days++;
    expect(calculate(s).maxOverload).toBe(7);
    s.implants[0].cybernetic = false;
    s.abilities = [];
    expect(calculate(applyResources(s, { overload: 4 }))).toMatchObject({ maxOverload: 3, excess: 1 });
  });

  it('soma carga, aplica equipamento ativo, força no dano e efeitos com duração', () => {
    const s = startGame(recruit());
    const first = {id:'c',name:'Colete',description:'',prepared:true,equipped:true,quantity:1,spaces:2};
    s.items = [
      { ...first, kind:'armor', defense:2 }, { ...first, id:'b', kind:'armor', defense:3, equipped:false },
      { ...first, id:'a', kind:'weapon', melee:true, attribute:'forca', quantity:2, prepared:false },
    ];
    expect(calculate(s)).toMatchObject({ load:8, prepared:4, carried:4, defense:14, attacks:[{ damageBonus:2 }] });
    s.items[0].equipped = false;
    s.items[1].equipped = true;
    expect(calculate(s).defense).toBe(15);
    const buff = {id:'bonus',name:'Escudo',origin:'Magia',description:'',target:'defense',value:2,remaining:1};
    s.conditions = [{ ...buff, duration:'round' }, { ...buff, id:'bonus2', duration:'scene' }];
    expect(calculate(s).defense).toBe(19);
    expect(calculate(advanceRound(s)).defense).toBe(17);
    expect(calculate(advanceScene(advanceRound(s))).defense).toBe(15);
    expect(s.pv).toBe(17);
  });

  it('limita cura e gastos sem alterar o estado anterior', () => {
    const s = startGame(withEightPe());
    expect(() => applyResources(s, {pe:-9})).toThrow();
    const next = applyResources(s, {pe:-8,pv:-18,money:50});
    expect(applyResources(next, {money:-12,pv:25})).toMatchObject({money:38,pv:17,pe:0});
    expect(next.pv).toBe(0);
    expect(s.pe).toBe(8);
  });
});
describe('Dados e conjuração', () => {
  it('pré-seleciona os maiores valores e mantém o d20 na revisão', () => {
    const s = recruit();
    s.attributes.destreza = 3;
    s.skills[1].grade = 2;
    s.abilities = [{id:'esquiva-instintiva'}];
    const plan = rollPlan(s, 'reflexos', 'destreza');
    const values = [12,5,3,6];
    expect(plan.dice.map(x => x.faces)).toEqual([20,6,4,6]);
    expect(selectDice(plan, values)).toEqual([0,3]);
    expect(rollTotal(plan, values)).toBe(18);
    expect(rollTotal(plan, values, [0,1])).toBe(17);
    expect(() => rollTotal(plan, values, [1,3])).toThrow();
    expect(() => rollTotal(plan, [12,5,6,6])).toThrow();
    expect(rollTotal(rollPlan(s, 'reflexos', 'destreza', {activeDefense:true, defenseAbility:true}), values)).toBe(23);
    expect(rollPlan(s, 'artes', 'brio').dice).toHaveLength(1);
  });

  it('aumenta e mantém o dado do atributo escolhido, mesmo sendo menor', () => {
    const s = recruit();
    const plan = rollPlan(s, 'resistencia', 'vigor', { boost:2, keepAttribute:true });
    expect(plan.dice.map(d => d.faces)).toEqual([20,10,4,4]);
    expect(rollTotal(plan, [5,1,4,3])).toBe(10);
    expect(rollPlan(s, 'reflexos', 'destreza', { boost:2, keepAttribute:true }).keep).toBe(2);
    expect(rollPlan(s, 'resistencia', 'vigor', { extraKeep:10 }).keep).toBe(4);
  });

  it('aplica os desempates das páginas 19 e 52', () => {
    expect(succeeds('attack',14,14)).toBe(true);
    expect(succeeds('trajectory',14,14)).toBe(false);
    expect(succeeds('direct',14,14)).toBe(true);
    expect(succeeds('direct',14,15)).toBe(false);
  });

  it('calcula tempo, alcance, DT e piso de 1 PE sem descontar na prévia', () => {
    const s = startGame(withEightPe());
    expect(castCost(s, tech)).toMatchObject({ total:5, dt:15, time:2, range:1 });
    expect(castCost(s, { ...tech, time:'duas-rodadas' }).total).toBeNull();
    const active: Manifestation = { ...tech, time:'duas-rodadas', range:'curto', resolution:'direct', complex:true };
    expect(castCost(s, { ...active, subtotal:1 })).toMatchObject({ total:1, dt:null });
    expect(castCost(s, { ...active, subtotal:7 }).total).toBe(5);
    expect(applyResources(s,{ pe:-castSpend(5,true) }).pe).toBe(5);
    expect(applyResources(s,{ pe:-castSpend(5,false) }).pe).toBe(3);
    expect(s.pe).toBe(8);
  });

  it('permite sete técnicas e não confunde gratuidade com ausência de preço', () => {
    const s = recruit();
    s.manifestations = Array.from({length:7}, (_,i) => ({ ...tech, id:String(i), effects:['dano','dano'] }));
    expect(validateCreation(s)).toEqual([]);
    expect(castCost(s, { ...tech, effects:['protecao','protecao'], subtotal:null }).total).toBeNull();
    expect(castCost(s, { ...tech, effects:['percepcao','percepcao'] }).total).toBeNull();
    expect(castCost(s, { ...tech, effects:['dano','dano'], subtotal:1 }).total).toBe(4);
  });

  it('contabiliza aquisições repetidas e cobra Versatilidade uma vez por carta', () => {
    const s = recruit();
    s.aspects.introspeccao = 2;
    s.abilities = [{id:'dominio-aprimorado'}, {id:'dominio-aprimorado'}, {id:'versatilidade'}];
    s.cards = [{ id:'x', name:'Onda', cost:2, description:'', known:false, carried:true, suit:'ataque' }];
    expect(calculate(s)).toMatchObject({maxCards:2,maxCarried:4});
    expect(castCost(s,tech,['x']).total).toBe(9);
    s.essence.suits = ['ataque'];
    expect(castCost(s,tech,['x']).total).toBe(8);
    expect(castCost(s,tech,['x','x']).total).toBeNull();
    s.abilities = [];
    expect(castCost(s,tech,['x']).total).toBeNull();
  });
});
