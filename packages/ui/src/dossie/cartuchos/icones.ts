// Um ícone para cada forma (p. 40) e cada efeito (p. 42 a 45), na grade de 24.
// As chaves são os ids de @rpg/catalog. Forma cheia dentro de forma cheia vira furo (`evenodd`).

/** Caminho cheio; com `traco`, linha de ponta redonda. */
export type PecaDoIcone = string | { d: string; traco: number }

const n = (v: number) => +v.toFixed(2)
const circulo = (x: number, y: number, r: number) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
/** Arco de `graus` para cada lado do eixo horizontal, à direita do centro. */
const onda = (x: number, r: number, graus: number) => {
  const dx = n(r * Math.cos(graus * Math.PI / 180)), dy = n(r * Math.sin(graus * Math.PI / 180))
  return `M${n(x + dx)} ${n(12 - dy)}A${r} ${r} 0 0 1 ${n(x + dx)} ${n(12 + dy)}`
}
/** Gira 45° em volta do meio da grade um ponto desenhado em pé. */
const girar = ([x, y]: [number, number]) => {
  const dx = x - 12, dy = y - 12, k = Math.SQRT1_2
  return [n(12 + (dx - dy) * k), n(12 + (dx + dy) * k)] as const
}
const inclinar = (...pontos: [number, number][]) => `M${pontos.map(p => girar(p).join(' ')).join('L')}Z`
/** Engrenagem de oito dentes. */
const engrenagem = `M${Array.from({ length: 8 }, (_, i) => [[-15, 9], [-9, 11.9], [9, 11.9], [15, 9]].map(([g, r]) => {
  const a = (i * 45 + g) * Math.PI / 180
  return `${n(12 + r * Math.sin(a))} ${n(12 - r * Math.cos(a))}`
}).join('L')).join('L')}Z`
/** Faixa de um disco da pilha. */
const disco = (y: number) => `M2.6 ${y}C3.6 ${n(y + 2.4)} 7.6 ${n(y + 3.4)} 12 ${n(y + 3.4)}S20.4 ${n(y + 2.4)} 21.4 ${y}V${n(y + 2.5)}C21.4 ${n(y + 4.6)} 17.2 ${n(y + 5.9)} 12 ${n(y + 5.9)}S2.6 ${n(y + 4.6)} 2.6 ${n(y + 2.5)}Z`

export const ICONES_ESSENCIA = {
  // Formas
  emanacao: [circulo(3.6, 12, 2.7), { d: onda(3.6, 6.8, 46), traco: 2.6 }, { d: onda(3.6, 11.9, 46), traco: 2.7 }, { d: onda(3.6, 17.2, 40), traco: 2.8 }],
  // Punho erguido: quatro dedos de alturas diferentes, o polegar dobrado por cima e o pulso.
  'fortificacao-revestimento': [
    { d: 'M7.6 4.4L8.4 9.6', traco: 3.5 }, { d: 'M12.2 2.6L12.6 9.6', traco: 3.5 }, { d: 'M16.8 3.2L16.8 9.8', traco: 3.5 }, { d: 'M21 5.6L20.6 10.4', traco: 3.3 },
    'M2.2 10.2C2.2 6.8 6 6.4 7 9L8.6 12.2H19L22.4 11.8C22.6 16 21 18.4 18.6 20V24H7.8V20.4C4.4 18.4 2.2 14.8 2.2 10.2ZM6.6 13.6C11.4 12.4 15.6 14.6 15 19C13.6 16.4 11 15.4 7.4 15.8Z',
  ],
  // Algo à parte surgindo sobre a base.
  conjuracao: ['M12 .4L20.4 4.8L12 9.2L3.6 4.8Z', 'M3.2 6.6L11.2 10.8V18.6L3.2 14.4ZM5.4 10.4V13.2L9 15.1V12.3Z', 'M20.8 6.6V14.4L12.8 18.6V10.8Z', 'M.8 17.4L4.6 15.8L12 19.8L19.4 15.8L23.2 17.4V19.6L12 24L.8 19.6Z'],
  // A mão que segura e comanda, com o punho da manga.
  manipulacao: [
    `${circulo(14, 6.4, 5.8)}M10.6 6.2C10.8 4 12.2 2.8 14.4 2.6L14.6 4.2C13 4.4 12.4 5 12.2 6.4Z`,
    'M.6 13H5V23.8H.6ZM2 20.2V21.8H3.6V20.2Z', 'M6.2 14.6C8.6 12.8 11 13.4 13 14.4L15.8 15.6C17.6 16.6 16.8 19 14.8 18.6L11 17.8L10.8 19L15.4 20L20.6 15.6C22.4 14.2 24.4 16.4 22.8 18L17.2 23.2H6.2Z',
  ],
  // O quadrado vira círculo, com a seta do caminho.
  transformacao: [
    'M1 13H9L11 15V23H3L1 21ZM4 16V20H8V16Z', `${circulo(17.4, 6.6, 6)}${circulo(17.4, 6.6, 2.4)}`,
    { d: 'M3.6 9.6C3.8 6 6 3.8 8.4 3.4', traco: 2.4 }, 'M7.2 .2L11.6 3.2L7.8 6.8Z', { d: 'M20.4 14.6C20.2 18.2 18 20.4 15.6 20.8', traco: 2.4 }, 'M16.8 24L12.4 21L16.2 17.4Z',
  ],
  // Efeitos de impacto e alteração
  // Espada: lâmina com sulco, guarda de pontas redondas, punho enfaixado e pomo.
  dano: [
    inclinar([12, -3], [15.3, 1.8], [15.3, 15], [8.7, 15], [8.7, 1.8]) + inclinar([11.45, 3], [12.55, 3], [12.55, 12.4], [11.45, 12.4]),
    { d: `M${girar([6.4, 16.5]).join(' ')}L${girar([17.6, 16.5]).join(' ')}`, traco: 3 },
    inclinar([10.1, 18], [13.9, 18], [13.9, 23.6], [10.1, 23.6]) + inclinar([10.1, 20.4], [13.9, 20.4], [13.9, 21.3], [10.1, 21.3]),
    circulo(...girar([12, 24.8]), 2.4),
  ],
  recuperacao: ['M12 23.4L2.4 13.8C-.6 10.8 -.2 5.6 3.2 3.2C6 1.2 10 1.8 12 4.6C14 1.8 18 1.2 20.8 3.2C24.2 5.6 24.6 10.8 21.6 13.8ZM10.2 7V10H7.2V13.8H10.2V16.8H13.8V13.8H16.8V10H13.8V7ZM3.4 8.6C3.6 6.6 4.8 5.4 6.8 5L7 6.4C5.8 6.8 5 7.4 4.8 8.8Z'],
  // Escudo com a faixa e o cadeado.
  protecao: [
    'M12 .2L22.4 3.4V11.4C22.4 17.4 18.4 21.6 12 24C5.6 21.6 1.6 17.4 1.6 11.4V3.4ZM4.2 5.3V11.4C4.2 16 7.2 19.2 12 21.2C16.8 19.2 19.8 16 19.8 11.4V5.3L12 2.9Z',
    'M5.4 7.6H18.6V11.4C18.6 13 18.2 14.4 17.6 15.4H6.4C5.8 14.4 5.4 13 5.4 11.4ZM9.4 11V10C9.4 7.8 14.6 7.8 14.6 10V11H13.2V10.2C13.2 9.2 10.8 9.2 10.8 10.2V11ZM8.6 11H15.4V14.6H8.6Z',
  ],
  // Cabeça de perfil (testa, nariz, boca, queixo) com o alvo.
  condicao: [`M10.2 .4C16.2 .2 20.4 4.4 20.4 9.6L23 13.8C23.6 14.8 23 15.4 21.4 15.4V16.8L20.2 17.6L21 18.4C20.8 20.2 19.6 20.8 17.4 20.6L15.8 20.4V23.6H5.8V17.8C3 15.8 1.2 12.8 1.2 9.8C1.2 4.6 5 .6 10.2 .4Z${circulo(10.8, 10, 6)}${circulo(10.8, 10, 3.8)}${circulo(10.8, 10, 1.7)}`],
  // Estrutura e interação
  movimentacao: ['M13.4 3.4L23.8 12L13.4 20.6V15.4H9V8.6H13.4Z', { d: 'M3.6 5.6H10', traco: 2.6 }, { d: 'M1.6 12H5.8', traco: 2.6 }, { d: 'M4.6 18.4H10.6', traco: 2.6 }],
  // Muro com o último bloco descendo no lugar.
  construcao: ['M12.4 1.6L21.8 0L22.6 4.6L13.2 6.2Z', 'M1 7H10.4V11.6H1Z', 'M1 13.2H6V17.8H1Z', 'M7.4 13.2H16.6V17.8H7.4Z', 'M18 13.2H23V17.8H18Z', 'M1 19.2H11.2V23.8H1Z', 'M12.8 19.2H23V23.8H12.8Z'],
  // Martelo batendo na bigorna.
  fortificacao: [
    'M7.6 1.6L13.4 .2L16 3L14.8 4L17 5.4L22.8 8.2L21.4 10.6L15.6 7.6L13.6 6.4L12.4 8.2L8.4 5.6Z',
    'M6 11.4H23.6V14.6C20.4 15.2 18 16.4 17.2 18.4H10.4C9.6 16 5 15 .8 12.6V11.4ZM9 13V14H20.4V13Z', 'M10.6 19.4H17L17.8 21H20.6V23.8H6.6V21H9.8Z',
  ],
  // Frasco: boca, gargalo, líquido e bolhas.
  transmutacao: [`M7 .4H17V3.8H15.6V8.6L22.2 19.4C23.6 21.8 22.2 23.8 19.8 23.8H4.2C1.8 23.8 .4 21.8 1.8 19.4L8.4 8.6V3.8H7ZM10.8 3.8V9.4L7.6 14.6C10 13.4 12.4 15.8 16.4 14.6L13.2 9.4V3.8Z${circulo(8.8, 19, 1.9)}${circulo(14.8, 20.4, 1.3)}${circulo(14.6, 17, .9)}`],
  // Antena no pedestal, com o que ela capta.
  percepcao: [
    'M2.4 4.4L18.4 20.4C13.6 23.4 7.4 22.6 3.8 19C.2 15.4 -.6 9.2 2.4 4.4ZM3.2 9C2.8 12.4 3.8 15.4 5.8 17.4L7 16.2C5.2 14.4 4.6 12 4.8 9.6Z',
    'M5 21.4H10.6L13 24H2.6Z', { d: 'M11 13L15.6 8.4', traco: 2.4 }, circulo(16.4, 7.6, 2.6), { d: 'M13.4 1.6a9 9 0 0 1 9 9', traco: 2.4 },
  ],
  // Controle e prolongamento
  aceleracao: ['M5.4 2.8H11L17.4 12L11 21.2H5.4L11.8 12Z', 'M13.4 2.8H17.6L24 12L17.6 21.2H13.4L19.8 12Z', { d: 'M1.4 7H4.4', traco: 2.2 }, { d: 'M1.4 12H7', traco: 2.2 }, { d: 'M1.4 17H4.4', traco: 2.2 }],
  duracao: ['M8.4 .2H15.6V3.2H13.4V5H10.6V3.2H8.4Z', 'M17.8 4.6L20 2.4L23 5.4L20.8 7.6Z', `${circulo(12, 14, 9.9)}${circulo(12, 14, 7.4)}`, 'M10.8 13.4V8.2C15 7.6 18.6 11 17.8 15.2H12.6Z', circulo(11.8, 14.2, 1.7)],
  espaco: ['M.6 .6H10L7.2 3.4L10.8 7L7 10.8L3.4 7.2L.6 10Z', 'M23.4 .6V10L20.6 7.2L17 10.8L13.2 7L16.8 3.4L14 .6Z', 'M23.4 23.4H14L16.8 20.6L13.2 17L17 13.2L20.6 16.8L23.4 14Z', 'M.6 23.4V14L3.4 16.8L7 13.2L10.8 17L7.2 20.6L10 23.4Z', circulo(12, 12, 1.9)],
  // Manipulação mecânica
  aprimoramento: [`${engrenagem}${circulo(12, 12, 6.8)}`, 'M12 6.6L17 12H14.1V16.8H9.9V12H7Z'],
  acumulo: ['M2.6 4C2.6 -.6 21.4 -.6 21.4 4S2.6 8.6 2.6 4Z', disco(5.9), disco(11.6), disco(17.3)],
  // Dois recursos trocando de lugar.
  conversao: ['M2 11.4C2 6.4 5.6 3.6 10 3.6H13.6V.2L22.8 6L13.6 11.8V8.4H10C8 8.4 6.8 9.6 6.8 11.4Z', 'M22 12.6C22 17.6 18.4 20.4 14 20.4H10.4V23.8L1.2 18L10.4 12.2V15.6H14C16 15.6 17.2 14.4 17.2 12.6Z', 'M12 9.6L14.4 12L12 14.4L9.6 12Z'],
  transferencia: ['M.4 14.6H9.6V23.8H.4ZM3.4 17.6V20.8H6.6V17.6Z', 'M14.4 14.6H23.6V23.8H14.4ZM16.8 17V21.4H21.2V17Z', { d: 'M5 11.8C5 2 19 1.2 19 7.6', traco: 3 }, 'M13.8 6.6H24L19 13Z'],
  // Sinal de parada com aro.
  interrupcao: ['M7 .4H17L23.6 7V17L17 23.6H7L.4 17V7ZM7.9 2.6L2.6 7.9V16.1L7.9 21.4H16.1L21.4 16.1V7.9L16.1 2.6Z', 'M8.8 4.6H15.2L19.4 8.8V15.2L15.2 19.4H8.8L4.6 15.2V8.8ZM7.2 10.2V13.8H16.8V10.2Z'],
} satisfies Record<string, readonly PecaDoIcone[]>

export type NomeIconeEssencia = keyof typeof ICONES_ESSENCIA
