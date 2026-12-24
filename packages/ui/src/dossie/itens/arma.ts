// Machadinha da folha 26. As coordenadas são as do recorte ampliado da folha; `giro` leva para a caixa.
import { oval, type Desenho, type Parte } from './partes'

const ESCALA = .2
const CUBO = 'M404 82Q412 70 428 76L560 138Q576 146 570 162L516 296Q508 312 492 306L332 244Q316 236 322 220Z'
const LAMINA = 'M338 244L502 308C468 346 446 392 444 448C442 530 462 604 486 672C400 692 262 660 164 580C244 486 304 372 338 244Z'
const COLO = 'M548 188L676 282L604 410L478 336Z'
const CABO = 'M668 278L1140 556L1046 708L598 404Z'
const PONTA = 'M1132 550C1190 578 1222 624 1216 678C1208 750 1124 766 1040 704Z'

// Cabo enrolado: cada volta é uma peça, com a quina de cima clara e a de baixo na sombra.
const alto = (t: number) => [668 + 472 * t, 278 + 278 * t + Math.sin(t * Math.PI) * -6] as const
const baixo = (t: number) => [598 + 448 * t, 404 + 304 * t + Math.sin(t * Math.PI) * 8] as const
const entre = (a: readonly [number, number], b: readonly [number, number], k: number) => `${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k}`
const VOLTAS: Parte[] = Array.from({ length: 7 }, (_, i): Parte[] => {
  const a = alto(i / 7), b = alto((i + 1) / 7), c = baixo((i + 1) / 7), d = baixo(i / 7)
  return [
    [`M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}L${d.join(' ')}Z`, 'creme', 2.2],
    [`M${entre(a, d, .72)}L${entre(b, c, .72)}L${entre(b, c, .95)}L${entre(a, d, .95)}Z`, 'creme-sombra', 0],
    [`M${entre(a, d, .07)}L${entre(a, b, .24)}L${entre(d, c, .24)}L${entre(d, a, .1)}Z`, 'creme-luz', 0],
  ]
}).flat()

export const ARMA: Desenho = {
  giro: `translate(120 65) scale(${ESCALA}) translate(-688 -412)`, escala: ESCALA,
  cinta: { x: 135, y: 76, angulo: 11, acima: 40, abaixo: 56 },
  silhueta: [CABO, PONTA, COLO, LAMINA, CUBO],
  pecas: [
    [COLO, 'ferro'], ['M548 188L676 282L656 318L530 228Z', 'metal', 0], ['M512 278L636 354L604 410L478 336Z', 'aco', 0], ['M512 278L636 354', 'tinta', 1.25],
    ...VOLTAS,
    [PONTA, 'ferro'], ['M1132 550C1184 576 1212 610 1216 652C1190 612 1150 592 1106 590Z', 'metal-luz', 0],
    ['M1040 704C1100 748 1180 752 1208 708C1168 726 1120 718 1068 668Z', 'aco', 0],
    [oval(1142, 664, 40), 'metal', 2], [oval(1144, 668, 26), 'tinta', 0],
    [LAMINA, 'ferro'], ['M338 244L372 258C340 370 292 470 230 512L164 580C244 486 304 372 338 244Z', 'metal-luz', 0],
    ['M466 326L502 308C468 346 446 392 444 448C442 530 462 604 486 672L462 586C430 500 428 402 466 326Z', 'metal', 0],
    ['M164 580L230 512C300 562 392 590 464 586L486 672C400 692 262 660 164 580Z', 'folha', 2],
    ['M196 582C290 644 390 668 476 662L486 672C400 692 262 660 164 580Z', 'luz', 0],
    ['M330 246L500 310L486 336L318 272Z', 'aco', 1.5],
    [CUBO, 'ferro'], ['M404 82Q412 70 428 76L350 254L332 244Q316 236 322 220Z', 'metal', 1.5],
    ['M428 76L560 138Q576 146 570 162L560 186L414 116Z', 'metal', 0], ['M424 84L560 148L556 160L420 96Z', 'metal-luz', 0],
    ['M342 222L516 290L508 306L492 306L332 244Z', 'aco', 0], ['M434 104L362 248', 'aco', 1.25],
  ],
}
