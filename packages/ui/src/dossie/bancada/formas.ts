import { entrePontas, noCentro, recortar } from '../moldura/contorno'
import { folhaForte, metalForte, poco } from '../moldura/nanquim'
import { desenhar } from '../moldura/Moldura'

// Chassi: aro grosso de metal com luz e espessura, tinta por dentro e o fundo de petróleo.
const quadro = recortar({ corte: 38, lados: entrePontas(96, 7), base: noCentro(260, -10) })
export const CHASSI = desenhar(quadro, [
  ...metalForte({ traco: 5, chanfro: 4, espessura: 8 }),
  { cor: 'var(--dv-metal-sombra)', recuo: 12, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-tinta)', recuo: 16, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-chassi-fundo)', recuo: 20, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-chassi)', recuo: 20, margem: [5, 0, 8, 0] },
])
/** Placa do nome: moldura de metal com a folha encaixada. */
export const NOME = desenhar(recortar({ corte: 24 }), [
  ...metalForte({ traco: 4, chanfro: 3, espessura: 6 }),
  ...folhaForte({ margem: [9, 9, 15, 9], contorno: recortar({ corte: 19 }) }),
])
const chapa = (corte: number, fio: number) => desenhar(recortar({ corte }), [
  { cor: 'var(--dv-tinta)' },
  ...folhaForte({ margem: [0, 0, 4, 0], traco: 4, fio }),
])
/** Placa dos cursores, da ficha e da bandeja. */
export const PLACA = chapa(18, 8)
/** Placa em volta de cada encaixe. */
export const ENCAIXE = chapa(30, 8)
/** Botões do recibo: placa clara parafusada. */
export const BOTAO = chapa(14, 7)
export const BOTAO_MENOR = chapa(11, 5)
/** Rasgo onde se escreve, na ficha. */
export const CAMPO = desenhar(recortar({ corte: 10 }), poco({ traco: 3, fundo: 4 }).map((c, i) =>
  i ? { ...c, cor: i === 1 ? 'var(--dv-folha-sombra)' : 'var(--dv-folha-luz)' } : c))
