// A tampa e a placa do título são recortes que arqueiam: o meio fica, as pontas sobem `--L` vezes `--arco`.
// Só o `clip-path` muda, então a peça é a mesma fechada, forçada e no meio do caminho.

const MEIO = [.08, .16, .25, .34, .42, .5, .58, .66, .75, .84, .92]
const ergue = (t: number) => `var(--arco) * var(--L) * ${+((2 * t - 1) ** 2).toFixed(3)}`

/**
 * Chapa de cantos cortados dentro de uma caixa que sobra `--L` por cima.
 * `lado` e `topo` recuam em px; `base` é qualquer medida CSS.
 */
export function arqueado({ corte, corteBase = `${corte}px`, lado = 0, topo = 0, base = '0px' }: { corte: number; corteBase?: string; lado?: number; topo?: number; base?: string }) {
  const alto = (t: number, y = 0) => `calc(var(--L) + ${topo + y}px - ${ergue(t)})`
  const baixo = (t: number, y = 0) => `calc(100% - ${base} - ${y}px - ${ergue(t)})`
  const e = (x: number) => `${lado + x}px`, d = (x: number) => `calc(100% - ${lado + x}px)`
  const acima = (t: number) => `calc(100% - ${base} - ${corteBase} - ${ergue(t)})`
  const ex = `calc(${lado}px + ${corteBase})`, dx = `calc(100% - ${lado}px - ${corteBase})`
  const x = (t: number) => `${t * 100}%`
  return `polygon(${[
    `${e(0)} ${alto(0, corte)}`, `${e(corte)} ${alto(0)}`,
    ...MEIO.map(t => `${x(t)} ${alto(t)}`),
    `${d(corte)} ${alto(1)}`, `${d(0)} ${alto(1, corte)}`,
    `${d(0)} ${acima(1)}`, `${dx} ${baixo(1)}`,
    ...[...MEIO].reverse().map(t => `${x(t)} ${baixo(t)}`),
    `${ex} ${baixo(0)}`, `${e(0)} ${acima(0)}`,
  ].join(',')})`
}
