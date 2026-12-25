import { entrePontas, recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { folhaForte, metalForte, poco } from '../moldura/nanquim'

const placa = recortar({ corte: [11, 0] })
export const PLACA = desenhar(placa, folhaForte())
export const FOCO_PLACA = desenhar(recortar({ corte: [11, 4] }), foco)
export const BARRA = desenhar(recortar({ corte: 0 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-luz)', recuo: 3 },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [2.5, 0, 0, 0] },
  { cor: 'var(--dv-metal-sombra)', recuo: 3, margem: [13, 0, 0, 0] },
])
export const BASE = desenhar(recortar({ corte: [0, 9] }), folhaForte({ traco: 4 }))
/** Sapata parafusada entre as placas, com o pé escuro. */
export const POSTE = desenhar(recortar({ corte: [8, 0] }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi)', recuo: 3 },
  { cor: 'var(--dv-tinta)', margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [2.5, 0, 8, 0] },
])
/** Carro: moldura clara e grossa, com os dois pés abaixo do trilho e o recorte entre eles. */
const pes = recortar({ corte: [17, 8], base: { de: { f: .2, px: 0 }, ate: { f: .8, px: 0 }, fundo: 8 } })
export const CARRO = desenhar(pes, folhaForte({ traco: 4 }))
export const JANELA = desenhar(recortar({ corte: [14, 0] }), poco({ traco: 2.5, fundo: 0 }))
export const GARRA = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 4, espessura: 3 }))
export const VISTO = desenhar(recortar({ corte: 7 }), metalForte({ chanfro: 3, espessura: 3 }))
export const BOTAO = desenhar(recortar({ corte: 10 }), folhaForte())
export const FOCO_BOTAO = desenhar(recortar({ corte: 10 }), foco)
export const VISOR = desenhar(recortar({ corte: 10 }), poco({ traco: 3, fundo: 0 }))
