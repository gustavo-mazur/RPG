import { entrePontas, recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'

const corpo = recortar({ corte: 16 })
const papel = recortar({ corte: 10 })
const lugar = [20, 9, 14, 9] as const
const chassiCracha: Camada[] = [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: 2 },
  { cor: 'var(--dv-chassi)', recuo: 2, margem: [3, 0, 3, 0] },
]
/** Crachá em pé na gaveta: corpo de petróleo e a folha por cima. */
export const CRACHA_ARQUIVO = desenhar(corpo, [
  ...chassiCracha,
  { cor: 'var(--dv-tinta)', contorno: papel, margem: lugar },
  { cor: 'var(--dv-folha-luz)', contorno: papel, margem: lugar, recuo: 1.5 },
  { cor: 'var(--dv-folha)', contorno: papel, margem: [21.5, 9, 14, 9], recuo: 1.5 },
])
export const FOCO_ARQUIVO = desenhar(corpo, foco)

const ficha = recortar({ corte: 12 })
export const RASCUNHO = desenhar(ficha, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: 2 },
  { cor: 'var(--dv-chassi)', recuo: 3.5 },
  { cor: 'var(--dv-tinta)', contorno: papel, margem: [6, 6, 9, 6] },
  { cor: 'var(--dv-folha)', contorno: papel, margem: [6, 6, 9, 6], recuo: 1.5 },
])

/** Folha do convite, na gaveta vazia. */
export const CONVITE = desenhar(ficha, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: 2, margem: [0, 0, 5, 0] },
  { cor: 'var(--dv-folha)', recuo: 2, margem: [2, 0, 5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 7, espessura: 1, margem: [0, 0, 5, 0] },
])

/** Plaqueta que sai pela lateral; o bico fica para fora. */
const orelha = recortar({ corte: 9 })
export const ORELHA_ACAO = desenhar(orelha, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-sombra)', recuo: 2 },
  { cor: 'var(--dv-folha)', recuo: 2, margem: [0, 0, 3, 0] },
])
export const FOCO_ORELHA = desenhar(orelha, foco)

/** Parede do fundo da gaveta: aro claro e interior cinza. */
export const FUNDO = desenhar(recortar({ corte: 14 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha)', recuo: 2 },
  { cor: 'var(--dv-tinta)', recuo: 7 },
  { cor: 'linear-gradient(var(--dv-trilho) 46px, var(--dv-trilho-sombra) 46px)', recuo: 9 },
])
/** Frente da gaveta: quinas levantadas e chanfradas, borda clara, chanfro de aço e a face escura, com tinta entre os planos. */
export const FRENTE = desenhar(recortar({ corte: [8, 16], topo: entrePontas(46, 18), base: entrePontas(40, 3) }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: 4 },
  { cor: 'var(--dv-tinta)', recuo: 4, margem: [10, 0, 0, 0] },
  { cor: 'var(--dv-trilho-luz)', recuo: 4, margem: [12.5, 0, 0, 0] },
  { cor: 'var(--dv-trilho-sombra)', recuo: 4, margem: [17, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', recuo: 4, margem: [23, 0, 0, 0] },
  { cor: 'var(--dv-chassi-face)', recuo: 4, margem: [26, 0, 0, 0] },
  { cor: 'var(--dv-chassi)', recuo: 4, margem: [33, 0, 10, 0] },
])
