import { describe, expect, it } from 'vitest';
import type { Manifestation, Sheet } from '@rpg/schemas';
import {
  applySection, calculate, castCost, creationIssues, emptySheet, sectionErrors, startGame, validateCreation,
} from './index';

function recruit(): Sheet {
  return {
    ...emptySheet(), name: 'Jade',
    attributes: { forca: 2, destreza: 2, vigor: 2, cognicao: 2, brio: 1, ser: 2 },
    aspects: { combate: 1, defesa: 2, adaptacao: 2, manipulacao: 0, criacao: 0, introspeccao: 0 },
    overloadAttribute: 'vigor',
    skills: [
      { id: 'luta', source: 'combat', grade: 2 }, { id: 'reflexos', source: 'defense', grade: 2 },
      ...['resistencia', 'medicina', 'acrobacia', 'atletismo', 'pontaria'].map(id => ({ id, source: 'aspect' as const, grade: 1 as const })),
      { id: 'artes', source: 'free', grade: 1 }, { id: 'conjuracao', source: 'free', grade: 1 },
    ],
    abilities: [{ id: 'atualidade-marcial' }, { id: 'guardiao' }, { id: 'aclimatacao' }],
    trained: ['brancas', 'fogo'],
    essence: { concept: 'Luz', description: '', primaryForm: 'Feixes', primaryEffect: 'dano',
      forms: ['emanacao'], effects: ['dano'], suits: ['ataque'] },
    // +4 PV: com Vigor 2 o máximo é 17, e com Vigor 3 é 21.
    adjustments: [{ target: 'pv', value: 4, reason: 'Treino' }],
  };
}
const playing = () => ({ ...startGame(recruit()), pv: 10, pe: 3, overload: 2, round: 4, money: 7 });
const attrs = (s: Sheet, patch: Record<string, number>) => ({ ...s, attributes: { ...s.attributes, ...patch } });

describe('Edição de um painel em jogo', () => {
  it('preserva o dano sofrido e os PE gastos sobre os novos máximos: 10/17 PV vira 14/21', () => {
    const s = playing();
    expect(calculate(s)).toMatchObject({ maxPv: 17, maxPe: 6 });
    const next = applySection(s, 'attributes', attrs(s, { vigor: 3, destreza: 1 }));
    expect(calculate(next)).toMatchObject({ maxPv: 21, maxPe: 6 });
    expect(next).toMatchObject({ pv: 14, pe: 3, overload: 2, round: 4, money: 7 });
    const brio = applySection(s, 'attributes', attrs(s, { brio: 3, forca: 3 }));
    expect(calculate(brio).maxPe).toBe(8);
    expect(brio.pe).toBe(5);
    expect(brio.attributes.ser).toBe(3);
  });

  it('copia só os campos da seção e não mexe nos saldos quando o máximo não muda', () => {
    const s = { ...playing(), pv: 19 };
    const sent = { ...attrs(s, { vigor: 3 }), name: 'Outra', pv: 99, money: 1000, abilities: [] };
    expect(applySection(s, 'abilities', sent)).toEqual({ ...s, abilities: [] });
    expect(applySection(s, 'skills', { ...sent, skills: [] })).toEqual({ ...s, skills: [] });
    expect(applySection(s, 'aspects', sent)).toEqual(s);
  });

  it('recusa excesso no próprio painel e aceita vaga em aberto', () => {
    const s = playing();
    const errors = (section: Parameters<typeof applySection>[1], patch: Partial<Sheet>) =>
      sectionErrors(s, applySection(s, section, { ...s, ...patch }), section);
    expect(errors('attributes', attrs(s, { brio: 3 }))).toContainEqual(expect.stringMatching(/pontos de atributo/));
    expect(errors('attributes', attrs(s, { forca: 1 }))).toEqual([]);
    expect(errors('aspects', { aspects: { ...s.aspects, combate: 2 } })).toContainEqual(expect.stringMatching(/pontos de aspecto/));
    expect(errors('aspects', { aspects: { ...s.aspects, combate: 0, defesa: 3 } })).toContainEqual(expect.stringMatching(/Defesa/));
    expect(errors('abilities', { abilities: [...s.abilities, { id: 'incansavel' }] })).toContainEqual(expect.stringMatching(/três habilidades/));
    expect(errors('abilities', { abilities: [{ id: 'guardiao' }, { id: 'guardiao' }] })).toContainEqual(expect.stringMatching(/repetição/));
    expect(errors('abilities', { abilities: [{ id: 'combinacao' }] })).toContainEqual(expect.stringMatching(/Aspecto insuficiente/));
    // Kit e alvo vinculado são resolvidos fora do painel: salvam e viram pendência.
    expect(errors('abilities', { abilities: [{ id: 'primeiro-socorros' }] })).toEqual([]);
    expect(errors('abilities', { abilities: [] })).toEqual([]);
    expect(errors('skills', { skills: [...s.skills, { id: 'tatica', source: 'free', grade: 1 }] })).toContainEqual(expect.stringMatching(/livre/));
    expect(errors('skills', { skills: s.skills.map(x => ({ ...x, grade: 2 as const })) })).toContainEqual(expect.stringMatching(/grau 2/));
    expect(errors('skills', { skills: [{ id: 'medicina', source: 'combat', grade: 1 }] })).not.toEqual([]);
    expect(errors('skills', { skills: [{ id: 'misticismo', source: 'aspect', grade: 1 }] })).not.toEqual([]);
    expect(errors('skills', { skills: s.skills.slice(2) })).toEqual([]);
  });

  it('um excesso que já existia pode ser corrigido aos poucos, sem piorar', () => {
    const s = playing();
    s.aspects = { ...s.aspects, combate: 3, defesa: 3 };
    const save = (aspects: Partial<Sheet['aspects']>) =>
      sectionErrors(s, applySection(s, 'aspects', { ...s, aspects: { ...s.aspects, ...aspects } }), 'aspects');
    expect(save({ combate: 2 })).toEqual([]);
    expect(save({})).toEqual([]);
    expect(save({ criacao: 1 })).not.toEqual([]);
    // Cognição menor deixa uma perícia livre a mais: o painel Perícias aceita mudar sem piorar.
    const less = attrs(playing(), { cognicao: 1 });
    expect(sectionErrors(less, { ...less, skills: less.skills.slice(1) }, 'skills')).toEqual([]);
  });

  it('a quebra de outra parte vira pendência com o painel a corrigir', () => {
    const s = playing();
    expect(creationIssues(s)).toEqual([]);
    const next = applySection(s, 'attributes', attrs(s, { cognicao: 1 }));
    expect(sectionErrors(s, next, 'attributes')).toEqual([]);
    expect(creationIssues(next).map(i => i.place)).toEqual(['attributes', 'skills']);
    expect(validateCreation(next)).toEqual(creationIssues(next).map(i => i.message));
    const weaker = applySection(s, 'aspects', { ...s, aspects: { ...s.aspects, defesa: 0 } });
    expect(creationIssues(weaker).map(i => i.place)).toContain('abilities');
    const cards = { ...s, cards: [{ id: 'a', name: 'A', description: '', suit: 'ataque' as const, cost: 1, known: true, carried: false }] };
    expect(creationIssues(cards).map(i => i.place)).toEqual(['cards']);
  });
});

describe('Aba Personagem salva de uma vez', () => {
  it('troca as quatro partes, conserva o resto e o dano, como os painéis salvos um a um', () => {
    const s = playing();
    const sent: Sheet = {
      ...attrs(s, { vigor: 3, destreza: 1 }), overloadAttribute: 'brio', name: 'Outra', money: 1000, pv: 99, trained: [],
      aspects: { ...s.aspects, adaptacao: 1, criacao: 1 }, skills: s.skills.slice(1), abilities: s.abilities.slice(1),
    };
    const next = applySection(s, 'character', sent);
    const { attributes, overloadAttribute, aspects, skills, abilities } = sent;
    expect(next).toEqual({ ...s, attributes, overloadAttribute, aspects, skills, abilities, pv: 14 });
    const panels = ['attributes', 'aspects', 'skills', 'abilities'] as const;
    expect(panels.reduce((sheet, panel) => applySection(sheet, panel, sent), s)).toEqual(next);
    expect(sectionErrors(s, next, 'character')).toEqual([]);
  });

  it('recusa o excesso de qualquer painel e deixa como pendência o que um quebra em outro', () => {
    const s = playing();
    const errors = (patch: Partial<Sheet>) =>
      sectionErrors(s, applySection(s, 'character', { ...s, ...patch }), 'character');
    const { attributes } = attrs(s, { cognicao: 1, forca: 3 });
    const extra = { id: 'tatica', source: 'free' as const, grade: 1 as const };
    expect(errors({ attributes: attrs(s, { brio: 3 }).attributes })).toContainEqual(expect.stringMatching(/pontos de atributo/));
    expect(errors({ aspects: { ...s.aspects, combate: 2 } })).toContainEqual(expect.stringMatching(/pontos de aspecto/));
    expect(errors({ abilities: [{ id: 'combinacao' }] })).toContainEqual(expect.stringMatching(/Aspecto insuficiente/));
    // Cognição menor deixa uma perícia livre a mais: salva como pendência, mas não aceita outra perícia.
    expect(errors({ attributes })).toEqual([]);
    expect(errors({ attributes, skills: [...s.skills, extra] })).toContainEqual(expect.stringMatching(/livre/));
    // Cognição maior abre a vaga na mesma gravação.
    expect(errors({ skills: [...s.skills, extra] })).toContainEqual(expect.stringMatching(/livre/));
    expect(errors({ attributes: attrs(s, { cognicao: 3, forca: 1 }).attributes, skills: [...s.skills, extra] })).toEqual([]);
    expect(errors({ aspects: { ...s.aspects, defesa: 0, criacao: 2 } })).toEqual([]);
  });
});

describe('Arma corpo a corpo com Força ou Destreza (regra atualizada em 21/12/2026)', () => {
  const sword = (patch: object) => ({ id: 'w', name: 'Lâmina', description: '', kind: 'weapon' as const, prepared: true,
    equipped: true, quantity: 1, spaces: 1, melee: true, ...patch });
  const bonus = (patch: object) => {
    const s = attrs(recruit(), { forca: 2, destreza: 3 });
    s.items = [sword(patch)];
    return calculate(s).attacks[0].damageBonus;
  };
  it('soma ao dano o atributo escolhido; sem escolha usa Força; à distância não soma', () => {
    expect(bonus({ attribute: 'destreza' })).toBe(3);
    expect(bonus({ attribute: 'forca' })).toBe(2);
    expect(bonus({})).toBe(2);
    expect(bonus({ attribute: '' })).toBe(2);
    expect(bonus({ attribute: 'vigor' })).toBe(2);
    expect(bonus({ melee: false, attribute: 'destreza' })).toBe(0);
  });
});

describe('Custo sem justificativa', () => {
  const tech: Manifestation = { id: 't', name: 'Clarão', description: '', form: 'emanacao', effects: ['dano'],
    time: 'padrao', range: 'curto', resolution: 'direct', complex: false, subtotal: 4, damage: '' };
  it('aceita subtotal e replicação sem motivo, mas continua exigindo os valores', () => {
    const s = recruit();
    expect(castCost(s, tech)).toMatchObject({ total: 4, errors: [] });
    expect(castCost(s, { ...tech, effects: ['fortificacao', 'fortificacao'], subtotal: 1 }).errors).toEqual([]);
    expect(castCost(s, { ...tech, effects: ['protecao', 'protecao'], subtotal: 1 }).total).toBeNull();
    expect(castCost(s, { ...tech, subtotal: null }).total).toBeNull();
    s.abilities = [{ id: 'eficiencia', target: 'c' }];
    s.cards = [{ id: 'c', name: 'Onda', description: '', suit: 'ataque', cost: 1, known: true, carried: true }];
    expect(castCost(s, tech, ['c']).errors).toEqual([]);
    s.cards[0].cost = 0;
    expect(castCost(s, tech, ['c']).errors).toEqual(['Eficiência exige custo ajustado de pelo menos 1 PE em Onda.']);
  });
});
