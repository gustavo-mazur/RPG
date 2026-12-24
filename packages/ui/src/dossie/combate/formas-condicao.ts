import type { Contorno, Medida } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

const p = (fx: number, x: number, fy: number, y: number): { x: Medida; y: Medida } => ({ x: { f: fx, px: x }, y: { f: fy, px: y } })
/** Etiqueta: ponta esquerda bem cortada, onde fica o ilhós, e mordida na direita. */
const etiqueta: Contorno = [
  p(0, 13, 0, 0), p(1, -8, 0, 0), p(1, 0, 0, 8),
  p(1, 0, .5, -6), p(1, -4, .5, -5), p(1, -4, .5, 5), p(1, 0, .5, 6),
  p(1, 0, 1, -8), p(1, -8, 1, 0), p(0, 13, 1, 0), p(0, 0, 1, -13), p(0, 0, 0, 13),
]
export const ETIQUETA = desenhar(etiqueta, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-folha-luz) 40%, var(--dv-alerta) 0)', recuo: 1.8, margem: [0, 0, 1, 0] },
  { cor: 'var(--dv-alerta)', recuo: 1.8, margem: [1, 0, 1, 0] },
  { cor: 'var(--dv-tinta)', recuo: 4.5, espessura: 1, margem: [0, 0, 1, 0] },
  // O fio de dentro só aparece em cima e embaixo.
  { cor: 'linear-gradient(transparent 7.5px, var(--dv-alerta) 0 calc(100% - 7.5px), transparent 0)', recuo: 1.8, margem: [0, 0, 1, 0] },
])
export const FOCO_ETIQUETA = desenhar(etiqueta, foco)
