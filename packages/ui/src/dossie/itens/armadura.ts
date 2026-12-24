// Colete de placas: gola, ombreiras com fivela, placa do peito, três lâminas e bolsos.
import { caixa, rebite, type Desenho, type Parte } from './partes'

const COLETE = 'M70 8L96 4C100 26 140 26 144 4L170 8L176 38Q182 52 202 56L190 126H50L38 56Q58 52 64 38Z'
const lamina = (y: number, x: number): Parte[] => [
  [caixa(x, y, 240 - 2 * x, 14, 5), 'ferro'], [`M${x + 6} ${y + 2}H${234 - x}v3H${x + 6}Z`, 'metal-luz', 0], [`M${x + 4} ${y + 10}H${236 - x}l-3 3H${x + 7}Z`, 'aco', 0],
]
const bolso = (x: number): Parte[] => [
  [caixa(x, 80, 26, 30, 4), 'lona'], [`M${x} 84l4-4h18l4 4v8H${x}Z`, 'lona-luz', 1.5], [caixa(x + 9, 89, 8, 8, 2), 'metal', 1.5],
]
const ombro = (x: number): Parte[] => [
  [`M${x} 8h18l4 34h-20Z`, 'lona-sombra'], [`M${x + 3} 11h4l3 28h-4Z`, 'lona', 0], [caixa(x, 24, 22, 12, 3), 'metal'], [`M${x + 6} 28h10v4h-10Z`, 'tinta', 0],
]

export const ARMADURA: Desenho = {
  cinta: { x: 120, y: 72, angulo: 0, acima: 66, abaixo: 56 },
  silhueta: [COLETE],
  pecas: [
    [COLETE, 'lona'], ['M72 10L95 7L97 18L71 22ZM145 7L168 10L169 22L143 18Z', 'lona-luz', 0],
    ['M186 62L198 58L188 123H172L176 70ZM54 122H186L190 126H50Z', 'lona-sombra', 0],
    ['M96 6C100 28 140 28 144 6L150 7C146 38 94 38 90 7Z', 'lona-sombra', 1.75],
    ['M60 56Q70 52 74 42M180 56Q170 52 166 42M62 62L68 118M178 62L172 118', 'lona-sombra', 1.25],
    ...ombro(68), ...ombro(150),
    [caixa(66, 38, 108, 44, 11), 'ferro', 2.4], ['M77 40h86l8 8H69Z', 'metal-luz', 0], ['M68 70L78 80h84l10-10v3l-10 9H78l-10-9Z', 'aco', 0],
    [caixa(76, 46, 88, 26, 7), 'metal', 1.25],
    ...lamina(86, 70), ...lamina(101, 66), ...bolso(46), ...bolso(168),
    ...[[76, 47], [164, 47], [76, 73], [164, 73]].flatMap(([x, y]) => rebite(x!, y!, 4.5)),
  ],
}
