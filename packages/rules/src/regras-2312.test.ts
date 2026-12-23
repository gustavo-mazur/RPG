import { describe, expect, it } from 'vitest';
import { abilities, proficiencies } from '@rpg/catalog';
import { sheetSchema, type Item, type Sheet } from '@rpg/schemas';
import {
  abilityOptions, calculate, creationIssues, emptySheet, lacksProficiency, rollPlan, type RollOptions,
} from './index';

// Regras de 23/12/2026 (Q63–Q73): docs/ficha-digital/mudancas-habilidades.md.

const sheet = (patch: Partial<Sheet> = {}): Sheet => ({ ...emptySheet(), ...patch });
const ability = (id: string) => abilities.find(a => a.id === id)!;
const skill = (id: string, grade: 1 | 2): Sheet['skills'][number] => ({ id, source: 'free', grade });

const luta2 = sheet({ skills: [skill('luta', 2)] });
const defense = {
  attributes: { forca: 1, destreza: 1, vigor: 3, cognicao: 1, brio: 1, ser: 2 },
  skills: [skill('reflexos', 2), skill('resistencia', 2)],
};
const defensor = sheet({ ...defense, abilities: [{ id: 'bloqueio-firme' }, { id: 'esquiva-instintiva' }] });
const semHabilidade = sheet(defense);
const guarda = sheet({ abilities: [{ id: 'guardiao' }] });
const base = sheet();
const comDominio = sheet({
  aspects: { ...base.aspects, introspeccao: 2 }, abilities: [{ id: 'dominio-aprimorado' }],
});

const pronto: Sheet = sheet({
  name: 'Jade',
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
  essence: {
    concept: 'Luz', description: '', primaryForm: 'Feixes', primaryEffect: 'dano',
    forms: ['emanacao'], effects: ['dano', 'protecao'], suits: [],
  },
  trained: ['fogo', 'brancas'],
});
const seisEfeitos = ['dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao', 'construcao'];
const semProficiencia = (s: Sheet) => calculate(s).warnings.filter(w => w.includes('proficiência'));
const messages = (s: Sheet, playing = false) => creationIssues(s, playing).map(i => i.message);
const arma: Item = {
  id: 'w', name: 'Pistola', description: '', kind: 'weapon', prepared: true, equipped: true, quantity: 1, spaces: 1,
};

describe('Habilidades · nomes, níveis e custos', () => {
  it('usa os nomes e níveis novos sem trocar os identificadores', () => {
    expect(ability('atualidade-marcial').name).toBe('Artes Marciais');
    expect(ability('atualidade-com-armas-brancas').name).toBe('Acuidade com Armas Brancas');
    expect(ability('atualidade-com-armas-de-fogo').name).toBe('Precisão Aumentada');
    expect(ability('golpe-poderoso').name).toBe('Ataque Poderoso');
    expect(ability('eficiencia').level).toBe(2);
    expect(ability('guardiao').level).toBe(2);
    expect(ability('dominio-aprimorado')).toMatchObject({ level: 1, repeatable: false });
  });

  it('cobra os custos novos', () => {
    expect(abilityOptions(guarda, 'guardiao').map(o => o.pe)).toEqual([0, 1]);
    expect(abilityOptions(defensor, 'bloqueio-firme').map(o => o.pe)).toEqual([1]);
    expect(abilityOptions(defensor, 'esquiva-instintiva').map(o => o.pe)).toEqual([1]);
  });
});

describe('Dados de perícia', () => {
  const faces = (o: RollOptions, s = luta2) =>
    rollPlan(s, 'luta', 'forca', o).dice.filter(d => d.source === 'Perícia').map(d => d.faces);

  it('retira o menor dado e sobe o menor dos que restam', () => {
    expect(faces({ removeSmallest: true })).toEqual([6]);
    expect(faces({ raiseSmallest: true }).sort()).toEqual([6, 6]);
    expect(faces({ removeLargest: true, raiseSmallest: true })).toEqual([6]);
  });

  it('não passa de d12 e não cria dado para quem não tem treinamento', () => {
    expect(faces({ removeLargest: true, raiseSmallest: true }, sheet({ skills: [{ id: 'luta', source: 'free', grade: 8 as 2 }] })))
      .toEqual([12]);
    expect(faces({ raiseSmallest: true }, sheet())).toEqual([]);
  });
});

describe('Defesa com reação e PE', () => {
  it('mostra o valor comum e, à parte, o valor com a habilidade', () => {
    expect(calculate(defensor)).toMatchObject({ dodge: 3, dodgeBoosted: 5, block: 6, blockBoosted: 8 });
    expect(calculate(semHabilidade)).toMatchObject({ dodge: 3, dodgeBoosted: null, blockBoosted: null });
  });

  it('sem treinamento, não há valor com a habilidade e o aviso continua', () => {
    const c = calculate(sheet({ abilities: [{ id: 'esquiva-instintiva' }] }));
    expect(c).toMatchObject({ dodge: 0, dodgeBoosted: null });
    expect(c.warnings).toContain('Esquiva Instintiva sem treinamento. A média dos dados está indefinida.');
  });

  it('só mantém o dado a mais quando a habilidade é usada', () => {
    expect(rollPlan(defensor, 'reflexos', 'destreza', { activeDefense: true }).applied).toEqual([]);
    expect(rollPlan(defensor, 'reflexos', 'destreza', { activeDefense: true, defenseAbility: true }).applied)
      .toEqual(['Esquiva Instintiva']);
    expect(rollPlan(defensor, 'resistencia', 'vigor', { activeDefense: true, defenseAbility: true }).applied)
      .toEqual(['Bloqueio Firme']);
    expect(rollPlan(defensor, 'reflexos', 'destreza', { defenseAbility: true }).applied).toEqual([]);
  });
});

describe('Efeitos conhecidos e cartas', () => {
  it('limita os efeitos a 5, ou 7 com Domínio Aprimorado, que não dá mais cartas', () => {
    expect(calculate(base).maxEffects).toBe(5);
    expect(calculate(comDominio)).toMatchObject({ maxEffects: 7, maxCards: comDominio.aspects.introspeccao });
    expect(creationIssues({ ...pronto, essence: { ...pronto.essence, effects: seisEfeitos } }))
      .toContainEqual({ place: 'effects', message: 'O número de efeitos conhecidos supera o limite de 5.' });
    expect(messages({ ...pronto, essence: { ...pronto.essence, effects: ['dano'] } })).toEqual([]);
  });
});

describe('Proficiências', () => {
  it('oferece as sete categorias', () => {
    expect(proficiencies.map(p => p.id))
      .toEqual(['brancas', 'disparo', 'fogo', 'protecao-1', 'protecao-2', 'ciberneticos', 'essencia']);
  });

  it('pede exatamente 2 na criação e pelo menos 2 em jogo', () => {
    expect(messages(pronto)).toEqual([]);
    expect(messages({ ...pronto, trained: ['fogo'] })).toContain('Escolha exatamente 2 proficiências.');
    expect(messages({ ...pronto, trained: ['fogo', 'brancas', 'disparo'] })).toContain('Escolha exatamente 2 proficiências.');
    expect(messages({ ...pronto, trained: ['fogo', 'brancas', 'disparo'] }, true))
      .not.toContainEqual(expect.stringMatching(/proficiências/));
    expect(creationIssues({ ...pronto, trained: undefined }, true))
      .toContainEqual({ place: 'proficiencies', message: 'Escolha pelo menos 2 proficiências.' });
  });

  it('aceita ficha e item antigos, e recusa proficiência repetida ou desconhecida', () => {
    expect(sheetSchema.safeParse({ ...emptySheet(), items: [arma] }).success).toBe(true);
    expect(sheetSchema.safeParse(sheet({ items: [{ ...arma, proficiency: '' }] })).success).toBe(true);
    expect(sheetSchema.safeParse({ ...emptySheet(), trained: ['fogo', 'fogo'] }).success).toBe(false);
    expect(sheetSchema.safeParse({ ...emptySheet(), trained: ['lanca'] }).success).toBe(false);
  });

  it('indica o item sem proficiência', () => {
    expect(lacksProficiency(sheet({ trained: ['brancas'] }), { ...arma, proficiency: 'fogo' })).toBe(true);
    expect(lacksProficiency(sheet({ trained: ['fogo'] }), { ...arma, proficiency: 'fogo' })).toBe(false);
    expect(lacksProficiency(sheet({}), { ...arma, proficiency: undefined })).toBe(false);
  });

  it('avisa sobre item equipado e implante cibernético sem proficiência, sem mudar números', () => {
    const implant = { id: 'i', name: 'Olho', description: '', cybernetic: true, days: 0, installed: true };
    const equipped = sheet({ items: [{ ...arma, proficiency: 'fogo' }], implants: [implant] });
    const warnings = [
      'Pistola sem proficiência em Armas de fogo. O uso é mais difícil; o mestre define quanto.',
      'Olho sem proficiência em Itens cibernéticos. O uso é mais difícil; o mestre define quanto.',
    ];
    expect(semProficiencia(equipped)).toEqual(warnings);
    const able = { ...equipped, trained: ['fogo' as const, 'ciberneticos' as const] };
    expect(semProficiencia(able)).toEqual([]);
    expect(calculate(able).attacks).toEqual(calculate(equipped).attacks);
    expect(semProficiencia(sheet({
      items: [{ ...arma, proficiency: 'fogo', equipped: false }], implants: [{ ...implant, installed: false }],
    }))).toEqual([]);
  });
});
