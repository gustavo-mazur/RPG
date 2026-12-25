import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte, TRACO } from '../moldura/nanquim'

// Medidas da folha 39 em escala 1:1.
export const PAINEL = desenhar(recortar({ corte: 24 }), [
  ...chassiForte({ traco: 5, espessura: 11 }),
  ...folhaForte({ margem: [13, 13, 25, 13], contorno: recortar({ corte: 16 }), fio: 7 }),
])
const chapa = recortar({ corte: 12 })
export const ENDERECO = desenhar(chapa, [...metalForte({ espessura: 3 }), ...folhaForte({ margem: [8, 9, 11, 9], contorno: recortar({ corte: 7 }), traco: 1.75 })])
export const BOTAO = desenhar(chapa, [
  ...metalForte({ espessura: 4 }),
  { cor: 'var(--dv-tinta)', margem: [5, 6, 9, 6] },
  { cor: 'var(--dv-chassi-aresta)', margem: [5, 6, 9, 6], recuo: 1.75 },
  { cor: 'var(--dv-chassi)', margem: [7, 6, 9, 6], recuo: 1.75 },
])
export const BOTAO_PARADO = desenhar(chapa, [
  ...metalForte({ espessura: 4 }),
  { cor: 'var(--dv-tinta)', margem: [5, 6, 9, 6] },
  { cor: 'var(--dv-folha-sombra)', margem: [5, 6, 9, 6], recuo: 1.75 },
])
export const BOTAO_FOCO = desenhar(chapa, foco)
const faixa = recortar({ corte: 14 })
const tira = (cor: string) => desenhar(faixa, [
  { cor: 'var(--dv-tinta)' }, { cor, recuo: TRACO.medio },
])
export const AVISO = tira('var(--dv-alerta)')
export const NOTA = tira('var(--dv-metal-luz)')
export const CAIXA = desenhar(recortar({ corte: 22 }), chassiForte({ espessura: 7 }))
export const PLACA = desenhar(recortar({ corte: 7 }), metalForte({ chanfro: 3, espessura: 3 }))
export const PERGUNTA = desenhar(recortar({ corte: 12 }), [...chassiForte({ traco: 3, espessura: 5 }), ...folhaForte({ margem: [6, 6, 11, 6], contorno: recortar({ corte: 8 }), traco: 1.75 })])
