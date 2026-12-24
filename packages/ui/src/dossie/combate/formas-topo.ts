import type { Contorno, Medida } from '../moldura/contorno'
import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

const p = (fx: number, x: number, fy: number, y: number): { x: Medida; y: Medida } => ({ x: { f: fx, px: x }, y: { f: fy, px: y } })

const guardada = recortar({ corte: [8, 0] })
export const ABA = desenhar(guardada, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--t-luz) 9px, var(--t-aresta) 0)', recuo: 1.5 },
  { cor: 'var(--dv-tinta)', recuo: 3 },
  { cor: 'var(--t-face)', recuo: 3.8 },
])
export const FOCO_ABA = desenhar(guardada, [{ cor: 'var(--dv-folha-luz)', recuo: 3, espessura: 3 }])

/** Aba ativa: o pé abre e se junta à folha de baixo. */
const PE = 7
const ativa: Contorno = [
  p(0, PE + 9, 0, 0), p(1, -PE - 9, 0, 0), p(1, -PE, 0, 9), p(1, -PE, 1, -13), p(1, 0, 1, -3), p(1, 0, 1, 0),
  p(0, 0, 1, 0), p(0, 0, 1, -3), p(0, PE, 1, -13), p(0, PE, 0, 9),
]
export const ABA_ATIVA = desenhar(ativa, [
  { cor: 'var(--dv-tinta)' },
  // Sem contorno embaixo: a folha da aba é a mesma do trilho.
  { cor: 'linear-gradient(var(--dv-folha-luz) 3px, var(--dv-folha) 0)', recuo: 1.8, margem: [0, 0, -1.8, 0] },
])
export const FOCO_ATIVA = desenhar(ativa, [{ cor: 'var(--dv-tinta)', recuo: 4, espessura: 3 }])

export const PENDENCIA = desenhar([
  p(0, 11, 0, 0), p(1, -4, 0, 0), p(1, 0, 0, 4), p(1, 0, 1, -4), p(1, -4, 1, 0), p(0, 11, 1, 0), p(0, 0, .5, 2), p(0, 0, .5, -2),
], [{ cor: 'var(--dv-folha-luz)' }, { cor: 'var(--dv-alerta)', margem: [1.5, 0, 0, 0] }])
const tecla = recortar({ corte: 3 })
export const TECLA_CLARA = desenhar(tecla, [{ cor: 'var(--dv-folha-sombra)' }, { cor: 'linear-gradient(var(--dv-folha-luz) 2px, var(--dv-folha) 0)', margem: [0, 0, 3, 0] }])
export const FOCO_ACAO = desenhar(tecla, foco.map(c => ({ ...c, cor: c.recuo === -3 ? 'var(--dv-tinta)' : 'var(--dv-folha-luz)' })))
