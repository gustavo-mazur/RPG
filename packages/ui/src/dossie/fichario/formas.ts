import { noCentro, recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'

const T = 'var(--dv-tinta)'

// Chassi aberto: aro de trilho, fio de tinta, fundo escuro e a espessura embaixo. A lombada morde o meio.
const capa = recortar({ corte: 22, topo: noCentro(76, 9), base: noCentro(76, 9) })
export const CHASSI = desenhar(capa, [
  { cor: T }, { cor: 'var(--dv-trilho-sombra)', recuo: 5 },
  { cor: T, margem: [0, 0, 13, 0] }, { cor: 'var(--dv-trilho)', recuo: 5, margem: [0, 0, 13, 0] },
  { cor: 'var(--dv-trilho-luz)', recuo: 5, margem: [0, 0, 20, 0] }, { cor: 'var(--dv-trilho)', recuo: 7, margem: [0, 0, 13, 0] },
  { cor: T, recuo: 13, margem: [0, 0, 13, 0] }, { cor: 'var(--dv-chassi)', recuo: 17, margem: [0, 0, 13, 0] },
])
export const LOMBADA = desenhar(recortar({ corte: 3 }), [
  { cor: T }, { cor: 'var(--dv-metal-sombra)', recuo: 3 }, { cor: 'var(--dv-metal)', recuo: 3, margem: [0, 0, 6, 0] },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 16, 0] },
])

/** Placa clara grossa, sobre fundo escuro. */
const clara = (esp: number): Camada[] => [
  { cor: T }, { cor: 'var(--dv-trilho)', recuo: 3 },
  { cor: T, margem: [0, 0, esp, 0] }, { cor: 'var(--dv-folha-luz)', recuo: 3, margem: [0, 0, esp, 0] },
  { cor: 'var(--dv-folha-sombra)', recuo: 3, margem: [3, 0, esp, 0] }, { cor: 'var(--dv-folha)', recuo: 3, margem: [3, 0, esp + 3, 0] },
]
/** A mesma placa escura: o aro claro é o que a separa do fundo. */
const escura = (esp: number): Camada[] => [
  { cor: T }, { cor: 'var(--dv-trilho-sombra)', recuo: 3 },
  { cor: T, margem: [0, 0, esp, 0] }, { cor: 'var(--dv-trilho)', recuo: 3, margem: [0, 0, esp, 0] },
  { cor: T, recuo: 7, margem: [0, 0, esp, 0] }, { cor: 'var(--dv-chassi)', recuo: 8.75, margem: [0, 0, esp, 0] },
]

// Divisória: a base de metal aparece dos lados e embaixo, e os cantos das duas chapas fazem a mordida.
const aba = recortar({ corte: 14 })
export const ABA = desenhar(aba, [
  { cor: T, margem: [8, 0, 0, 0] }, { cor: 'var(--dv-trilho)', recuo: 3.5, margem: [8, 0, 0, 0] },
  { cor: 'var(--dv-trilho-luz)', recuo: 3.5, margem: [8, 0, 5, 0] },
  { cor: T, margem: [0, 7, 9, 7] }, { cor: 'var(--dv-folha-luz)', recuo: 3, margem: [0, 7, 9, 7] },
  { cor: 'var(--dv-folha-sombra)', recuo: 3, margem: [3, 7, 9, 7] }, { cor: 'var(--dv-folha)', recuo: 3, margem: [3, 7, 12, 7] },
])
// A escolhida: contorno grosso, aro de metal, tinta e o miolo escuro.
export const ABA_ESCURA = desenhar(recortar({ corte: 18 }), [
  { cor: T }, { cor: 'var(--dv-trilho-sombra)', recuo: 5 },
  { cor: 'var(--dv-trilho)', recuo: 5, margem: [0, 0, 5, 0] }, { cor: 'var(--dv-trilho-luz)', recuo: 5, margem: [0, 0, 11, 0] },
  { cor: 'var(--dv-trilho)', recuo: 7, margem: [0, 0, 5, 0] },
  { cor: T, recuo: 11, margem: [0, 0, 5, 0] }, { cor: 'var(--dv-chassi)', recuo: 13, margem: [0, 0, 5, 0] },
])
export const ABA_FOCO = desenhar(aba, foco)
export const CONTAGEM = desenhar(recortar({ corte: 9 }), [{ cor: T }, { cor: 'var(--dv-folha)', recuo: 2 }])

const placa = recortar({ corte: 17 })
export const PLACA = desenhar(placa, clara(9))
export const PLACA_ESCURA = desenhar(placa, escura(9))
export const PLACA_FOCO = desenhar(placa, foco)

export const PAINEL = desenhar(recortar({ corte: 18 }), [
  { cor: T }, { cor: 'var(--dv-trilho)', recuo: 3 }, { cor: T, recuo: 8 }, { cor: 'var(--dv-chassi)', recuo: 11 },
])

// Folha presa nas argolas; embaixo aparece o maço.
export const FOLHA = desenhar(recortar({ corte: 18 }), [
  { cor: T }, { cor: 'var(--dv-trilho-luz)', recuo: 3 },
  { cor: T, margem: [0, 0, 10, 0] }, { cor: 'var(--dv-folha-luz)', recuo: 3, margem: [0, 0, 10, 0] },
  { cor: 'var(--dv-folha)', recuo: 3, margem: [3, 0, 10, 0] },
])
export const REGUA = desenhar(recortar({ corte: 4 }), [
  { cor: T }, { cor: 'var(--dv-trilho)', recuo: 3 }, { cor: 'var(--dv-trilho-luz)', recuo: 3, margem: [0, 8, 0, 2] },
  { cor: 'var(--dv-folha-luz)', recuo: 3, margem: [6, 11, 6, 4] },
])
/** Borda da gaveta, onde a lista passa por trás. */
export const BEIRA = desenhar(recortar({ corte: 5 }), [
  { cor: T }, { cor: 'var(--dv-trilho)', recuo: 2.5 }, { cor: 'var(--dv-trilho-luz)', recuo: 2.5, margem: [0, 0, 6, 0] },
])
export const PLAQUETA = desenhar(recortar({ corte: 10 }), clara(5))
export const BOTAO = desenhar(recortar({ corte: 8 }), clara(5))
export const BOTAO_FORTE = desenhar(recortar({ corte: 8 }), escura(5))
export const BOTAO_FOCO = desenhar(recortar({ corte: 8 }), foco)

/** Ícones das divisórias, na grade de 24, com um corte cada. */
export const ICONES = {
  pasta: 'M2 4H10L12 7H22V20H2ZM4 9V10.5H20V9Z',
  sessoes: 'M5 2H8V5H16V2H19V5H22V22H2V5H5ZM5 10V19H19V10Z',
  pessoas: 'M12 2A5 5 0 1 1 12 12A5 5 0 1 1 12 2ZM3 22V18C3 15 6 13.5 9 13.5H15C18 13.5 21 15 21 18V22Z',
  lugares: 'M12 1C7.5 1 4 4.5 4 9C4 15 12 23 12 23S20 15 20 9C20 4.5 16.5 1 12 1ZM12 6A3 3 0 1 1 12 12A3 3 0 1 1 12 6Z',
  pistas: 'M9.5 2A7.5 7.5 0 0 1 15.6 13.8L22 20.2L19.2 23L12.8 16.6A7.5 7.5 0 1 1 9.5 2ZM9.5 5.5A4 4 0 1 0 9.5 13.5A4 4 0 1 0 9.5 5.5Z',
  pendencias: 'M2 13L5.5 9.5L9.5 13.5L19 4L22.5 7.5L9.5 20.5Z',
  mais: 'M10 3H14V10H21V14H14V21H10V14H3V10H10Z',
  cadeado: 'M12 1C8.5 1 6 3.5 6 7V10H4V23H20V10H18V7C18 3.5 15.5 1 12 1ZM9 10V7C9 5 10.3 4 12 4S15 5 15 7V10ZM11 14H13V19H11Z',
} as const
