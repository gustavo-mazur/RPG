import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { abilities } from '@rpg/catalog';
import type { Manifestation, Sheet } from '@rpg/schemas';
import {
  abilityOptions, calculate, castCost, emptySheet, rollPlan, terrainMovement, validateCreation,
} from './index';

// Confere o comportamento de cada uma das 36 habilidades contra docs/ficha-digital/habilidades.md.
const doc = readFileSync(fileURLToPath(new URL('../../../docs/ficha-digital/habilidades.md', import.meta.url)), 'utf8')
  .replace(/\r\n/g, '\n');
const slug = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const classification: Record<string, string> = {};
for (const line of doc.split('\n')) {
  const cells = line.split('|').map(c => c.trim());
  if (cells.length > 5 && /^\d$/.test(cells[1])) classification[slug(cells[2])] = cells[3];
}

function base(): Sheet {
  return {
    ...emptySheet(), name: 'Teste',
    attributes: { forca: 2, destreza: 2, vigor: 3, cognicao: 1, brio: 1, ser: 2 },
    aspects: { combate: 3, defesa: 3, adaptacao: 3, manipulacao: 3, criacao: 3, introspeccao: 3 },
    overloadAttribute: 'vigor',
    essence: { concept: 'Luz', description: '', primaryForm: 'a', primaryEffect: 'b', forms: ['emanacao'], effects: ['dano'], suits: ['ataque'] },
  };
}
const withAbility = (id: string, target?: string): Sheet => ({ ...base(), abilities: [{ id, target }] });
const tech: Manifestation = {
  id: 't', name: 'T', description: '', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto',
  resolution: 'direct', complex: false, subtotal: 1, reason: '', damage: '',
};
const card = (extra = {}) => ({ id: 'c', name: 'Carta', cost: 2, description: '', known: true, carried: true, suit: 'ataque', ...extra });
const skillSheet = (id: string, grade: 1 | 2 = 1): Sheet['skills'] => [{ id, source: 'free', grade }];
const options = (id: string, complexity?: number) => abilityOptions(withAbility(id), id, complexity).length > 0;

// Cada sonda devolve verdadeiro quando a ficha de fato aplica o comportamento da classificação.
const probes: Record<string, { estado: string; prova: () => boolean }> = {
  'atualidade-marcial': { estado: 'Condicional · dois golpes sem o menor dado de perícia', prova: () => rollPlan({ ...withAbility('atualidade-marcial'), skills: skillSheet('luta', 2) }, 'luta', 'forca', { removeSmallest: true }).dice.length === 3 && options('atualidade-marcial') },
  'atualidade-com-armas-brancas': { estado: 'Condicional · rerrolar um dado de perícia', prova: () => options('atualidade-com-armas-brancas') },
  'atualidade-com-armas-de-fogo': { estado: 'Ativada · sobe o menor dado de perícia', prova: () => rollPlan({ ...withAbility('atualidade-com-armas-de-fogo'), skills: skillSheet('pontaria') }, 'pontaria', 'destreza', { raiseSmallest: true }).dice.map(d => d.faces).join() === '20,4,6,4' && options('atualidade-com-armas-de-fogo') },
  'golpe-poderoso': { estado: 'Ativada · 2 PE ou menor dado', prova: () => abilityOptions(withAbility('golpe-poderoso'), 'golpe-poderoso').map(o => o.pe).join() === '2,0' },
  'combate-com-duas-armas': { estado: 'Condicional e ativada · 2 PE', prova: () => abilityOptions(withAbility('combate-com-duas-armas'), 'combate-com-duas-armas').map(o => o.pe).join() === '0,2' },
  'incansavel': { estado: 'Ativada · 2 PE e 2 de Sobrecarga', prova: () => abilityOptions(withAbility('incansavel'), 'incansavel').some(o => o.pe === 2 && o.overload === 2) },
  'primeiro-socorros': { estado: 'Ativada e condicional · dado extra ao estabilizar, kit e Medicina', prova: () => {
    const s = { ...withAbility('primeiro-socorros'), skills: skillSheet('medicina') };
    const plan = rollPlan(s, 'medicina', 'cognicao', { stabilize: true });
    return plan.applied.length === 1 && validateCreation(s).some(e => /kit/.test(e)) && options('primeiro-socorros');
  } },
  'bloqueio-firme': { estado: 'Condicional e ativada · reação e 1 PE, média dos dados e dado extra na defesa ativa', prova: () => {
    const s = { ...withAbility('bloqueio-firme'), skills: skillSheet('resistencia', 2) };
    return calculate(s).block === 3 + 3 && calculate(s).blockBoosted === 3 + 5 &&
      rollPlan(s, 'resistencia', 'vigor', { activeDefense: true, defenseAbility: true }).applied.length === 1 &&
      rollPlan(s, 'resistencia', 'vigor', { activeDefense: true }).applied.length === 0 &&
      abilityOptions(s, 'bloqueio-firme')[0].pe === 1;
  } },
  'esquiva-instintiva': { estado: 'Condicional e ativada · reação e 1 PE, média dos dados e dado extra na defesa ativa', prova: () => {
    const s = { ...withAbility('esquiva-instintiva'), skills: skillSheet('reflexos', 2) };
    return calculate(s).dodge === 3 && calculate(s).dodgeBoosted === 5 &&
      rollPlan(s, 'reflexos', 'destreza', { activeDefense: true, defenseAbility: true }).applied.length === 1 &&
      abilityOptions(s, 'esquiva-instintiva')[0].pe === 1;
  } },
  'guardiao': { estado: 'Ativada · reação ou 1 PE', prova: () => abilityOptions(withAbility('guardiao'), 'guardiao').map(o => o.pe).join() === '0,1' },
  'inabalavel': { estado: 'Condicional e ativada · Vigor rodadas, +1 PE ou 3 PE', prova: () => abilityOptions(withAbility('inabalavel'), 'inabalavel').map(o => o.pe).join() === '0,1,3' },
  'no-limite': { estado: 'Ativada · 2 PE ou 2 de Sobrecarga', prova: () => abilityOptions(withAbility('no-limite'), 'no-limite').map(o => `${o.pe}/${o.overload}`).join() === '2/0,0/2' },
  'afinidade': { estado: 'Contínua · +1 carta conhecida por aquisição', prova: () => {
    const s = { ...base(), abilities: [{ id: 'afinidade', target: 'c' }, { id: 'afinidade', target: 'd' }] };
    return calculate(s).maxCards === 3 + 2;
  } },
  'eficiencia': { estado: 'Contínua · custo ajustado ≥ 1 PE', prova: () => {
    const s = { ...withAbility('eficiencia', 'c'), cards: [card({ cost: 0 })] };
    return castCost(s, tech, ['c']).errors.some(e => /Eficiência/.test(e)) &&
      castCost({ ...s, cards: [card({ cost: 1 })] }, tech, ['c']).errors.length === 0;
  } },
  'versatilidade': { estado: 'Condicional · +1 PE carta desconhecida, +2 se o naipe também', prova: () => {
    const s = { ...withAbility('versatilidade'), cards: [card({ known: false })] };
    const unknownSuit = { ...s, essence: { ...s.essence, suits: [] } };
    return castCost(s, tech, ['c']).total === 1 + 2 + 1 && castCost(unknownSuit, tech, ['c']).total === 1 + 2 + 2;
  } },
  'combinacao': { estado: 'Contínua · permite repetir a mesma carta', prova: () => {
    const s = { ...withAbility('combinacao'), cards: [card()] };
    return castCost(s, tech, ['c', 'c']).total === 5 && castCost({ ...s, abilities: [] }, tech, ['c', 'c']).total === null;
  } },
  'dominio-aprimorado': { estado: 'Contínua · dois efeitos conhecidos a mais, sem cartas', prova: () => {
    const one = withAbility('dominio-aprimorado');
    return calculate(one).maxEffects === 7 && calculate(one).maxCards === 3;
  } },
  'despertar-simples': { estado: 'Contínua e ativada · −2 por componente e 3 de Sobrecarga', prova: () => {
    const s = { ...withAbility('despertar-simples', 't'), cards: [card()] };
    const cost = castCost(s, { ...tech, subtotal: 4, reason: 'Mesa' }, ['c'], true);
    return cost.overload === 3 && cost.total === Math.max(1, 4 - 2 + 0 + (2 - 2));
  } },
  'analise': { estado: 'Ativada · teste de Tática', prova: () => options('analise') },
  'sorrateiro': { estado: 'Condicional · dado extra em Furtividade', prova: () => rollPlan(withAbility('sorrateiro'), 'furtividade', 'destreza').applied.length === 1 },
  'labia-aprimorada': { estado: 'Condicional · dado extra em teste social', prova: () => rollPlan(withAbility('labia-aprimorada'), 'diplomacia', 'brio', { social: true }).applied.length === 1 },
  'infiltracao': { estado: 'Condicional · dado extra contra segurança', prova: () => rollPlan(withAbility('infiltracao'), 'tecnologia', 'cognicao', { security: true }).applied.length === 1 },
  'faro-de-pistas': { estado: 'Ativada · 1 PE', prova: () => abilityOptions(withAbility('faro-de-pistas'), 'faro-de-pistas')[0].pe === 1 },
  'estrategista': { estado: 'Ativada · 2 PE e até 3 de Sobrecarga', prova: () => Math.max(...abilityOptions(withAbility('estrategista'), 'estrategista').map(o => o.overload)) === 3 },
  'gambiarra': { estado: 'Ativada · limite igual à Cognição, d6', prova: () => /limite 1/.test(abilityOptions(withAbility('gambiarra'), 'gambiarra')[0].name) },
  'reposicao': { estado: 'Ativada · reparos até o nível de Criação', prova: () => /3 itens/.test(abilityOptions(withAbility('reposicao'), 'reposicao')[0].name) },
  'sabotagem': { estado: 'Condicional · dado extra em sabotagem', prova: () => rollPlan(withAbility('sabotagem'), 'tecnologia', 'cognicao', { sabotage: true }).applied.length === 1 },
  'projeto': { estado: 'Ativada · tentativa e projeto salvo', prova: () => options('projeto') },
  'reparo-de-emergencia': { estado: 'Ativada · 2 PE', prova: () => abilityOptions(withAbility('reparo-de-emergencia'), 'reparo-de-emergencia').every(o => o.pe === 2) },
  'modulador': { estado: 'Ativada · 1 PE + complexidade', prova: () => abilityOptions(withAbility('modulador'), 'modulador', 2)[0].pe === 3 && !options('modulador') },
  'camaleao': { estado: 'Ativada · 1 ou 3 PE', prova: () => abilityOptions(withAbility('camaleao'), 'camaleao').map(o => o.pe).join() === '1,3' },
  'aclimatacao': { estado: 'Condicional · remove a desvantagem de terreno após uma rodada', prova: () => {
    const s = withAbility('aclimatacao');
    return terrainMovement(s, 3, 0) === 3 && terrainMovement(s, 3, 1) === 6 && terrainMovement({ ...s, abilities: [] }, 3, 5) === 3;
  } },
  'limite-expandido': { estado: 'Contínua · dobra apenas o atributo de Sobrecarga', prova: () => calculate({ ...withAbility('limite-expandido') }).maxOverload === 3 + 3 + 3 },
  'forcar-limites': { estado: 'Ativada · rerrolar ou aumentar com Sobrecarga', prova: () => abilityOptions(withAbility('forcar-limites'), 'forcar-limites').map(o => o.overload).join() === '1,1,2' },
  'implantes-adaptados': { estado: 'Condicional · −1 em vez de −2 após 7 dias', prova: () => {
    const implant = { id: 'i', name: 'I', cybernetic: true, days: 8, installed: true, description: '' };
    const s = { ...withAbility('implantes-adaptados'), implants: [implant] };
    return calculate(s).maxOverload === 3 + 3 - 1 && calculate({ ...s, abilities: [] }).maxOverload === 3 + 3 - 2;
  } },
  'irrefreavel': { estado: 'Condicional · adia o excesso até 2× o limite', prova: () => {
    const s = withAbility('irrefreavel');
    const warn = (n: number) => calculate({ ...s, overload: n }).warnings.join(' ');
    return /Irrefreável/.test(warn(12)) && !/Irrefreável/.test(warn(13)) && !/Excesso/.test(warn(6));
  } },
};

describe('As 36 habilidades · classificação de habilidades.md', () => {
  it('a classificação do documento cobre as 36 e coincide com o catálogo', () => {
    expect(Object.keys(classification)).toHaveLength(36);
    // O documento lista por nome; os `id` são os da regra impressa.
    for (const a of abilities) expect(classification[slug(a.name)], a.id).toBe(a.usage);
  });

  it('cada habilidade tem uma sonda de comportamento e todas passam', () => {
    expect(Object.keys(probes).sort()).toEqual(abilities.map(a => a.id).sort());
    for (const a of abilities) expect(probes[a.id].prova(), a.id + ' · ' + probes[a.id].estado).toBe(true);
  });

  it('toda habilidade ativada oferece ao menos uma opção ou uma ação própria', () => {
    for (const a of abilities.filter(x => /ativada/i.test(x.usage))) {
      const complexity = a.id === 'modulador' ? 1 : undefined;
      const handled = a.id === 'despertar-simples' || abilityOptions(withAbility(a.id), a.id, complexity).length > 0;
      expect(handled, a.id).toBe(true);
    }
  });
});
