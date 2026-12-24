// Silhuetas do cartucho em unidades do viewBox. O cartucho escala por inteiro, então o SVG basta.
import { recortar, noCentro } from '../moldura/contorno'
import { folhaForte } from '../moldura/nanquim'
import { desenhar } from '../moldura/Moldura'

export type TipoDeCartucho = 'forma' | 'efeito'
export type Ponto = readonly [number, number]

/** Altura do corpo, sem os contatos de baixo. */
export const ALTURA = { normal: 176, compacta: 132 } as const
/** Na folha a forma é mais larga que o efeito: o hexágono é quase tão largo quanto alto. */
export const LARGURA = {
  forma: { normal: 184, compacta: 168 },
  efeito: { normal: 160, compacta: 160 },
} as const
/** Quanto os contatos passam do corpo. */
export const CONTATO = 16

/** Forma é hexágono de lados pontudos; efeito é octógono. Sentido horário. */
export function silhueta(tipo: TipoDeCartucho, h: number, w: number = LARGURA[tipo][h > 150 ? 'normal' : 'compacta']): Ponto[] {
  const l = w - 1, meio = h / 2
  if (tipo === 'forma') {
    const c = Math.round(w * .24)
    return [[c, 1], [w - c, 1], [l, meio], [w - c, h - 1], [c, h - 1], [1, meio]]
  }
  const c = h > 150 ? 37 : 30
  return [[c, 1], [w - c, 1], [l, c], [l, h - c], [w - c, h - 1], [c, h - 1], [1, h - c], [1, c]]
}

/** Contorno paralelo de um polígono convexo, `d` unidades para dentro (negativo sai). */
export function encolher(pontos: readonly Ponto[], d: number): Ponto[] {
  const n = pontos.length
  const retas = pontos.map(([x, y], i) => {
    const [bx, by] = pontos[(i + 1) % n], c = Math.hypot(bx - x, by - y)
    const dx = (bx - x) / c, dy = (by - y) / c
    return { x: x - dy * d, y: y + dx * d, dx, dy }
  })
  return retas.map((b, i) => {
    const a = retas[(i + n - 1) % n]
    const t = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / (a.dx * b.dy - a.dy * b.dx)
    return [a.x + a.dx * t, a.y + a.dy * t]
  })
}

/** Desloca só os pontos de cima (ou de baixo), para sobrar um filete da chapa de trás. */
export const chanfrar = (pontos: readonly Ponto[], cima: number, baixo: number): Ponto[] => {
  const meio = (Math.min(...pontos.map(p => p[1])) + Math.max(...pontos.map(p => p[1]))) / 2
  return pontos.map(([x, y]) => [x, y < meio - 1 ? y + cima : y > meio + 1 ? y - baixo : y])
}

export const pontos = (p: readonly Ponto[]) => p.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ')

/** Berço, `b` de largura: braços, fundo do encaixe e a chapa da frente. `s` é quanto o compacto encurta. */
export const berco = (b: number, s: number) => {
  const y = (v: number) => v - s
  return {
    fora: `M2 ${y(112)}L9 ${y(105)}H27V${y(148)}L50 ${y(171)}H${b - 50}L${b - 27} ${y(148)}V${y(105)}H${b - 9}L${b - 2} ${y(112)}V${y(212)}L${b - 14} ${y(224)}H14L2 ${y(212)}Z`,
    fundo: `M27 ${y(148)}L50 ${y(171)}H${b - 50}L${b - 27} ${y(148)}V${y(163)}L${b - 52} ${y(188)}H52L27 ${y(163)}Z`,
    boca: `M2 ${y(163)}H27L52 ${y(188)}H${b - 52}L${b - 27} ${y(163)}H${b - 2}`,
    luz: `M5 ${y(167)}H25.5L50.5 ${y(192)}H${b - 50.5}L${b - 25.5} ${y(167)}H${b - 5}M5 ${y(113)}L10.5 ${y(108)}H23M${b - 23} ${y(108)}H${b - 10.5}L${b - 5} ${y(113)}`,
    sombra: `M3.5 ${y(207)}H${b - 3.5}V${y(212)}L${b - 14.5} ${y(222.5)}H14.5L3.5 ${y(212)}Z`,
    lados: `M20 ${y(110)}h5.5V${y(160)}H20ZM${b - 25.5} ${y(110)}h5.5V${y(160)}h-5.5Z`,
  }
}

// Quadro do estojo, que estica e por isso usa a moldura comum. Os ressaltos são grossos: por fora o meio dos lados recua,
// e a janela do chassi entra mais nos cantos (lados e o degrau de baixo). O risco só aparece onde o aro é grosso.
const ressaltos = { de: { f: .22, px: 0 }, ate: { f: .8, px: 0 } }
const entreCantos = (px: number, fundo: number) => ({ de: { f: 0, px }, ate: { f: 1, px: -px }, fundo })
const quadro = recortar({ corte: 20, topo: noCentro(136, -14), lados: { ...ressaltos, fundo: 6 } })
const janela = recortar({ corte: 15, lados: { ...ressaltos, fundo: -5 }, base: entreCantos(92, -9) })
const em = (cor: string, recuo: number, cima = 0, baixo = 5) => ({ cor: `var(--dv-${cor})`, recuo, margem: [cima, 0, baixo, 0] as const })
const vao = (cor: string, folga: number, recuo = 0) =>
  ({ cor: `var(--dv-${cor})`, recuo, contorno: janela, margem: [29 - folga, 17 - folga, 16 - folga, 17 - folga] as const })
export const ESTOJO = desenhar(quadro, [
  { cor: 'var(--dv-tinta)' },
  em('trilho-sombra', 4, 0, 0),
  em('metal-luz', 4),
  em('metal', 7.5, 0, 8),
  { ...em('tinta', 11), espessura: 2 },
  { ...em('metal-luz', 13), espessura: 1.5 },
  vao('metal-sombra', 2),
  vao('tinta', 0),
  vao('chassi', 0, 3.5),
])
export const PLACA = desenhar(recortar({ corte: 13 }), [
  { cor: 'var(--dv-tinta)' },
  ...folhaForte({ margem: [0, 0, 3, 0], fio: 4 }),
])
