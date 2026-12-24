/** Onde cada implante cobre a fita. As vagas cobertas ficam no fim, depois do limite que sobra. */
export function dividir(limite: number, implantes: readonly { id: string; custo: number; instalado?: boolean }[]) {
  let inicio = Math.max(0, limite)
  const placas = implantes.filter(i => i.instalado !== false && i.custo > 0).map(i => {
    const placa = { id: i.id, inicio, tamanho: i.custo }
    inicio += i.custo
    return placa
  })
  return { total: inicio, placas }
}
