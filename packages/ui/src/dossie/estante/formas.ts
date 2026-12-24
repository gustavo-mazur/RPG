import { recortar, type Contorno, type Medida } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada, type Desenho } from '../moldura/Moldura'
import { TRACO } from '../moldura/nanquim'

/**
 * Faz o pé da moldura obedecer a `--dv-falta`: a chapa termina antes, sem perder o contorno.
 * É assim que a pasta abre e fecha só com `clip-path`.
 */
const COORDENADA = String.raw`(?:calc\([^)]*\)|-?[\d.]+(?:px|%)?)`
/** Só o segundo número de cada ponto é altura. */
const PONTO = new RegExp(`(${COORDENADA}) (${COORDENADA})`, 'g')
const recolhivel = (desenho: Desenho): Desenho => desenho.map(estilo => ({
  ...estilo,
  clipPath: String(estilo.clipPath).replace(PONTO, (_, x: string, y: string) => `${x} ${y
    .replace('100%', 'calc(100% - var(--dv-falta, 0px))')
    .replace(/^(calc\()?50%/, '$1calc(50% - var(--dv-falta, 0px) / 2)')}`),
}))

/** Metal em volta, espessura escura embaixo e, dentro, `fundo`. */
const movel = (fundo: string, pe: number): Camada[] => [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-luz)', recuo: TRACO.grosso, margem: [0, 0, pe, 0] },
  { cor: 'var(--dv-metal-sombra)', recuo: TRACO.grosso, margem: [2, 0, pe, 0] },
  { cor: 'var(--dv-metal)', recuo: TRACO.grosso, margem: [2, 0, pe + 3.5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 13, margem: [0, 0, pe, 0] },
  { cor: fundo, recuo: 16, margem: [0, 0, pe, 0] },
]
export const ARMARIO = recolhivel(desenhar(recortar({ corte: [0, 22] }), movel('var(--dv-chassi)', 6)))
export const PLACA = desenhar(recortar({ corte: 22 }), [...movel('var(--dv-folha)', 1),
  { cor: 'var(--dv-folha-luz)', recuo: 16, espessura: 2, margem: [0, 0, 1, 0] }])

/** Prateleira funda: paredes em volta, filete claro no pé e o fundo mais escuro. */
export const ENCAIXE = recolhivel(desenhar(recortar({ corte: 9 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.medio },
  { cor: 'var(--dv-chassi-face)', recuo: TRACO.medio, margem: [0, 0, 2.5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 6, margem: [0, 0, 1.5, 0] },
  { cor: 'var(--dv-chassi-fundo)', recuo: 7.75, margem: [0, 0, 1.5, 0] },
]))

const m = (f: number, px: number): Medida => ({ f, px })
const p = (xf: number, x: number, yf: number, y: number) => ({ x: m(xf, x), y: m(yf, y) })
/** Ficha da pasta: cortes grandes e, à direita, o picote de quatro dentes, contado do alto. */
const ficha: Contorno = [
  p(0, 0, 0, 11), p(0, 11, 0, 0), p(1, -11, 0, 0), p(1, 0, 0, 11),
  ...[11, 18, 25, 32].flatMap(y => [p(1, -3, 0, y + 2), p(1, -3, 0, y + 5), p(1, 0, 0, y + 7)]),
  p(1, 0, 1, -11), p(1, -11, 1, 0), p(0, 11, 1, 0), p(0, 0, 1, -11),
]
/**
 * Papel com espessura: a lateral aparece embaixo, separada da face por um fio de tinta.
 * O contorno de fora é o fundo da prateleira; recuar os dentes os quebraria.
 */
export const FICHA = recolhivel(desenhar(ficha, [
  { cor: 'var(--dv-folha-sombra)' },
  { cor: 'var(--dv-tinta)', margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-folha-luz)', margem: [0, 0, 5.75, 0] },
  { cor: 'var(--dv-folha)', margem: [2, 0, 5.75, 0] },
]))
const liso = recortar({ corte: 12 })
export const FICHA_ESCURA = recolhivel(desenhar(liso, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha)', recuo: 1.5 },
  { cor: 'var(--dv-chassi)', recuo: 4 },
]))
export const FOCO = recolhivel(desenhar(ficha, foco))
