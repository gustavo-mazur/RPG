// Geometria da roda (unidades do desenho, centro em 0,0) e chapas da placa.
import { estrela } from '../../icones/geometria.mjs'
import type { Aspecto } from '../combate/icones'
import { recortar } from '../moldura/contorno'
import { desenhar } from '../moldura/Moldura'
import { metalForte, TRACO } from '../moldura/nanquim'

/** Sentido horário a partir do alto, como na folha 19. A ordem é a da roda original. */
export const ASPECTOS = [
  ['combate', 'Combate'], ['defesa', 'Defesa'], ['criacao', 'Criação'],
  ['introspeccao', 'Introspecção'], ['manipulacao', 'Manipulação'], ['adaptacao', 'Adaptação'],
] as const satisfies readonly (readonly [Aspecto, string])[]
export type { Aspecto }
export type Valores = Readonly<Record<Aspecto, number>>

/** Raios medidos na folha 19: miolo, anéis dos pontos, disco claro, anel escuro e aro de metal. */
export const R = { miolo: 75, dentro: 84, fora: 262, disco: 275, anel: 341, aro: 372 } as const
/** Largura da fresta clara entre setores e entre anéis. */
export const VAO = 11

const n = (v: number) => +v.toFixed(2)
/** Ângulo em graus, horário, zero no alto. */
export const ponto = (graus: number, r: number) =>
  `${n(r * Math.sin(graus * Math.PI / 180))} ${n(-r * Math.cos(graus * Math.PI / 180))}`

/** Fatia de anel do setor `i`. `vao` é a largura constante da fresta entre setores vizinhos. */
export function fatia(i: number, r0: number, r1: number, vao = 0) {
  const a = i * 60, b = a + 60
  const d = (r: number) => Math.asin(vao / 2 / r) * 180 / Math.PI
  return `M${ponto(a + d(r1), r1)}A${r1} ${r1} 0 0 1 ${ponto(b - d(r1), r1)}`
    + `L${ponto(b - d(r0), r0)}A${r0} ${r0} 0 0 0 ${ponto(a + d(r0), r0)}Z`
}

/** Raio de dentro e de fora do anel de cada ponto, do miolo para a borda. */
export function aneis(limite: number, vao: number) {
  const q = Math.max(1, Math.round(limite)), passo = (R.fora - R.dentro + vao) / q
  return Array.from({ length: q }, (_, i) => [n(R.dentro + passo * i), n(R.dentro + passo * (i + 1) - vao)] as const)
}

/** Arco do nome. Na metade de baixo corre ao contrário, para a letra ficar de pé. */
export function arcoDoNome(i: number, r: number, meiaLetra: number, baixo = meioDe(i) > 90 && meioDe(i) < 270) {
  const meio = meioDe(i)
  const raio = baixo ? r + meiaLetra : r - meiaLetra
  const [de, ate] = baixo ? [meio + 40, meio - 40] : [meio - 40, meio + 40]
  return `M${ponto(de, raio)}A${raio} ${raio} 0 0 ${baixo ? 0 : 1} ${ponto(ate, raio)}`
}

/** Ângulo do meio do setor `i`, com o disco parado na posição de origem. */
export const meioDe = (i: number) => i * 60 + 30

/** Quanto girar, pelo lado mais curto, para o setor `i` parar no bico (3 horas; 6 na tela estreita). */
export function caminho(angulo: number, i: number, estreita: boolean) {
  const falta = ((((estreita ? 180 : 90) - meioDe(i) - angulo) % 360) + 360) % 360
  return falta > 180 ? falta - 360 : falta
}

/** Deslocamento de `d` unidades para baixo na tela, escrito nas coordenadas do disco girado. */
export const paraBaixo = (d: number) =>
  ({ translate: `calc(var(--dv-sen, 0) * ${d}px) calc(var(--dv-cos, 1) * ${d}px)` })

export const ESTRELA = estrela(0, 0, 44, 48, .21)

// Placa: tinta grossa, moldura larga de metal em três tons, chanfro e espessura embaixo.
const FACE = [0, 0, 7, 0] as const
export const PLACA = desenhar(recortar({ corte: 26 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-face)', recuo: TRACO.grosso },
  { cor: 'var(--dv-tinta)', margem: FACE },
  { cor: 'var(--dv-metal-luz)', recuo: TRACO.grosso, margem: FACE },
  { cor: 'var(--dv-metal-sombra)', recuo: TRACO.grosso, margem: [3, 0, 7, 0] },
  { cor: 'var(--dv-metal)', recuo: TRACO.grosso, margem: [3, 0, 11, 0] },
  { cor: 'var(--dv-tinta)', recuo: 14, margem: FACE },
  { cor: 'var(--dv-chassi-aresta)', recuo: 17, margem: FACE },
  { cor: 'var(--dv-chassi)', recuo: 17, margem: [0, 0, 9, 0] },
])
export const JANELA = desenhar(recortar({ corte: 10 }), metalForte({ chanfro: 3, espessura: 3 }))
const TECLA_FORMA = recortar({ corte: 6 })
export const TECLA_BASE = desenhar(TECLA_FORMA, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-trilho-sombra)', recuo: TRACO.medio },
])
export const TECLA_TAMPA = desenhar(TECLA_FORMA, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-luz)', recuo: TRACO.medio },
  { cor: 'var(--dv-metal-sombra)', recuo: TRACO.medio, margem: [3, 0, 0, 3] },
  { cor: 'var(--dv-metal)', recuo: TRACO.medio, margem: [3, 3, 3, 3] },
])
