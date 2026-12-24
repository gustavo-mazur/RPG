import { recortar, type Contorno } from '../moldura/contorno'
import { chassi, foco, folha } from '../moldura/materiais'
import { CONTORNO } from '../moldura/medidas'
import { desenhar, type Camada } from '../moldura/Moldura'

// As cores `--g-*` mudam em golpes.css quando a peça é escolhida. A forma é a mesma.
const face = (margem: NonNullable<Camada['margem']>, fio: number, recuo = 4): Camada[] => [
  { cor: 'var(--dv-tinta)', recuo: recuo - 1.5, margem },
  { cor: 'var(--g-borda)', recuo, margem },
  { cor: 'var(--g-face)', recuo: recuo + 1.5, margem },
  { cor: 'var(--g-fio)', recuo: fio, espessura: 1, margem },
]

/** Lateral embaixo da folha. */
const PESO = 6
const octogono = recortar({ corte: 24 })
export const PLACA_ATAQUE = desenhar(octogono, [
  { cor: 'var(--dv-tinta)' },
  // Fio de metal no alto e nas quinas de cima; o resto da volta é petróleo.
  { cor: 'linear-gradient(var(--dv-metal) 25px, var(--dv-chassi-face) 0)', recuo: 1.5 },
  ...face([0, 0, PESO, 0], 10),
])
export const FOCO_ATAQUE = desenhar(octogono, foco)
/** Caixa que a placa tampa. Só aparece quando ela levanta. */
export const CAIXA_ATAQUE = desenhar(octogono, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: CONTORNO },
  { cor: 'var(--dv-chassi-face)', recuo: CONTORNO, margem: [0, 0, 1.5, 0] },
  { cor: 'var(--dv-tinta)', recuo: CONTORNO, margem: [0, 0, 7, 0] },
])

const etiqueta = recortar({ corte: 19 })
export const PLACA_REACAO = desenhar(etiqueta, [
  ...chassi(3),
  ...face([6, 0, 6, 0], 9.5, 3.5),
])
export const FOCO_REACAO = desenhar(etiqueta, foco)

/** Barra de cor da base, com as pontas em rampa. */
export const BARRA = desenhar(recortar({ corte: [6, 0] }), [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--g-cor)', recuo: 1.3 }])

const plaquinha: Contorno = recortar({ corte: 5 })
export const PLAQUINHA = desenhar(plaquinha, [{ cor: 'var(--dv-tinta)' }, ...folha({ margem: [0, 0, 2, 0] })])
