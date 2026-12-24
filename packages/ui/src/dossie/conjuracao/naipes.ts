export type NomeNaipe = 'espadas' | 'copas' | 'paus' | 'ouros'

/** Quanto os fios de Copas cedem para dentro: 0 em repouso, 1 apertados. Na folha 14, em caixa centrada em zero. */
export function fios(aperto: number): string[] {
  const c = 130 - 62 * aperto, n = (v: number) => +v.toFixed(1)
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([x, y]) =>
    `M${x * 14} ${y * 313}C${n(x * c * .5)} ${n(y * c * 1.86)} ${n(x * c * 1.55)} ${n(y * c * .82)} ${x * 302} ${y * 25}`)
}
