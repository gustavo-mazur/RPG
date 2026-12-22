import { printedSkills } from './book';

export { abilities, aspects, attributes, effects, forms } from './book';

// Ajustes Q14 do playtest digital. A transcrição original fica separada.
export const skills = printedSkills.map(skill => {
  if (skill.id === 'acrobacia') return { ...skill, aspects: ['combate', 'adaptacao'] };
  if (skill.id === 'furtividade') return { ...skill, attributes: ['destreza'] };
  return skill;
});

export const combatSkills = ['luta', 'conjuracao', 'pontaria'];
export const defenseSkills = ['determinacao', 'reflexos', 'resistencia'];

export const suits = [
  { id: 'ataque', name: 'Ataque', symbol: '♠' },
  { id: 'controle', name: 'Controle', symbol: '♥' },
  { id: 'efeitos', name: 'Efeitos', symbol: '♣' },
  { id: 'utilidade', name: 'Utilidade', symbol: '♦' },
];

export const times = [
  { id: 'livre', name: 'Ação livre', modifier: 2, page: 48 },
  { id: 'movimento', name: 'Ação de movimento', modifier: 1, page: 48 },
  { id: 'padrao', name: 'Ação padrão', modifier: 0, page: 48 },
  { id: 'completa', name: 'Ação completa', modifier: -1, page: 48 },
  { id: 'duas-rodadas', name: 'Duas rodadas', modifier: -2, page: 48 },
];

export const ranges = [
  { id: 'pessoal', name: 'Pessoal', modifier: 0, page: 50 },
  { id: 'toque', name: 'Toque', modifier: 0, page: 50 },
  { id: 'curto', name: 'Curto (6 m)', modifier: 0, page: 50 },
  { id: 'medio', name: 'Médio (10 m)', modifier: 1, page: 50 },
  { id: 'longo', name: 'Longo (14 m)', modifier: 2, page: 50 },
  { id: 'extremo', name: 'Extremo (20 m)', modifier: 3, page: 50 },
];
