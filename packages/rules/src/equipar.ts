import type { ProficiencyId } from '@rpg/catalog';
import type { Item } from '@rpg/schemas';

// Q71: Proteção 1 cobre armaduras leves e escudos; Proteção 2, só armaduras pesadas.
const categories: Record<Item['kind'], ProficiencyId[]> = {
  weapon: ['brancas', 'disparo', 'fogo', 'ciberneticos', 'essencia'],
  armor: ['protecao-1', 'protecao-2'], shield: ['protecao-1'],
  item: ['ciberneticos', 'essencia'], kit: ['ciberneticos', 'essencia'],
};
/** Categorias de proficiência que cabem em cada tipo de item. */
export const proficiencyChoices = (kind: Item['kind']): readonly ProficiencyId[] => categories[kind];

/**
 * Altera um item. Equipar armadura ou escudo guarda o outro do mesmo tipo (p. 19 e Q31).
 * Armas não têm limite: o livro não diz quantas mãos cada uma ocupa.
 */
export function editItem(items: Item[], index: number, patch: Partial<Item>): Item[] {
  const { kind } = items[index];
  const single = !!patch.equipped && (kind === 'armor' || kind === 'shield');
  return items.map((item, i) => i === index ? { ...item, ...patch }
    : single && item.kind === kind ? { ...item, equipped: false } : item);
}

/** Trocar o tipo tira o item de uso e apaga a categoria, que pode não caber no tipo novo. */
export const changeItemKind = (items: Item[], index: number, kind: Item['kind']): Item[] =>
  editItem(items, index, { kind, equipped: false, proficiency: '' });
