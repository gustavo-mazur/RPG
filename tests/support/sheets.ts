// Fichas montadas à mão, sem importar o código do aplicativo, para que um erro no motor de
// regras não acabe escondido dentro dos próprios testes.
export type SheetJson = Record<string, any>

export function emptySheet(): SheetJson {
  return {
    name: '', player: '', motivation: '', rank: 'Recruta', squad: '', level: 1,
    attributes: { forca: 1, destreza: 1, vigor: 1, cognicao: 1, brio: 1, ser: 1 },
    aspects: { combate: 0, defesa: 0, criacao: 0, introspeccao: 0, manipulacao: 0, adaptacao: 0 },
    peAttribute: '', overloadAttribute: '', chosenAspects: [],
    skills: [], abilities: [], items: [], implants: [], proficiencies: [],
    essence: { concept: '', description: '', primaryForm: '', primaryEffect: '', forms: [], effects: [], suits: [] },
    cards: [], manifestations: [], conditions: [], adjustments: [], capacity: null,
    pv: 0, pe: 0, overload: 0, money: 0, round: 1,
  }
}

/**
 * Recruta válido (livro, cap. de criação). Vigor 3 dá PV 17. Ser 2 dá PE 6, e o ajuste leva a PE 8; Destreza 3 dá Defesa 13.
 * Reflexos em grau 2 usa d6 (Destreza 3) e os dados de perícia d4 e d6.
 * A manifestação Vendaval custa 3 PE; com a carta Impulso (2 PE) passa a custar 5 PE.
 */
export function recruit(name = 'Vento'): SheetJson {
  const s = emptySheet()
  return {
    ...s, name, player: 'Jogadora de teste',
    attributes: { forca: 1, destreza: 3, vigor: 3, cognicao: 1, brio: 1, ser: 1 },
    aspects: { combate: 2, defesa: 2, criacao: 0, introspeccao: 1, manipulacao: 0, adaptacao: 0 },
    adjustments: [{ target: 'pe', value: 2, reason: 'Treino extra' }],
    peAttribute: 'ser', overloadAttribute: 'vigor',
    skills: [
      { id: 'luta', source: 'combat', grade: 2 },
      { id: 'reflexos', source: 'defense', grade: 2 },
      ...['atletismo', 'resistencia', 'pontaria', 'conjuracao', 'percepcao']
        .map(id => ({ id, source: 'aspect', grade: 1 })),
      { id: 'artes', source: 'free', grade: 1 },
    ],
    abilities: ['bloqueio-firme', 'esquiva-instintiva', 'versatilidade'].map(id => ({ id })),
    trained: ['brancas', 'fogo'],
    essence: {
      ...s.essence, concept: 'Ar', primaryForm: 'Onda', primaryEffect: 'Dano',
      forms: ['emanacao'], effects: ['dano'], suits: ['ataque'],
    },
    cards: [{ id: 'impulso', name: 'Impulso', description: '', suit: 'ataque', cost: 2, known: true, carried: true }],
    manifestations: [{
      id: 'vendaval', name: 'Vendaval', description: '', form: 'emanacao', effects: ['dano'],
      time: 'padrao', range: 'curto', resolution: 'direct', complex: false,
      subtotal: 3, reason: 'Definido pelo mestre', damage: '2d6',
    }],
  }
}
