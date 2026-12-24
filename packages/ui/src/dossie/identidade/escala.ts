/** Quanto da barra está cheio, de 0 a 1. Máximo zero conta como vazia. */
export const parte = (valor: number, maximo: number) => maximo > 0 ? Math.max(0, Math.min(1, valor / maximo)) : 0

/** De quantos em quantos pontos vai uma marca, para não passar de `cabem` divisões. */
export function passoDaEscala(maximo: number, cabem: number) {
  for (let dez = 1; ; dez *= 10) for (const n of [1, 2, 5]) if (maximo / (n * dez) <= cabem) return n * dez
}

/** Valores onde cai uma marca, sem as duas pontas. */
export function marcas(maximo: number, cabem: number) {
  const passo = passoDaEscala(maximo, cabem), lista: number[] = []
  for (let v = passo; v < maximo; v += passo) lista.push(v)
  return lista
}
