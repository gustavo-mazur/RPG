// Desenho da folha 37 em unidades próprias. Há duas medidas: a larga (a da folha) e a estreita (celular).
import { recortar } from '../moldura/contorno'
import { desenhar } from '../moldura/Moldura'

export type Caixa = readonly [x: number, y: number, largura: number, altura: number]

export type Medidas = {
  w: number; h: number
  /** Envelope: laterais, alto das costas, canto da boca, bico da boca e base. */
  x0: number; x1: number; topo: number; lado: number; bico: number; base: number
  lacre: { x: number; y: number; r: number }
  /** Carta: laterais, alto, pé e a posição do picote (x na larga, y na estreita). */
  carta: { x0: number; x1: number; y0: number; y1: number; picote: number; deitado: boolean }
  /** Quanto a carta fica abaixo com o envelope lacrado, e quanto ela desce para sumir de vez ao entrar. */
  desce: number; fundo: number
  furos: { x: number; ys: number[] }
  titulo: Caixa; campanha: Caixa; risco: Caixa; mestre: Caixa; rolos: Caixa
  entrar: Caixa; recusar: Caixa; placa1: Caixa; placa2: Caixa; etiqueta: Caixa
}

export const LARGA: Medidas = {
  w: 1080, h: 638, x0: 32, x1: 1046, topo: 242, lado: 258, bico: 402, base: 624,
  lacre: { x: 539, y: 370, r: 80 },
  carta: { x0: 63, x1: 1013, y0: 10, y1: 470, picote: 605, deitado: false },
  desce: 264, fundo: 402,
  furos: { x: 118, ys: [72, 128, 184, 240] },
  titulo: [164, 14, 430, 92], campanha: [168, 108, 420, 78], risco: [168, 194, 397, 3],
  mestre: [168, 209, 424, 62], rolos: [627, 112, 331, 82],
  entrar: [172, 472, 427, 60], recusar: [630, 472, 273, 60],
  placa1: [81, 546, 462, 64], placa2: [565, 546, 425, 64], etiqueta: [262, 470, 554, 68],
}

export const ESTREITA: Medidas = {
  w: 400, h: 722, x0: 10, x1: 390, topo: 322, lado: 338, bico: 408, base: 708,
  lacre: { x: 200, y: 390, r: 46 },
  carta: { x0: 22, x1: 378, y0: 10, y1: 356, picote: 256, deitado: true },
  desce: 338, fundo: 410,
  furos: { x: 44, ys: [46, 98, 150, 214] },
  titulo: [66, 20, 300, 52], campanha: [68, 76, 296, 98], risco: [68, 184, 296, 3],
  mestre: [68, 196, 296, 50], rolos: [45, 270, 310, 68],
  entrar: [34, 458, 332, 50], recusar: [34, 514, 332, 50],
  placa1: [24, 572, 352, 60], placa2: [24, 640, 352, 52], etiqueta: [28, 458, 344, 60],
}

export function envelope({ x0, x1, topo, lado, bico, base }: Medidas) {
  const cx = (x0 + x1) / 2, estreita = x1 < 500
  const pe = `V${base - 26}L${x1 - 26} ${base}H${x0 + 26}L${x0} ${base - 26}Z`
  const dobraY = estreita ? [base - 70, base - 88] : [base - 120, base - 146]
  const dx = estreita ? 20 : 38, perto = estreita ? 40 : 90
  return {
    costas: `M${x0 + 13} ${topo}H${x1 - 13}L${x1} ${topo + 13}${pe.replace('Z', '')}V${topo + 13}Z`,
    bolso: `M${x0} ${lado}L${cx} ${bico}L${x1} ${lado}${pe}`,
    fio: `M${x0 + 7} ${lado + 10}L${cx} ${bico + 10}L${x1 - 7} ${lado + 10}M${x0 + 8} ${lado + 16}V${base - 30}L${x0 + 29} ${base - 9}H${x1 - 29}L${x1 - 8} ${base - 30}V${lado + 16}`,
    dobras: `M${x0 + 8} ${dobraY[0]}L${x0 + dx} ${dobraY[1]}L${cx - perto} ${bico - 14}M${x1 - 8} ${dobraY[0]}L${x1 - dx} ${dobraY[1]}L${cx + perto} ${bico - 14}`,
    aba: `M${x0 + 14} ${topo}H${x1 - 14}L${x1} ${topo + 14}V${lado + 12}L${cx} ${bico + 15}L${x0} ${lado + 12}V${topo + 14}Z`,
    /** Aba levantada: nasce na borda de trás, entre os dois cantos, sem pontas sobrando. */
    verso: `M${x0 + 13} ${topo}H${x1 - 13}L${cx} ${bico + 15}Z`,
    versoFio: `M${x0 + 62} ${topo + 4}L${cx} ${bico + 1}L${x1 - 62} ${topo + 4}`,
    abaFio: `M${x0 + 7} ${lado + 4}L${cx} ${bico + 6}L${x1 - 7} ${lado + 4}`,
  }
}

/** As duas partes da carta e a linha do picote, inteira (tracejada) ou rasgada. */
export function carta({ carta: c }: Medidas) {
  const { x0, x1, y0, y1, picote: p, deitado } = c
  const de = deitado ? x0 + 10 : y0 + 14, ate = deitado ? x1 - 10 : y1
  const n = Math.round((ate - de) / 15)
  const pontos = Array.from({ length: n + 1 }, (_, i) => {
    const s = de + (ate - de) * i / n, v = p + (i === 0 || i === n ? 0 : (i % 2 ? 6 : -5) + (i % 3) - 1)
    return deitado ? [s, v] : [v, s]
  })
  const linha = (l: number[][]) => l.map(([x, y]) => `L${x} ${y}`).join('')
  const ida = linha(pontos), volta = linha([...pontos].reverse())
  if (deitado) {
    const antes = `M${x0} ${p - 10}V${y0 + 18}L${x0 + 18} ${y0}H${x1 - 18}L${x1} ${y0 + 18}V${p - 10}`
    const depois = `M${x1} ${p + 10}V${y1 - 14}L${x1 - 14} ${y1}H${x0 + 14}L${x0} ${y1 - 14}V${p + 10}`
    return {
      talao: `${antes}L${x1 - 10} ${p}H${x0 + 10}Z`, canhoto: `M${x0 + 10} ${p}H${x1 - 10}L${depois.slice(1)}Z`,
      talaoRasgado: `${antes}${volta}Z`, canhotoRasgado: `M${pontos[0].join(' ')}${ida}L${depois.slice(1)}Z`,
      picote: `M${x0 + 14} ${p}H${x1 - 14}`, rasgo: `M${pontos[0].join(' ')}${ida}`,
    }
  }
  // Canto cortado no alto e a mordida na lateral, como na folha.
  const a = `M${x0} ${y0 + 30}L${x0 + 30} ${y0}H${p - 15}`
  const esq = `H${x0}V134L${x0 + 8} 126V100L${x0} 92Z`
  const dir = `H${x1 - 30}L${x1} ${y0 + 30}V88L${x1 - 8} 96V122L${x1} 130V${y1}`
  return {
    talao: `${a}L${p} ${y0 + 14}V${y1}${esq}`, canhoto: `M${p} ${y0 + 14}L${p + 15} ${y0}${dir}H${p}Z`,
    talaoRasgado: `${a}${ida}${esq}`, canhotoRasgado: `M${p} ${y0 + 14}L${p + 15} ${y0}${dir}${volta}Z`,
    picote: `M${p} ${y0 + 24}V${y1}`, rasgo: `M${pontos[0].join(' ')}${ida}`,
  }
}

/** Ponta da aba levantada, no canto direito: a, b vão do bico ao canto e do alto das costas ao bico. */
export function espiada({ x0, x1, topo, bico }: Medidas) {
  const cx = (x0 + x1) / 2
  const P = (a: number, b: number) => `${+(cx + a * (x1 - cx)).toFixed(1)} ${+(topo + b * (bico - topo)).toFixed(1)}`
  return {
    buraco: `M${P(.14, .72)}C${P(.42, .42)} ${P(.62, -.22)} ${P(.82, -.3)}L${P(1, .04)}V${P(1, .1).split(' ')[1]}L${P(.2, .9)}Z`,
    papel: `M${P(.2, .78)}L${P(.82, .02)}L${P(.95, .13)}L${P(.3, .86)}Z`,
    picote: `M${P(.77, .08)}L${P(.89, .19)}`,
    ponta: `M${P(.06, .66)}C${P(.34, .34)} ${P(.54, -.46)} ${P(.78, -.44)}C${P(.9, -.43)} ${P(.9, -.3)} ${P(.82, -.26)}C${P(.62, -.14)} ${P(.45, .42)} ${P(.14, .74)}Z`,
    fio: `M${P(.12, .67)}C${P(.38, .36)} ${P(.56, -.34)} ${P(.79, -.35)}`,
  }
}

const botao = (face: string, luz: string) => desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-trilho-sombra)', recuo: 3 },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 3, 0] },
  { cor: 'var(--dv-tinta)', recuo: 7, margem: [0, 0, 3, 0] },
  { cor: luz, recuo: 9, margem: [0, 0, 3, 0] },
  { cor: face, recuo: 9, margem: [3, 0, 3, 0] },
])
export const ENTRAR = botao('var(--dv-chassi)', 'var(--dv-chassi-aresta)')
export const CLARO = botao('var(--dv-folha)', 'var(--dv-folha-luz)')
export const PLAQUINHA = desenhar(recortar({ corte: 13 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha)', recuo: 3 },
  { cor: 'var(--dv-tinta)', recuo: 6.5, espessura: 1.5 },
])
export const AMBAR = desenhar(recortar({ corte: 14 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-alerta)', recuo: 3 },
  { cor: 'var(--dv-tinta)', recuo: 6, espessura: 1.5 },
])
export const PLACA_CODIGO = desenhar(recortar({ corte: 24 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-sombra)', recuo: 3 },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [3, 0, 8, 0] },
  { cor: 'var(--dv-tinta)', recuo: 9, margem: [0, 0, 6, 0] },
  { cor: 'var(--dv-folha-luz)', recuo: 12, margem: [0, 0, 6, 0] },
  { cor: 'var(--dv-folha)', recuo: 12, margem: [2, 0, 6, 0] },
])
