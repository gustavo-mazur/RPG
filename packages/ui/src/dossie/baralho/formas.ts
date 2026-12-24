import { recortar } from '../moldura/contorno'
import { folha, foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte, poco, TRACO } from '../moldura/nanquim'

/** A caixa: petróleo com quina iluminada e a espessura embaixo. */
export const CAIXA = desenhar(recortar({ corte: 26 }), [
  ...chassiForte({ espessura: 8 }),
])
/** Degrau da base, mais estreito que a caixa. */
export const BASE = desenhar(recortar({ corte: [0, 12] }), metalForte({ chanfro: 3, espessura: 3 }))
/** Chapa de metal de onde saem as barras entre os vãos. */
export const PAINEL = desenhar(recortar({ corte: 16 }), metalForte({ chanfro: 4, espessura: 4 }))
/** Vão: o buraco fundo na chapa. */
export const VAO = desenhar(recortar({ corte: 8 }), poco({ traco: TRACO.medio, fundo: 5 }))

const chapa = recortar({ corte: 9 })
export const PLACA = desenhar(chapa, [{ cor: 'var(--dv-tinta)' }, ...folhaForte({ margem: [0, 0, 4, 0] })])
export const AVISO = desenhar(chapa, [{ cor: 'var(--dv-tinta)' }, ...folha({ margem: [0, 0, 3, 0] })])
export const EDITOR = desenhar(recortar({ corte: 18 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-face)', recuo: 2 }, ...folha({ margem: [8, 8, 12, 8], fio: 5 }),
])

const controle = recortar({ corte: 5 })
export const CAMPO = desenhar(controle, [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: 1.5 }])
export const FOCO = desenhar(controle, foco)

/** Vaga tracejada, no formato da carta. */
export const VAGA = 'M14 1.5H136L148.5 14V221L136 233.5H14L1.5 221V14Z'
