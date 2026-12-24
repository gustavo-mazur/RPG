// Geometria dos cabos, medida na própria grade. `offset*` não muda com zoom nem com transform.
export type P = { x: number; y: number }
export type Cabo = {
  id: string
  /** Ponta do plugue e para onde ele aponta, em graus. */
  ponta: P
  giro: number
  /** Do plugue ao nó: reta até `a`, curva até `b` e o resto pelo tronco até `fim`. */
  inicio: P
  a: P
  c1: P
  c2: P
  b: P
  fim: P
}
export type Mapa = { l: number; a: number; cabos: Cabo[]; no: P | null }

const PLUGUE = 24
const p = (x: number, y: number): P => ({ x: Math.round(x), y: Math.round(y) })

/** `folga` puxa a curva para o lado, de través em relação à saída do plugue. */
export const caminho = ({ giro, inicio, a, c1, c2, b, fim }: Cabo, folga = 0) =>
  `M${inicio.x} ${inicio.y}L${a.x} ${a.y}C${giro ? c1.x + folga : c1.x} ${giro ? c1.y : c1.y + folga} ${c2.x} ${c2.y} ${b.x} ${b.y}L${fim.x} ${fim.y}`

/** Raio que cobre o cabo inteiro a partir de um ponto, com o traço e a barriga. */
export const raio = (c: Cabo, de: P) => Math.ceil(Math.max(...[c.ponta, c.inicio, c.a, c.c1, c.c2, c.b, c.fim].map(q => Math.hypot(q.x - de.x, q.y - de.y)))) + 30

/** Posição de um elemento dentro da grade. */
function caixa(e: HTMLElement, grade: HTMLElement) {
  let x = 0, y = 0
  for (let n: HTMLElement | null = e; n && n !== grade; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop }
  return { x, y, l: e.offsetWidth, a: e.offsetHeight }
}

export function medir(grade: HTMLElement): Mapa {
  const base = { l: grade.offsetWidth, a: grade.offsetHeight }
  const lista = grade.querySelector<HTMLElement>('.dv-bancada-circuito')
  const ligados = [...grade.querySelectorAll<HTMLElement>('.dv-bancada-circuito > li[data-ligado]')]
  const vaga = grade.querySelector<HTMLElement>('.dv-bancada-circuito > li[data-fileira=cima]')
  const debaixo = grade.querySelector<HTMLElement>('.dv-bancada-circuito > li[data-fileira=baixo]')
  if (!lista || !vaga || !debaixo || !ligados.length || grade.hasAttribute('data-desligar')) return { ...base, cabos: [], no: null }
  const cima = caixa(vaga, grade), baixo = caixa(debaixo, grade), circuito = caixa(lista, grade)
  const tronco = grade.querySelector<HTMLElement>('.dv-bancada-tronco')
  const largo = !!tronco?.offsetWidth
  // O tronco passa a meio caminho entre as saídas dos plugues de cima e de baixo.
  const cartucho = (li: HTMLElement) => li.querySelector<HTMLElement>('.dv-cartuchos-cartucho')!
  const pontaDeCima = (li: HTMLElement) => caixa(cartucho(li), grade).y + cartucho(li).offsetHeight - 11
  const pontaDeBaixo = baixo.y + 5
  const no = p(largo ? caixa(tronco!, grade).x + 24 : circuito.x + circuito.l / 2, (pontaDeCima(vaga) + pontaDeBaixo) / 2)

  const cabos: Cabo[] = ligados.map(li => {
    const c = caixa(li, grade), emCima = li.dataset.fileira === 'cima'
    const x = c.x + c.l / 2
    const ponta = p(x, emCima ? pontaDeCima(li) : pontaDeBaixo)
    const inicio = p(x, ponta.y + (emCima ? PLUGUE : -PLUGUE))
    // Desce ou sobe reto e entra no tronco deitado, numa curva só.
    const lado = Math.sign(no.x - x), r = Math.min(24, Math.abs(no.x - x))
    return {
      id: `${li.dataset.alvo}:${li.dataset.peca}`, ponta, giro: emCima ? -90 : 90, inicio, a: inicio,
      c1: p(x, inicio.y + (no.y - inicio.y) * .75), c2: p(x + lado * r * .3, no.y), b: p(x + lado * r, no.y), fim: no,
    }
  })
  if (largo) grade.querySelectorAll<HTMLElement>('.dv-bancada-cursor').forEach((e, i) => {
    const c = caixa(e, grade), y = c.y + c.a / 2
    const ponta = p(c.x + 9, y), inicio = p(c.x + 9 - PLUGUE, y)
    const lado = Math.sign(no.y - y), r = Math.max(0, Math.min(22, inicio.x - no.x, Math.abs(no.y - y)))
    cabos.push({
      id: `cursor:${i}`, ponta, giro: 0, inicio, a: p(no.x + r, y),
      c1: p(no.x + r * .45, y), c2: p(no.x, y + lado * r * .45), b: p(no.x, y + lado * r), fim: no,
    })
  })
  return { ...base, cabos, no }
}
