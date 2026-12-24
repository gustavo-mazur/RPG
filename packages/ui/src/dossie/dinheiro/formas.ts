import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { folhaForte, metalForte } from '../moldura/nanquim'

const corpo = recortar({ corte: 24 })
/** Chassi petróleo grosso com a folha clara encaixada. */
export const CAIXA = desenhar(corpo, [
  // Contorno, espessura de 8 px embaixo, contorno da tampa e a face de petróleo.
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi)', recuo: 4 },
  { cor: 'var(--dv-tinta)', margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-chassi-aresta)', recuo: 4, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-chassi-face)', recuo: 4, margem: [2, 0, 8, 0] },
  ...folhaForte({ margem: [13, 13, 20, 13], contorno: recortar({ corte: 18 }) }),
])

export const ORELHA = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 3, espessura: 3 }))
export const JANELA = desenhar(recortar({ corte: 9 }), metalForte({ chanfro: 2, espessura: 2 }))
export const VISOR = desenhar(recortar({ corte: 6 }), [{ cor: 'var(--dv-tinta)' }])
export const CHAVE = desenhar(recortar({ corte: 16 }), metalForte({ chanfro: 3, espessura: 3 }))
export const CHAVE_POCO = desenhar(recortar({ corte: 10 }), [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha)', recuo: 2.5 }])
export const CURSOR = desenhar(recortar({ corte: 3 }), metalForte({ chanfro: 3, espessura: 2 }))
export const PLACA_ALAVANCA = desenhar(recortar({ corte: 12 }), metalForte({ chanfro: 4, espessura: 4 }))
export const FOCO_ALAVANCA = desenhar(recortar({ corte: 12 }), foco)
export const FOCO_CAMPO = desenhar(recortar({ corte: 10 }), foco)
export const FOCO_CHAVE = desenhar(recortar({ corte: 16 }), foco)
/** Braçadeira âmbar que trava a alavanca. */
export const TRAVA = desenhar(recortar({ corte: 4 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-alerta)', recuo: 3 },
])
/** Placa do aviso: âmbar (ou metal, desligada) com a espessura embaixo e o fio interno. */
export const FAIXA = desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-faixa)', recuo: 3, margem: [0, 0, 3, 0] },
  { cor: 'var(--dv-tinta)', recuo: 6.5, espessura: 1.25, margem: [0, 0, 3, 0] },
])
