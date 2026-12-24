import type { Enquadramento } from '../identidade'

export const ZOOM = { min: 1, max: 4, passo: .1 } as const
const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const completo = ({ x = 50, y = 50, zoom = 1 }: Enquadramento = {}) => ({ x, y, zoom })

/** Desloca o ponto central, em porcentagem da imagem. Arrastar para a direita mostra o que está à esquerda. */
export function mover(e: Enquadramento, dx: number, dy: number) {
  const atual = completo(e)
  return { ...atual, x: entre(atual.x - dx, 0, 100), y: entre(atual.y - dy, 0, 100) }
}

export function ampliar(e: Enquadramento, passos: number) {
  const atual = completo(e)
  return { ...atual, zoom: +entre(atual.zoom + passos * ZOOM.passo, ZOOM.min, ZOOM.max).toFixed(1) }
}
