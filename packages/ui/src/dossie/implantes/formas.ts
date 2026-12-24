import { noCentro, recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte, poco } from '../moldura/nanquim'

// Folha 28. Traços medidos na folha e levados para a peça de ~750 px.
export const BAIA = desenhar(recortar({ corte: 24 }), [
  ...chassiForte({ espessura: 8 }),
  ...folhaForte({ margem: [11, 11, 19, 11], contorno: recortar({ corte: 16 }), fio: 6 }),
])
export const TRAVA = desenhar(recortar({ corte: 5 }), metalForte({ chanfro: 3, espessura: 3 }))

const celula = recortar({ corte: 12 })
export const CELULA = desenhar(celula, [{ cor: 'var(--dv-tinta)', espessura: 1.5 }])
/** Célula solta, como nos estados da folha: chassi em volta. */
export const CAIXA_SOLTA = desenhar(recortar({ corte: 20 }), [
  ...chassiForte({ espessura: 5 }),
  ...folhaForte({ margem: [8, 8, 13, 8], contorno: recortar({ corte: 14 }) }),
])

const bordaDoEncaixe = recortar({ corte: 14 })
/** O que há atrás do módulo: o fundo do encaixe, com a luz invertida. */
export const FUNDO = desenhar(bordaDoEncaixe, poco({ traco: 3.5, fundo: 7 }))

// Módulo: borda petróleo grossa, chapa de metal com o entalhe do puxador e a base em degrau, onde o pente encaixa.
const modulo = recortar({ corte: 15, topo: noCentro(92, 9) })
const chapa = recortar({ corte: 10, topo: noCentro(90, 8), base: noCentro(124, 7) })
export const MODULO = desenhar(modulo, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: 3.5 },
  { cor: 'var(--dv-chassi-face)', recuo: 3.5, margem: [1.5, 0, 0, 0] },
  { cor: 'var(--dv-chassi-fundo)', recuo: 8, margem: [0, 0, 1, 0] },
  ...metalForte({ contorno: chapa, margem: [3, 5, 14, 5], traco: 2.5, chanfro: 3, espessura: 3 }),
])
export const FOCO_MODULO = desenhar(modulo, foco)

export const PUXADOR = desenhar(recortar({ corte: 4 }), metalForte({ traco: 2.5, chanfro: 2, espessura: 2 }))
export const CUSTO = desenhar(recortar({ corte: 11 }), folhaForte({ fio: 4.5 }))

const tampa = recortar({ corte: 13, base: noCentro(88, 7) })
export const TAMPA_VAGA = desenhar(tampa, folhaForte())
/** Aresta de cima da tampa aberta, onde ela some por trás da borda. */
export const BEIRAL = desenhar(recortar({ corte: [11, 0] }), [{ cor: 'var(--dv-folha)' }, { cor: 'var(--dv-tinta)', espessura: 3.5 }])
const tracejado: Camada = { cor: 'repeating-linear-gradient(115deg, var(--dv-tinta) 0 5px, transparent 5px 8.5px)', espessura: 1.75 }
export const TRACEJADO = desenhar(recortar({ corte: 13, topo: noCentro(96, 7), base: noCentro(96, 7) }), [tracejado])

export const PLACA_LIMITE = desenhar(recortar({ corte: 10 }), folhaForte({ fio: 5.5 }))
export const FOCO_LIMITE = desenhar(recortar({ corte: 10 }), foco)
/** Chapa que o módulo põe sobre a fita. */
export const COBERTA = desenhar(recortar({ corte: 7 }), metalForte({ chanfro: 4, espessura: 4 }))
