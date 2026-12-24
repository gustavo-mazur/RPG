import { noCentro, recortar, type Contorno, type Medida } from '../moldura/contorno'
import { foco, metal } from '../moldura/materiais'
import { desenhar, type Camada, type Desenho } from '../moldura/Moldura'

const m = (f: number, px: number): Medida => ({ f, px })

// Medidores, folhas 04 a 06: chassi com fio claro, folha com uma mordida de cada lado para a trava.
const folhaCaixa = recortar({ corte: 9, lados: noCentro(52, 5) })
export const CAIXA = desenhar(recortar({ corte: 13 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-chassi-aresta) 60%, var(--dv-chassi-face) 0)', recuo: 1.5 },
  { cor: 'linear-gradient(var(--dv-chassi-face) 50%, var(--dv-chassi) 0)', recuo: 2.75 },
  { cor: 'var(--dv-tinta)', contorno: folhaCaixa, margem: [5.5, 6, 7, 6] },
  { cor: 'linear-gradient(var(--dv-folha-luz) 50%, var(--dv-folha-sombra) 0)', contorno: folhaCaixa, recuo: 1.25, margem: [5.5, 6, 7, 6] },
  { cor: 'var(--dv-folha)', contorno: folhaCaixa, recuo: 1.25, margem: [6.5, 6, 8, 6] },
])

/** Encaixe da barra e dos fusíveis: luz invertida, com o fio claro embaixo. */
const encaixe = (corte: number): Camada[] => [
  { cor: 'linear-gradient(var(--dv-metal-sombra) calc(100% - 7px), var(--dv-metal-luz) 0)' },
  { cor: 'var(--dv-trilho)', recuo: 1, margem: [0, 0, 0.5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 2.25, contorno: recortar({ corte }) },
]
export const ENCAIXE = desenhar(recortar({ corte: 8 }), encaixe(8))
export const QUADRO = desenhar(recortar({ corte: 8 }), encaixe(8).slice(0, 2))
export const ESMALTE = recortar({ corte: 4 })
export const TAMPA_LIMITE = desenhar(recortar({ corte: 6 }), metal({ chanfro: 1.5 }))

/** Folga entre o contorno da fita e a costura. */
export const COSTURA = 3.5
/** Contorno da fita, com um dente em cima e embaixo de cada picote. `cortes` são frações de 0 a 1. */
export function fita(cortes: readonly number[]): Desenho {
  const x = (f: number, px: number) => m(f, COSTURA - 2 * COSTURA * f + px)
  const alto = [m(0, 7), ...cortes.flatMap(f => [x(f, -4.5), x(f, -1.5), x(f, 1.5), x(f, 4.5)]), m(1, -7)]
  const y = (i: number) => i > 0 && i < alto.length - 1 && (i % 4 === 2 || i % 4 === 3) ? 3 : 0
  const contorno: Contorno = [
    ...alto.map((v, i) => ({ x: v, y: m(0, y(i)) })), { x: m(1, 0), y: m(0, 7) }, { x: m(1, 0), y: m(1, -7) },
    ...alto.map((v, i) => ({ x: v, y: m(1, -y(i)) })).reverse(), { x: m(0, 0), y: m(1, -7) }, { x: m(0, 0), y: m(0, 7) },
  ]
  return desenhar(contorno, [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha)', recuo: 1 }])
}

// Atributo, folha 03.
const plaqueta = recortar({ corte: 8 })
export const PLAQUETA_ATRIBUTO = desenhar(plaqueta, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: 2.75, margem: [0, 0, 1.5, 0] },
  { cor: 'var(--dv-folha)', recuo: 2.75, margem: [1, 0, 1.5, 0] },
])
export const FOCO_ATRIBUTO = desenhar(plaqueta, foco)
const janela = recortar({ corte: [0, 5] })
export const BANDEJA = desenhar(recortar({ corte: [0, 7] }), [
  ...metal({ chanfro: 1.5 }),
  { cor: 'var(--dv-metal-luz)', contorno: janela, margem: [0, 6, 4, 6] },
  { cor: 'var(--dv-tinta)', contorno: janela, margem: [0, 7, 5, 7] },
])

// Defesa, folha 03: blindagem de metal, filete claro e fundo escuro com o alto levantado.
const painel = recortar({ corte: [3, 12], topo: noCentro(38, -8) })
const lugar = [9, 8, 9, 8] as const
export const BLINDAGEM = desenhar(recortar({ corte: 18 }), [
  ...metal({ chanfro: 2 }),
  { cor: 'var(--dv-tinta)', contorno: painel, margem: lugar },
  { cor: 'var(--dv-folha-luz)', contorno: painel, margem: lugar, recuo: 1.25 },
  { cor: 'var(--dv-tinta)', contorno: painel, margem: lugar, recuo: 3.75 },
])

// Crachá, folha 02.
const corpo = recortar({ corte: 22, lados: { de: m(0, 92), ate: m(0, 178), fundo: 4 } })
const folhaCracha = recortar({ corte: 13, topo: noCentro(122, 6) })
export const CRACHA = desenhar(corpo, [
  { cor: 'var(--dv-tinta)', margem: [11, 0, 0, 0] },
  { cor: 'linear-gradient(var(--dv-chassi-aresta) 40px, var(--dv-chassi-face) 0)', margem: [11, 0, 0, 0], recuo: 2 },
  { cor: 'var(--dv-chassi)', margem: [14, 0, 3, 0], recuo: 2 },
  { cor: 'var(--dv-tinta)', contorno: folhaCracha, margem: [36, 10, 13, 10] },
  { cor: 'var(--dv-folha-luz)', contorno: folhaCracha, margem: [36, 10, 13, 10], recuo: 1.5 },
  { cor: 'var(--dv-folha)', contorno: folhaCracha, margem: [37, 10, 13, 10], recuo: 1.5 },
])
/** Moldura em degrau: em cada canto a linha entra, anda reto e volta. */
function degrau(s: number): Contorno {
  const a = m(0, 0), b = m(0, s), c = m(1, -s), d = m(1, 0)
  return [[b, a], [c, a], [c, b], [d, b], [d, c], [c, c], [c, d], [b, d], [b, c], [a, c], [a, b], [b, b]].map(([x, y]) => ({ x, y }))
}
export const JANELA = degrau(13)
export const MOLDURA_FOTO = desenhar(JANELA, [{ cor: 'var(--dv-tinta)', espessura: 1.5 }, { cor: 'var(--dv-tinta)', recuo: 5, espessura: 3 }])
export const FOCO_FOTO = desenhar(JANELA, foco)

const tecla = recortar({ corte: 4 })
export const TECLA = {
  foco: desenhar(tecla, foco),
  lateral: desenhar(tecla, [{ cor: 'var(--dv-tinta)', margem: [4, 0, 0, 0] }]),
  tampa: desenhar(tecla, metal({ chanfro: 1.5 })),
}
