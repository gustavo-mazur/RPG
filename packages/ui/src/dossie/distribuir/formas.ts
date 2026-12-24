import { recortar } from '../moldura/contorno'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, metalForte } from '../moldura/nanquim'

/** Coluna: tinta grossa, faixa de petróleo com quina de luz e a folha, folha 35. */
export const COLUNA = desenhar(recortar({ corte: 15 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: 3.5 },
  { cor: 'var(--dv-chassi-face)', recuo: 5 },
  { cor: 'var(--dv-tinta)', recuo: 8.5 },
  { cor: 'var(--dv-folha-luz)', recuo: 11 },
  { cor: 'var(--dv-folha-sombra)', recuo: 11, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-folha)', recuo: 11, margem: [1, 0, 3, 0] },
])
/** Fio âmbar por dentro da coluna ligada à Sobrecarga. */
export const FIO_SOBRECARGA = desenhar(recortar({ corte: 15 }), [
  { cor: 'var(--dv-tinta)', recuo: 11.5, espessura: 6.5 },
  { cor: 'var(--dv-alerta)', recuo: 12.75, espessura: 4 },
])
/** Barra escura em que as colunas se apoiam. */
export const TRILHO = desenhar(recortar({ corte: 14 }), chassiForte({ espessura: 6 }))
/** Grampos das pontas do trilho. */
export const GRAMPO = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 3, espessura: 3 }))

/** Plaqueta clara de tinta grossa e fio interno: número de pontos, dado. */
export const POCO = desenhar(recortar({ corte: 9 }), [{ cor: 'var(--dv-tinta)', espessura: 2 }])
export const VISOR = desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-sombra)', recuo: 3 },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [4, 0, 3, 0] },
  { cor: 'var(--dv-tinta)', recuo: 8 },
  { cor: 'var(--dv-folha-luz)', recuo: 9.75 },
  { cor: 'var(--dv-folha)', recuo: 9.75, margem: [2, 0, 0, 0] },
])
export const DADO = desenhar(recortar({ corte: 14 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: 3 },
  { cor: 'var(--dv-folha)', recuo: 3, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', recuo: 8, espessura: 1.25 },
])

export const TAMPA = desenhar(recortar({ corte: 5 }), metalForte({ chanfro: 2.5, traco: 2.5, espessura: 2 }))

export const ABA = desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: 3.5 },
  { cor: 'var(--dv-alerta-tinta)', recuo: 3.5, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-alerta)', recuo: 3.5, margem: [2, 0, 4, 0] },
])
