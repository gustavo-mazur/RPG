// Item genérico: rolo de campanha, de lona, com a ponta enrolada, duas amarras de corda e a etiqueta.
import { oval, type Desenho, type Parte } from './partes'

const ROLO = 'M44 26H196C222 26 232 48 232 68S222 112 196 112H44C20 112 8 90 8 68S20 26 44 26Z'
const ABA = 'M52 26H186V66L178 74H60L52 66Z'
const corda = (x: number): Parte[] => [
  [`M${x} 23q7-3 14 0q6 46 0 92q-7 3-14 0q6-46 0-92Z`, 'creme', 2.4],
  [`M${x + 9} 26q5 44 0 86l4-1q5-42 0-85Z`, 'creme-sombra', 0],
  [`M${x + 2} 38l12 6M${x + 3} 52l12 6M${x + 3} 66l12 6M${x + 3} 80l12 6M${x + 2} 94l12 6`, 'creme-sombra', 1.5],
  [oval(x + 8, 88, 11, 8), 'creme', 2.4], [`M${x + 2} 86q6-5 12 0`, 'luz', 2], [`M${x + 4} 94l-7 24 9 2 5-23ZM${x + 11} 95l6 21 8-3-8-21Z`, 'creme', 1.75],
]

export const TROUXA: Desenho = {
  cinta: { x: 120, y: 68, angulo: 0, acima: 52, abaixo: 56 },
  // As cordas saem do rolo e o recorte as acompanha.
  silhueta: [ROLO, ...[66, 158].map(x => `M${x} 23q7-3 14 0q4 34 2 64l7 28-12 3-3-8-3 10-12-3 7-26q-4-34 0-68Z`)],
  pecas: [
    [ROLO, 'lona', 2.4], ['M44 29H196C210 29 220 36 225 46C208 38 196 38 186 38H52C40 38 30 40 22 46C27 35 33 29 44 29Z', 'lona-luz', 0],
    ['M16 90C24 104 32 110 44 110H196C212 110 222 100 227 88C214 96 204 98 190 98H48C34 98 24 96 16 90Z', 'lona-sombra', 0],
    [ABA, 'lona-luz', 2.4], ['M56 62L62 70H176L182 62V68L177 74H61L56 68Z', 'lona', 0], ['M58 31V63L64 68H174L180 63V31', 'lona-sombra', 1.25],
    // Ponta enrolada, vista de lado.
    [oval(36, 69, 26, 42), 'lona-sombra', 2.4], [oval(37, 69, 19, 32), 'lona-luz', 1.75], [oval(38, 70, 12, 21), 'lona-sombra', 1.75], [oval(39, 70, 5, 10), 'tinta', 0],
    ['M204 30C216 48 216 92 204 110', 'lona-sombra', 1.75], ['M214 34C226 52 226 86 214 106', 'lona-luz', 1.5],
    ...corda(66), ...corda(158),
    // Etiqueta presa por ilhós.
    ['M190 58L212 68', 'creme-sombra', 2], ['M192 66l20-4 8 6 4 24-26 6Z', 'folha', 2], ['M198 80l18-3M200 87l13-2', 'aco', 2], [oval(203, 68, 4), 'metal', 1.75], [oval(203, 68, 1.6), 'tinta', 0],
  ],
}
