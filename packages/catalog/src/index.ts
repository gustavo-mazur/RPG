import { abilities as printedAbilities, printedSkills } from './book';

export { aspects, attributes, effects, forms } from './book';

// Regras atualizadas pelo autor em 23/12/2026 (Q63–Q69). Os `id` não mudam: estão gravados em fichas.
type Change = Partial<Omit<typeof printedAbilities[number], 'id' | 'aspect' | 'page'>>;
const paidDefense: Change = {
  description: 'Custa a reação e 1 PE por ataque recebido. O pagamento cobre a média das faces máximas dos dois dados, no lugar do valor comum, e o dado a mais mantido na Defesa Ativa. Sem pagar, vale a defesa comum.',
  usage: 'Condicional e ativada',
};
const changes: Record<string, Change> = {
  'atualidade-marcial': {
    name: 'Artes Marciais',
    description: 'No ataque desarmado, dois golpes contra o mesmo alvo com um único teste, sem o menor dado de perícia. Se acertar, os dois causam dano, rolado separadamente. Sem custo de PE, uma vez por turno.',
  },
  'atualidade-com-armas-brancas': {
    name: 'Acuidade com Armas Brancas',
    description: 'No ataque corpo a corpo com arma, rerrola um dado de perícia à escolha e fica com o novo resultado. Um dado por ataque.',
  },
  'atualidade-com-armas-de-fogo': {
    name: 'Precisão Aumentada',
    description: 'Gasta a ação de movimento e aumenta em um passo o menor dado de perícia naquele ataque. Vale para armas de fogo e de disparo, como arcos e bestas. Sem custo de PE.',
    usage: 'Ativada',
  },
  'golpe-poderoso': {
    name: 'Ataque Poderoso',
    description: 'Vale para qualquer ataque, menos manifestações de Essência. Aumenta o dano em +1 dado por 2 PE, ou em +1 dado ao custo de não jogar o maior dado de perícia.',
  },
  'bloqueio-firme': paidDefense,
  'esquiva-instintiva': paidDefense,
  'guardiao': {
    description: 'Você se coloca na frente de um aliado que sofrerá um ataque para receber o ataque no lugar dele. Custa a reação, sem PE, ou 1 PE.',
  },
  'eficiencia': { level: 2 },
  'dominio-aprimorado': {
    description: 'Ensina 2 efeitos de Essência, no lugar das cartas. O recruta de nível 1 conhece 5 efeitos, contando o primário, e 7 com a habilidade. Não pode ser repetida.',
    level: 1,
    repeatable: false,
  },
};
export const abilities = printedAbilities.map(a => ({ ...a, ...changes[a.id] }));

// Ajustes Q14 do playtest digital. A transcrição original fica separada.
export const skills = printedSkills.map(skill => {
  if (skill.id === 'acrobacia') return { ...skill, aspects: ['combate', 'adaptacao'] };
  if (skill.id === 'furtividade') return { ...skill, attributes: ['destreza'] };
  return skill;
});

export const combatSkills = ['luta', 'conjuracao', 'pontaria'];
export const defenseSkills = ['determinacao', 'reflexos', 'resistencia'];

export type ProficiencyId =
  'brancas' | 'disparo' | 'fogo' | 'protecao-1' | 'protecao-2' | 'ciberneticos' | 'essencia';
export const proficiencies: { id: ProficiencyId; name: string }[] = [
  { id: 'brancas', name: 'Armas brancas e de arremesso' },
  { id: 'disparo', name: 'Armas de disparo' },
  { id: 'fogo', name: 'Armas de fogo' },
  { id: 'protecao-1', name: 'Proteção 1' },
  { id: 'protecao-2', name: 'Proteção 2' },
  { id: 'ciberneticos', name: 'Itens cibernéticos' },
  { id: 'essencia', name: 'Itens de Essência' },
];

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
