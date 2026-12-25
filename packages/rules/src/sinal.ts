import { effects } from '@rpg/catalog';
import type { Manifestation, Sheet } from '@rpg/schemas';

// Identificadores neutros: a tela decide o desenho de cada um e pode repetir um desenho em vários.
export const essenceSigns = [
  'dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao', 'construcao', 'fortificacao', 'transmutacao',
  'percepcao', 'aceleracao', 'duracao', 'espaco', 'aprimoramento', 'acumulo', 'conversao', 'transferencia',
  'interrupcao', 'padrao',
] as const;
export type EssenceSign = typeof essenceSigns[number];

// Efeito do catálogo (pp. 42–45) → sinal.
const signByEffect: Partial<Record<string, EssenceSign>> = {
  dano: 'dano', recuperacao: 'recuperacao', protecao: 'protecao', condicao: 'condicao',
  movimentacao: 'movimentacao', construcao: 'construcao', fortificacao: 'fortificacao', transmutacao: 'transmutacao',
  percepcao: 'percepcao', aceleracao: 'aceleracao', duracao: 'duracao', espaco: 'espaco',
  aprimoramento: 'aprimoramento', acumulo: 'acumulo', conversao: 'conversao', transferencia: 'transferencia',
  interrupcao: 'interrupcao',
};
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/** Sinal de um efeito pelo id ou pelo nome escrito, sem ligar para acento e maiúscula. */
export function effectSign(text: string | undefined): EssenceSign {
  const wanted = plain(text ?? '');
  const effect = effects.find(e => e.id === wanted || plain(e.name) === wanted);
  return (effect && signByEffect[effect.id]) ?? 'padrao';
}
/** Na manifestação vale o efeito principal, que é o primeiro (p. 46). */
export const manifestationSign = (tech: Pick<Manifestation, 'effects'>) => effectSign(tech.effects[0]);
/** Nas cartas vale o efeito primário do personagem, que é texto livre. */
export const cardSign = (s: Pick<Sheet, 'essence'>) => effectSign(s.essence.primaryEffect);
