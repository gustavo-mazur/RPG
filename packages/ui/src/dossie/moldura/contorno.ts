// Contorno de uma peça recortada, descrito sem saber o tamanho dela.
// Cada coordenada é uma fração do lado (`f`) mais um valor fixo (`px`), que vira `calc()` no clip-path.
// Todo trecho inclinado tem tamanho fixo em px. Por isso o canto nunca deforma e o recuo é exato.

export type Medida = { f: number; px: number }
export type Ponto = { x: Medida; y: Medida }
export type Contorno = readonly Ponto[]

/**
 * Degrau em um lado, com rampas de 45 graus.
 * `fundo` positivo entra na peça; negativo sai dela, como a alça do botão principal.
 * `de` e `ate` são medidos na linha mais externa do lado.
 */
export type Entalhe = { de: Medida; ate: Medida; fundo: number }

export type Forma = {
  /** Corte dos cantos em px. Um par separa os de cima dos de baixo. */
  corte: number | readonly [cima: number, baixo: number]
  /** Quebra os cantos de cima em dois, com um trecho reto deste tamanho no meio. */
  degrau?: number
  topo?: Entalhe
  base?: Entalhe
  /** Vale para a esquerda e a direita. */
  lados?: Entalhe
}

const m = (f: number, px: number): Medida => ({ f, px })
const mais = (a: Medida, px: number) => m(a.f, a.px + px)

/** Entalhe centralizado com largura fixa. */
export const noCentro = (largura: number, fundo: number): Entalhe =>
  ({ de: m(.5, -largura / 2), ate: m(.5, largura / 2), fundo })
/** Entalhe que vai de uma ponta à outra e guarda `margem` px de cada lado. */
export const entrePontas = (margem: number, fundo: number): Entalhe =>
  ({ de: m(0, margem), ate: m(1, -margem), fundo })

const saliencia = (e?: Entalhe) => Math.max(0, -(e?.fundo ?? 0))

/** Pontos de um lado, do começo ao fim, como (posição ao longo do lado, profundidade). */
function lado(inicio: number, fim: number, e?: Entalhe): [Medida, number][] {
  const borda = saliencia(e)
  const meio: [Medida, number][] = !e ? [] : e.fundo > 0
    ? [[e.de, 0], [mais(e.de, e.fundo), e.fundo], [mais(e.ate, -e.fundo), e.fundo], [e.ate, 0]]
    : [[mais(e.de, -borda), borda], [e.de, 0], [e.ate, 0], [mais(e.ate, borda), borda]]
  return [[m(0, inicio), borda], ...meio, [m(1, -fim), borda]]
}

/** Retângulo de cantos cortados, com degraus opcionais. Sentido horário, a partir do alto à esquerda. */
export function recortar({ corte, degrau = 0, topo, base, lados }: Forma): Contorno {
  const [cima, baixo] = typeof corte === 'number' ? [corte, corte] : corte
  const dentro = saliencia(lados)
  const alto = lado(dentro + cima + degrau, dentro + cima + degrau, topo).map(([x, d]) => ({ x, y: m(0, d) }))
  const direita = lado(saliencia(topo) + cima, saliencia(base) + baixo, lados).map(([y, d]) => ({ x: m(1, -d), y }))
  const fundo = lado(dentro + baixo, dentro + baixo, base).map(([x, d]) => ({ x, y: m(1, -d) })).reverse()
  const esquerda = lado(saliencia(topo) + cima, saliencia(base) + baixo, lados).map(([y, d]) => ({ x: m(0, d), y })).reverse()
  const meio = m(0, saliencia(topo) + cima / 2), recuo = dentro + cima / 2
  const quinaE = degrau ? [{ x: m(0, recuo), y: meio }, { x: m(0, recuo + degrau), y: meio }] : []
  const quinaD = degrau ? [{ x: m(1, -recuo - degrau), y: meio }, { x: m(1, -recuo), y: meio }] : []
  // Canto sem corte gera o mesmo ponto duas vezes; o recuo precisa de trechos com comprimento.
  return [...quinaE, ...alto, ...quinaD, ...direita, ...fundo, ...esquerda].filter((p, i, todos) => !igual(p, todos[(i + 1) % todos.length]))
}

const igual = (a: Ponto, b: Ponto) => a.x.f === b.x.f && a.x.px === b.x.px && a.y.f === b.y.f && a.y.px === b.y.px

/** Direção de um trecho. Só é conhecida se ele for reto ou tiver tamanho fixo. */
function direcao(a: Ponto, b: Ponto) {
  const fx = b.x.f - a.x.f, fy = b.y.f - a.y.f, px = b.x.px - a.x.px, py = b.y.px - a.y.px
  if ((fx && (fy || py)) || (fy && px)) throw Error('Trecho inclinado precisa ter tamanho fixo em px')
  const x = fx || px, y = fy || py, comprimento = Math.hypot(x, y)
  return { x: x / comprimento, y: y / comprimento }
}

/** Contorno paralelo, `d` px para dentro. Negativo vai para fora. A espessura é a mesma em retas e cantos. */
export function recuar(contorno: Contorno, d: number): Contorno {
  const n = contorno.length
  return contorno.map((p, i) => {
    const a = direcao(contorno[(i + n - 1) % n], p), b = direcao(p, contorno[(i + 1) % n])
    const k = d / (1 + a.x * b.x + a.y * b.y)
    return { x: mais(p.x, -(a.y + b.y) * k), y: mais(p.y, (a.x + b.x) * k) }
  })
}

const numero = (v: number) => String(+v.toFixed(2))
function css({ f, px }: Medida) {
  if (!f) return `${numero(px)}px`
  const fracao = `${numero(f * 100)}%`
  return +px.toFixed(2) ? `calc(${fracao} ${px < 0 ? '-' : '+'} ${numero(Math.abs(px))}px)` : fracao
}
const pontos = (c: Contorno) => c.map(p => `${css(p.x)} ${css(p.y)}`)

/** Valor de `clip-path` com a peça cheia. */
export const cheio = (c: Contorno) => `polygon(${pontos(c).join(',')})`

/** Valor de `clip-path` só com um traço de `espessura` px, encostado no contorno por dentro. */
export function traco(c: Contorno, espessura: number) {
  const fora = pontos(c), dentro = pontos(recuar(c, espessura))
  return `polygon(evenodd,${[...fora, fora[0], ...dentro, dentro[0]].join(',')})`
}
