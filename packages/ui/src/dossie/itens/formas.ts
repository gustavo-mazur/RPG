import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { folhaForte, metalForte, TRACO } from '../moldura/nanquim'

const caixa = recortar({ corte: 17 })
/** Aro largo do estojo: tinta, quina iluminada, tinta, chapa de metal, e a espessura escura embaixo. */
export const ARO = desenhar(caixa, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.grosso },
  { cor: 'var(--dv-trilho)', recuo: TRACO.grosso, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.grosso, margem: [1.5, 0, 8, 0] },
  { cor: 'var(--dv-tinta)', recuo: 7, margem: [0, 0, 5, 0] },
  { cor: 'var(--dv-metal-luz)', recuo: 9.5, margem: [0, 0, 5, 0] },
  { cor: 'var(--dv-metal-sombra)', recuo: 9.5, margem: [3.5, 0, 5, 0] },
  { cor: 'var(--dv-metal)', recuo: 9.5, margem: [2.5, 0, 8, 0] },
])
export const FOCO_ITEM = desenhar(caixa, foco)
/** Espuma: buraco fundo, com a sombra em cima e o fio claro do metal embaixo. */
export const ESPUMA = desenhar(recortar({ corte: 19 }), [
  { cor: 'var(--dv-folha-luz)', margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', margem: [0, 0, 2, 0] },
  { cor: 'var(--dv-chassi-fundo)', recuo: 3.5, margem: [0, 0, 2, 0] },
  { cor: 'var(--dv-chassi)', recuo: 3.5, margem: [6, 0, 2, 0] },
])
const ficha = recortar({ corte: 11 })
export const FICHA = desenhar(ficha, folhaForte())
export const FICHA_ESCOLHIDA = desenhar(ficha, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-aresta)', recuo: 3 }, { cor: 'var(--dv-chassi)', recuo: 4.5 },
])
const placa = recortar({ corte: 7 })
export const PLACA = desenhar(placa, metalForte({ chanfro: 2.5, espessura: 2.5 }))
export const PLACA_EM_USO = desenhar(placa, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-metal-luz)', recuo: 3 }, { cor: 'var(--dv-tinta)', recuo: 4.5 }, { cor: 'var(--dv-chassi)', recuo: 6 },
])
export const PLACA_ALERTA = desenhar(placa, [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-alerta)', recuo: 3 }])
export const TRAVA = desenhar(recortar({ corte: 4 }), metalForte({ chanfro: 3, espessura: 2.5 }))
