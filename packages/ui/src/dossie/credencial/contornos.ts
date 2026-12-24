// Contornos que o `recortar` comum não descreve.
import type { Contorno } from '../moldura/contorno'

const ponto = (fx: number, x: number, fy: number, y: number) => ({ x: { f: fx, px: x }, y: { f: fy, px: y } })

/** Repete o desenho de um canto nos quatro. O perfil vai da lateral esquerda ao alto, em px a partir do canto. */
export function cantos(perfil: readonly (readonly [number, number])[]): Contorno {
  const volta = [...perfil].reverse()
  return [
    ...perfil.map(([x, y]) => ponto(0, x, 0, y)), ...volta.map(([x, y]) => ponto(1, -x, 0, y)),
    ...perfil.map(([x, y]) => ponto(1, -x, 1, -y)), ...volta.map(([x, y]) => ponto(0, x, 1, -y)),
  ]
}

/** Três degraus em cada canto, como na janela da foto. */
export const ESCADA = cantos([[0, 30], [10, 30], [10, 20], [20, 20], [20, 10], [30, 10], [30, 0]])
/** Canto mordido das folhas de texto: dois chanfros com um ressalto entre eles. */
export const MORDIDO = cantos([[0, 16], [6, 12], [10, 9], [16, 0]])

/** Desfaz a mordida lateral de um lado (0 é o esquerdo, 1 o direito): do lado da dobradiça não há mordida. */
export const semMordida = (c: Contorno, lado: 0 | 1): Contorno =>
  c.map(p => p.y.f === .5 && p.x.f === lado ? { x: { f: lado, px: 0 }, y: p.y } : p)
