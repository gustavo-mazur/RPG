// Desenhos da folha 18 na grade de 24. Silhueta cheia com cortes vazados, para servir em qualquer fundo.
// Os naipes não estão aqui: vêm de ../../icones, sem mudar o traçado.
import { recuar, type Contorno } from '../moldura/contorno'

/** Peça cheia (`evenodd`: forma dentro de forma vira furo) ou traço com espessura. */
export type Peca = string | { d: string; traco: number }
export type Desenho = readonly Peca[]

const n = (v: number) => +v.toFixed(2)
const circulo = (x: number, y: number, r: number) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

/** Marca do mostrador: retângulo na direção `graus`, entre dois raios. */
function marca(x: number, y: number, graus: number, de: number, ate: number, largura: number) {
  const a = graus * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), l = largura / 2
  const p = (r: number, s: number) => `${n(x + dx * r - dy * s)} ${n(y + dy * r + dx * s)}`
  return `M${p(de, -l)}L${p(ate, -l)}L${p(ate, l)}L${p(de, l)}Z`
}

/** Faces de um dado separadas por um vão igual em todas as arestas. */
type Face = readonly (readonly [number, number])[]
function facetar(faces: readonly Face[], vao = .6): Desenho {
  return [faces.map(face => {
    const c: Contorno = face.map(([x, y]) => ({ x: { f: 0, px: x }, y: { f: 0, px: y } }))
    return `M${recuar(c, vao).map(p => `${n(p.x.px)} ${n(p.y.px)}`).join('L')}Z`
  }).join('')]
}

const d4 = facetar([
  [[12, 0], [12, 14.6], [0, 22.4]], [[12, 0], [24, 22.4], [12, 14.6]], [[12, 14.6], [24, 22.4], [0, 22.4]],
])
const d6 = facetar([
  [[12, .4], [22.4, 6], [12, 11.8], [1.6, 6]], [[1.6, 6], [12, 11.8], [12, 23.6], [1.6, 18]], [[12, 11.8], [22.4, 6], [22.4, 18], [12, 23.6]],
])
const d8 = facetar([
  [[12, 0], [12, 12], [1.4, 12]], [[12, 0], [22.6, 12], [12, 12]], [[1.4, 12], [12, 12], [12, 24]], [[12, 12], [22.6, 12], [12, 24]],
])
const d10 = facetar([
  [[12, 0], [5.6, 17.8], [0, 13]], [[12, 0], [18.4, 17.8], [12, 23.8], [5.6, 17.8]], [[12, 0], [24, 13], [18.4, 17.8]],
])

/** Ponto de um polígono regular; 0 grau aponta para cima. */
const giro = (raio: number, graus: number): readonly [number, number] =>
  [12 + raio * Math.sin(graus * Math.PI / 180), 12 - raio * Math.cos(graus * Math.PI / 180)]
const d12 = facetar([
  [0, 1, 2, 3, 4].map(i => giro(6.6, i * 72)),
  ...[0, 1, 2, 3, 4].map(i => [giro(6.6, i * 72), giro(12, i * 72), giro(12, i * 72 + 36), giro(12, i * 72 + 72), giro(6.6, i * 72 + 72)]),
])
// O d20 da folha tem o mesmo hexágono do d6. Aqui ele rola 30 graus e o contorno fica diferente.
const d20 = facetar([
  [0, 1, 2].map(i => giro(7, i * 120 + 30)),
  ...[0, 1, 2].flatMap(i => {
    const a = i * 120 + 30, v = giro(7, a)
    return [
      [v, giro(12.3, a), giro(12.3, a + 60)], [v, giro(12.3, a + 60), giro(7, a + 120)],
      [giro(7, a + 120), giro(12.3, a + 60), giro(12.3, a + 120)],
    ]
  }),
], .5)

export const DESENHOS = {
  jogar: d4,
  personagem: ['M9.2 1.5H14.8L17.2 3.9V8.8L14.4 13H9.6L6.8 8.8V3.9Z', 'M1 22.5V18L3 15.6L8 13.9L10.4 15.6H13.6L16 13.9L21 15.6L23 18V22.5Z'],
  essencia: ['M12 .5Q13.8 10.2 23.5 12Q13.8 13.8 12 23.5Q10.2 13.8 .5 12Q10.2 10.2 12 .5ZM12 6.6Q11 11 6.6 12Q11 13 12 17.4Q13 13 17.4 12Q13 11 12 6.6Z'],
  mochila: [
    'M7.6 4.8V2.4L9.2 .8H14.8L16.4 2.4V4.8H14.2V2.9H9.8V4.8Z',
    'M6 5.9H18L19.6 7.5V13.3H14.2V11.9H9.8V13.3H4.4V7.5Z', 'M4.4 14.7H9.8V16.7H14.2V14.7H19.6V21.6L18 23.2H6L4.4 21.6Z',
    'M3 12.2V20.8H1.9L.4 19.3V13.7L1.9 12.2Z', 'M21 12.2V20.8H22.1L23.6 19.3V13.7L22.1 12.2Z',
  ],
  perfil: ['M3.6 1.5H20.4L22.2 3.3V20.7L20.4 22.5H3.6L1.8 20.7V3.3ZM10.4 5.2L8.7 6.9V9.9L10.4 11.6H13.6L15.3 9.9V6.9L13.6 5.2ZM8.2 13.2L5.8 15.6V18.8H18.2V15.6L15.8 13.2Z'],
  anotacoes: ['M4.6 1.2H21L22.6 2.8V21.2L21 22.8H4.6V20H1.4V17.4H4.6V14.6H1.4V12H4.6V9.2H1.4V6.6H4.6V3.8ZM8.4 7V9.2H18.8V7ZM8.4 11.8V14H16.4V11.8Z'],
  pv: ['M12 .5C14.6 5.8 20.2 10.6 20.2 15.4C20.2 20 16.5 23.5 12 23.5C7.5 23.5 3.8 20 3.8 15.4C3.8 10.6 9.4 5.8 12 .5ZM6.6 14.4C6 17.8 8 20.6 11 21L11.3 19.2C9.2 18.8 8 17 8.4 14.7Z'],
  pe: [
    'M3 .8H21V4.4H3ZM3 19.6H21V23.2H3Z',
    'M5 5.4H19V8.8L15.2 12L19 15.2V18.6H5V15.2L8.8 12L5 8.8ZM7.4 6.4V8L12 11.4L16.6 8V6.4ZM12 13.2L7.4 16.6V17.6H16.6V16.6Z',
  ],
  sobrecarga: [
    `M.8 20V16.6A11.2 11.2 0 0 1 23.2 16.6V20H18.9V16.6A6.9 6.9 0 0 0 5.1 16.6V20Z${[-90, -58, -29, 0, 29, 58, 90].map(g => marca(12, 16.6, g, 7, 9.2, 1.3)).join('')}`,
    `M11 15.6L16.4 11.2L13.4 17.4Z${''}`, circulo(12, 17.2, 2.6),
  ],
  defesa: [`M5 1.5H19L22.5 5V19L19 22.5H5L1.5 19V5Z${[[5.8, 5.8], [18.2, 5.8], [5.8, 18.2], [18.2, 18.2]].map(([x, y]) => circulo(x, y, 1.6)).join('')}`],
  desarmado: [
    'M4.4 3.4H7.6V8.4H4.4Z', 'M8.7 2.2H11.9V7.6L10.9 8.4H8.7Z', 'M13 2.2H16.2V9.4H13Z',
    'M17.3 3.4H20.6L21.6 4.4V14.6L18 18.4V23H7.4V18.4L2 13.4V10.6L3.2 9.4H10.6V11.2H7.6V12.4H11.8V10.6H17.3Z',
  ],
  machadinha: ['M3.6 3H8V23H3.6Z', 'M9.2 5.4C13 5.4 16 3.8 17.8 .8C22.6 5 22.8 12.6 18.4 17.4C16.6 14.2 13.8 12.4 9.2 12.4Z'],
  esquivar: [
    circulo(19.6, 4.4, 2.8),
    { d: 'M14.6 9.2L11.4 14.4', traco: 4.4 }, { d: 'M15.4 8.8L18 12.2H21.4', traco: 2.2 }, { d: 'M14.6 8H11.2L8.8 11', traco: 2.2 },
    { d: 'M11.6 14.2L16.2 16.8L14.6 22', traco: 2.6 }, { d: 'M11 14.8L6.4 22', traco: 2.6 },
    { d: 'M4.4 5H10.6M2.4 8.6H8M.6 12.2H6.4', traco: 1.4 },
  ],
  bloquear: ['M.6 10.8H7.2V13.2H.6Z', 'M11.4 .8H20.8L23.2 3.2V19.4L19.6 23.2H12.6L9 19.4V3.2ZM14.7 5V19H17.5V5Z'],
  combate: ['M22.9 1.1L22 5.8L12.6 15.2L8.8 11.4L18.2 2Z', 'M6.2 10L14 17.8L12.4 19.4L4.6 11.6Z', 'M6.6 14.6L9.4 17.4L4 22.8L1.2 20Z'],
  guardiao: ['M2.6 1.2H21.4V14.6L12 23.2L2.6 14.6ZM10.4 5V17.6H13.6V5Z'],
  introspeccao: [`M.4 12Q5.6 4.6 12 4.6Q18.4 4.6 23.6 12Q18.4 19.4 12 19.4Q5.6 19.4 .4 12Z${circulo(12, 12, 4.7)}${circulo(12, 12, 2.4)}`],
  desfazer: ['M8.8 1.8V6.2H15A7.8 7.8 0 0 1 15 21.8H12.6V17.8H15A3.8 3.8 0 0 0 15 10.2H8.8V14.6L1.2 8.2Z'],
  historico: [`${circulo(12, 12, 11)}M10.6 5V14.6H18.2V11.8H13.4V5Z`],
  compartilhar: [circulo(18.8, 4.8, 3.9), circulo(5.2, 12, 3.9), circulo(18.8, 19.2, 3.9), { d: 'M18.8 4.8L5.2 12L18.8 19.2', traco: 2.2 }],
  buscar: [{ d: 'M3 9.6a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z', traco: 2.6 }, { d: 'M14.2 14.2L21.4 21.4', traco: 3.4 }],
  mais: ['M10 4H14V10H20V14H14V20H10V14H4V10H10Z'],
  menos: ['M4 10H20V14H4Z'],
  d4, d6, d8, d10, d12, d20,
} satisfies Record<string, Desenho>

export type NomeIcone = keyof typeof DESENHOS
export type Faces = 4 | 6 | 8 | 10 | 12 | 20
