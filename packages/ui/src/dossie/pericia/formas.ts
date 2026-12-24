import { entrePontas, recortar } from '../moldura/contorno'
import { CONTORNO } from '../moldura/medidas'
import { chassi, foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

// As cores `--p-*` e `--g-*` mudam em pericia.css quando a peça é escolhida. A forma é a mesma.
const placa = recortar({ corte: 13, base: entrePontas(32, 3) })
export const PLACA = desenhar(placa, [
  ...chassi(3),
  { cor: 'var(--dv-tinta)', margem: [0, 0, 5, 0] },
  { cor: 'linear-gradient(var(--p-luz) 50%, var(--p-sombra) 0)', recuo: CONTORNO, margem: [0, 0, 5, 0] },
  { cor: 'var(--p-face)', recuo: CONTORNO, margem: [1, 0, 6, 0] },
  { cor: 'var(--p-fio)', recuo: 3.5, espessura: 1.5, margem: [0, 0, 5, 0] },
])
export const FOCO = desenhar(placa, foco)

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

export const BERCO = desenhar(recortar({ corte: 6 }), [
  { cor: 'linear-gradient(var(--dv-chassi-face) 30%, var(--dv-chassi-aresta) 0)' },
  { cor: 'var(--dv-tinta)', recuo: 1.5 },
  { cor: 'var(--dv-chassi-face)', recuo: 3 },
  { cor: 'var(--dv-chassi-fundo)', recuo: 3, margem: [2, 0, 0, 0] },
])
