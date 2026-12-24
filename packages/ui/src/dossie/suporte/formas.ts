import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { metalForte, TRACO } from '../moldura/nanquim'

// Medidas da folha 27 × 0,744 (a peça da folha tem 833 px de largura; aqui, 620).
// O chassi tem as duas laterais recuadas no meio.
export const CHASSI = desenhar(recortar({ corte: 30, lados: { de: { f: 0, px: 92 }, ate: { f: 1, px: -88 }, fundo: 6 } }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.grosso },
  { cor: 'var(--dv-chassi)', recuo: TRACO.grosso, margem: [3, 0, 0, 0] },
])
const folhaDoLugar = recortar({ corte: 21 })
// Lugar: tinta, aro claro chanfrado, linha de tinta e a folha.
export const CELULA = desenhar(folhaDoLugar, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: TRACO.medio },
  { cor: 'var(--dv-metal-luz)', recuo: TRACO.medio, margem: [3, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', recuo: 9 },
  { cor: 'var(--dv-folha)', recuo: 11.5 },
])
export const FOCO_CELULA = desenhar(folhaDoLugar, foco)
export const RODAPE = desenhar(recortar({ corte: 13 }), metalForte({ chanfro: 4, espessura: 3 }))
const placa = recortar({ corte: 11 })
export const PLACA = desenhar(placa, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.medio }, { cor: 'var(--dv-folha)', recuo: TRACO.medio, margem: [2, 0, 0, 0] },
])
export const PLACA_ESCOLHIDA = desenhar(placa, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.medio }, { cor: 'var(--dv-tinta)', recuo: 5 },
  { cor: 'var(--dv-chassi)', recuo: 6 }, { cor: 'var(--dv-chassi-aresta)', recuo: 6, espessura: TRACO.fio },
])
export const TECLA_VAGA = desenhar(placa, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.medio, margem: [0, 0, 6, 0] },
  { cor: 'var(--dv-folha)', recuo: TRACO.medio, margem: [2, 0, 6, 0] },
])
