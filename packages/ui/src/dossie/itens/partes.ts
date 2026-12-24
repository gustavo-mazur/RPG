// Vocabulário dos desenhos de item. Cada desenho é uma lista de chapas, de trás para a frente.

/** O material é o sufixo de uma variável `--o-*` de itens.css. */
export type Material = 'tinta' | 'folha' | 'luz' | 'creme' | 'creme-luz' | 'creme-sombra' | 'metal' | 'metal-luz' | 'metal-sombra'
  | 'ferro' | 'aco' | 'aco-luz' | 'aco-sombra' | 'fita' | 'fita-luz' | 'fita-sombra' | 'lona' | 'lona-luz' | 'lona-sombra'
/** [caminho, material, traço em px]. Sem traço informado, 2; 0 é luz ou sombra chapada, sem tinta. */
export type Parte = readonly [d: string, cor: Material, traco?: number]

/** Onde a cinta cruza o objeto, na caixa de 240 × 130. `acima` leva a fivela; `abaixo`, os furos. */
export type Amarra = { x: number; y: number; angulo: number; acima: number; abaixo: number }

export type Desenho = {
  /** Contorno do objeto: a tinta grossa em volta e o buraco na espuma. */
  silhueta: readonly string[]
  pecas: readonly Parte[]
  /** Leva as coordenadas do desenho para a caixa de 240 × 130. `escala` mantém o traço na mesma espessura. */
  giro?: string
  escala?: number
  cinta: Amarra
}

export const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`
export const caixa = (x: number, y: number, l: number, a: number, c: number) =>
  `M${x + c} ${y}h${l - 2 * c}l${c} ${c}v${a - 2 * c}l${-c} ${c}h${2 * c - l}l${-c} ${-c}v${2 * c - a}Z`
/** Rebite em três tons, com a luz de cima à esquerda. */
export const rebite = (x: number, y: number, r = 5): Parte[] => [
  [oval(x, y, r), 'metal-sombra', 2], [oval(x - r * .14, y - r * .16, r * .72), 'metal', 0], [oval(x - r * .3, y - r * .34, r * .32), 'metal-luz', 0],
]
