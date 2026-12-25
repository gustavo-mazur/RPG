import { entrePontas, recortar } from '../moldura/contorno'
import { CONTORNO } from '../moldura/medidas'
import { chassi, foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'

// As cores `--p-*` e `--g-*` mudam em pericia.css quando a peça é escolhida. A forma é a mesma.
const placa = recortar({ corte: 13, base: entrePontas(32, 3) })
/** `baixo` é a espessura embaixo da placa. */
const chapas = (baixo: number, face: number, fio: number): Camada[] => [
  ...chassi(face),
  { cor: 'var(--dv-tinta)', margem: [0, 0, baixo, 0] },
  { cor: 'linear-gradient(var(--p-luz) 50%, var(--p-sombra) 0)', recuo: CONTORNO, margem: [0, 0, baixo, 0] },
  { cor: 'var(--p-face)', recuo: CONTORNO, margem: [1, 0, baixo + 1, 0] },
  { cor: 'var(--p-fio)', recuo: fio, espessura: 1.5, margem: [0, 0, baixo, 0] },
]
export const PLACA = desenhar(placa, chapas(5, 3, 3.5))
export const FOCO = desenhar(placa, foco)
/** Compacta, de 34 px: o mesmo contorno com corte menor. */
const placaP = recortar({ corte: 9, base: entrePontas(24, 2) })
export const PLACA_P = desenhar(placaP, chapas(4, 2, 3))
export const FOCO_P = desenhar(placaP, foco)

const gaveta = recortar({ corte: [0, 13], base: entrePontas(32, 3) })
const vao = recortar({ corte: [0, 5], base: entrePontas(16, -4) })
export const GAVETA = desenhar(gaveta, [
  ...chassi(2),
  { cor: 'var(--g-luz)', recuo: CONTORNO, margem: [0, 0, 5, 0] },
  { cor: 'var(--g-metal)', recuo: CONTORNO, margem: [0, 1.5, 6.5, 1.5] },
  { cor: 'var(--dv-tinta)', contorno: vao, margem: [0, 13, 14, 13] },
  { cor: 'linear-gradient(var(--dv-chassi-fundo) 11px, var(--dv-chassi) 0)', contorno: vao, margem: [0, 14.5, 15.5, 14.5] },
  { cor: 'var(--g-fio)', recuo: 3.5, espessura: 1.5, margem: [-9, 0, 4, 0] },
])

const vaoP = recortar({ corte: [0, 4], base: entrePontas(12, -2) })
export const GAVETA_P = desenhar(recortar({ corte: [0, 9], base: entrePontas(24, 2) }), [
  ...chassi(1.5),
  { cor: 'var(--g-luz)', recuo: CONTORNO, margem: [0, 0, 3, 0] },
  { cor: 'var(--g-metal)', recuo: CONTORNO, margem: [0, 1.5, 4, 1.5] },
  { cor: 'var(--dv-tinta)', contorno: vaoP, margem: [0, 11, 7, 11] },
  { cor: 'linear-gradient(var(--dv-chassi-fundo) 6px, var(--dv-chassi) 0)', contorno: vaoP, margem: [0, 12.5, 8.5, 12.5] },
  { cor: 'var(--g-fio)', recuo: 3, espessura: 1.5, margem: [-9, 0, 3, 0] },
])

export const BERCO = desenhar(recortar({ corte: 6 }), [
  { cor: 'linear-gradient(var(--dv-chassi-face) 30%, var(--dv-chassi-aresta) 0)' },
  { cor: 'var(--dv-tinta)', recuo: 1.5 },
  { cor: 'var(--dv-chassi-face)', recuo: 3 },
  { cor: 'var(--dv-chassi-fundo)', recuo: 3, margem: [2, 0, 0, 0] },
])
