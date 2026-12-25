// Molduras da folha 38. O canto de cima à esquerda é o degrau da pasta.
import { recortar, type Contorno, type Medida } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte, TRACO } from '../moldura/nanquim'

const m = (f: number, px: number): Medida => ({ f, px })
const p = (fx: number, x: number, fy: number, y: number) => ({ x: m(fx, x), y: m(fy, y) })

const pasta: Contorno = [
  p(0, 0, 0, 34), p(0, 16, 0, 18), p(0, 36, 0, 18), p(0, 54, 0, 0), p(1, -16, 0, 0), p(1, 0, 0, 16),
  p(1, 0, 1, -16), p(1, -16, 1, 0), p(0, 16, 1, 0), p(0, 0, 1, -16),
]
// Aresta clara em cima e à esquerda (chanfros e degrau juntos) e, embaixo, a espessura separada por tinta.
const DENTRO = TRACO.grosso
export const PASTA = desenhar(pasta, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: DENTRO },
  { cor: 'var(--dv-tinta)', recuo: DENTRO, margem: [0, 0, 7, 0] },
  { cor: 'var(--dv-trilho)', recuo: DENTRO, margem: [0, 0, 9, 0] },
  { cor: 'var(--dv-chassi-face)', recuo: DENTRO, margem: [3, 0, 9, 3] },
  { cor: 'var(--dv-chassi)', recuo: DENTRO, margem: [3, 2.5, 11.5, 3] },
])
export const FOCO_PASTA = desenhar(pasta, foco)
export const FOLHA = desenhar(recortar({ corte: 15 }), folhaForte({ fio: 5 }))
export const PAPEL = desenhar(recortar({ corte: 14 }), folhaForte({ traco: TRACO.plano + .5 }))
export const ABA = desenhar(recortar({ corte: 12 }), folhaForte({ traco: TRACO.medio }))
export const TRILHO = desenhar(recortar({ corte: 8 }), metalForte({ traco: 2.5, chanfro: 3, espessura: 2 }))
export const CRACHA = desenhar(recortar({ corte: 10 }), chassiForte({ traco: 3, espessura: 4 }))
export const MIOLO = desenhar(recortar({ corte: 7 }), folhaForte({ traco: 1.75 }))

const botao = recortar({ corte: 13 })
export const BOTAO = desenhar(botao, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-trilho)', recuo: 3 },
  { cor: 'var(--dv-chassi-aresta)', recuo: 3, margem: [2.5, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', recuo: 7 },
  { cor: 'var(--dv-chassi)', recuo: 8.25 },
])
export const FOCO_BOTAO = desenhar(botao, foco)
/** Etiqueta de jogador, na lista do mestre: crachá deitado, só folha e espessura. */
export const ETIQUETA = desenhar(recortar({ corte: 11 }), [{ cor: 'var(--dv-tinta)' }, ...folhaForte({ margem: [0, 0, 4, 0], traco: 2.5 })])
