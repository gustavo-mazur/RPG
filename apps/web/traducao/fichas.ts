import { emptySheet, startGame } from '@rpg/rules'
import type { Card, Item, Manifestation, Sheet } from '@rpg/schemas'

// Só para testes. O recruta é o mesmo de `packages/rules/src/rules.test.ts`, que não o exporta.
export const vazia = emptySheet
export const item = (id: string, mais: Partial<Item> = {}): Item =>
  ({ id, name: id, description: '', kind: 'item', prepared: true, equipped: false, quantity: 1, spaces: 1, ...mais })
export const carta = (id: string, mais: Partial<Card> = {}): Card =>
  ({ id, name: id, description: '', suit: 'ataque', cost: 1, known: true, carried: true, ...mais })
export const manifestacao = (id: string, mais: Partial<Manifestation> = {}): Manifestation => ({
  id, name: id, description: '', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto',
  resolution: 'passive', complex: false, subtotal: 2, damage: '', ...mais,
})

export const recruta = (): Sheet => ({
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
  essence: {
    concept: 'Luz', description: '', primaryForm: 'Feixes', primaryEffect: 'dano',
    forms: ['emanacao'], effects: ['dano', 'protecao'], suits: [],
  },
})
/** Parou nas perícias, com pontos por gastar e uma manifestação sem custo. */
export const rascunho = (): Sheet => ({
  ...recruta(), name: '', skills: recruta().skills.slice(0, 3), abilities: [], essence: emptySheet().essence, trained: [],
  manifestations: [manifestacao('ideia', { name: '', form: '', effects: [], time: '', range: '', subtotal: null })],
})
/** Em jogo, com mochila cheia, cartas de todo tipo, condições e implantes. */
export const completa = (): Sheet => ({
  ...startGame(recruta()), rank: 'Sargento', pv: 9, pe: 3, overload: 2, round: 3, money: 12.5, capacity: 5,
  essence: { ...recruta().essence, suits: ['ataque', 'controle'] },
  items: [
    item('machadinha', { name: 'Machadinha', kind: 'weapon', equipped: true, melee: true, damage: '1d6', damageType: 'cortante', proficiency: 'brancas', spaces: 1.5, quantity: 2 }),
    item('arco', { name: 'Arco', kind: 'weapon', equipped: true, damage: '1d8', proficiency: 'disparo' }),
    item('faca', { name: 'Faca', kind: 'weapon', prepared: false }),
    item('escudo', { name: 'Escudo', kind: 'shield', equipped: true, defense: 3 }),
    item('colete', { name: 'Colete', kind: 'armor', defense: 2 }),
    item('kit', { name: 'Kit', kind: 'kit', spaces: null }),
  ],
  cards: [
    carta('a', { cost: 2, description: 'Mais dano.' }), carta('b', { suit: 'controle', cost: null }),
    carta('c', { suit: 'efeitos', known: false }), carta('d', { suit: 'utilidade', carried: false }), carta('e', { suit: '' }),
  ],
  manifestations: [
    manifestacao('clarao', { name: 'Clarão', time: 'livre', range: 'medio', damage: '1d6' }),
    manifestacao('muro', { effects: ['protecao', 'dano'], time: 'completa' }), manifestacao('sem-custo', { subtotal: null }),
  ],
  conditions: [
    { id: 'tonto', name: 'Tonto', description: '', origin: '', target: 'percepcao', value: -2, duration: 'round', remaining: 2 },
    { id: 'fim', name: 'Lento', description: '', origin: '', target: 'movement', value: -2, duration: 'round', remaining: 0 },
    { id: 'marca', name: '', description: 'Brilha no escuro', origin: '', target: '', value: 0, duration: 'manual', remaining: 0 },
    { id: 'medo', name: 'Medo', description: '', origin: '', target: 'luta', value: -1, duration: 'scene', remaining: 1 },
  ],
  implants: [
    { id: 'olho', name: 'Olho', description: '', cybernetic: true, days: 12, installed: true },
    { id: 'placa', name: 'Placa', description: '', cybernetic: false, days: 1, installed: false },
  ],
})
export const TODAS: [string, Sheet][] = [['vazia', vazia()], ['rascunho', rascunho()], ['recruta', recruta()], ['completa', completa()]]
