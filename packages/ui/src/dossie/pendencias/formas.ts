import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'
import { TRACO } from '../moldura/nanquim'

// Medidas da folha 34 × 0,785 (o quadro tem 790 px de largura na folha; aqui, 620).

/** Prancheta: aro petróleo com fio de luz, espessura embaixo e, dentro, o campo. */
const prancheta = (campo: string, luz: string): Camada[] => [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.grosso },
  { cor: 'var(--dv-chassi-face)', recuo: TRACO.grosso, margem: [3, 0, 0, 0] },
  { cor: 'var(--dv-chassi)', recuo: 9, margem: [0, 0, 8, 0] },
  { cor: 'var(--dv-tinta)', recuo: 13, margem: [0, 0, 8, 0] },
  { cor: luz, recuo: 16, margem: [0, 0, 8, 0] },
  { cor: campo, recuo: 16, margem: [2.5, 0, 8, 0] },
]
const quadro = recortar({ corte: 34 })
export const AMBAR = desenhar(quadro, prancheta('var(--dv-alerta)', 'var(--dv-folha-luz)'))
export const PORCELANA = desenhar(quadro, [
  ...prancheta('var(--dv-folha)', 'var(--dv-folha-luz)'),
  { cor: 'var(--dv-tinta)', recuo: 25, margem: [0, 0, 8, 0], espessura: TRACO.fio },
])

/** Chapa clara com contorno médio e espessura embaixo. */
const chapa = (corte: number) => {
  const contorno = recortar({ corte })
  return desenhar(contorno, [
    { cor: 'var(--dv-tinta)' },
    { cor: 'var(--dv-folha-luz)', recuo: TRACO.medio, margem: [0, 0, 3, 0] },
    { cor: 'var(--dv-folha-sombra)', recuo: TRACO.medio, margem: [2, 0, 3, 0] },
    { cor: 'var(--dv-folha)', recuo: TRACO.medio, margem: [2, 0, 5.5, 0] },
  ])
}
export const CABECA = chapa(24)
export const TIRA = chapa(14)
export const FOCO_TIRA = desenhar(recortar({ corte: 14 }), foco)
/** Cartão âmbar das amostras da folha. */
export const CARTAO = desenhar(recortar({ corte: 18 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-luz)', recuo: TRACO.grosso, margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-alerta)', recuo: TRACO.grosso, margem: [2, 0, 4, 0] },
])
