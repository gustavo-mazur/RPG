export const CUSTO_MAXIMO = 12
/** Aviso de quem não tem custo e, por isso, não pode ser usada. */
export const SEM_CUSTO = 'Sem custo'
const RAIO = 44, VAO = 10.5
const n = (v: number) => +v.toFixed(2)
const ponto = (graus: number) => {
  const a = graus * Math.PI / 180
  return `${n(RAIO * Math.sin(a))} ${n(-RAIO * Math.cos(a))}`
}

/** Um arco por PE, em caixa de 100 centrada em zero. Com 1 e 2 PE os vãos ficam dos lados, como na folha 07. */
export function arcos(custo: number): string[] {
  const total = Math.min(CUSTO_MAXIMO, Math.max(1, Math.round(custo) || 1))
  const passo = 360 / total, inicio = total < 3 ? 90 : 0
  const vao = Math.min(VAO / RAIO * 180 / Math.PI, passo * .3)
  return Array.from({ length: total }, (_, i) => {
    const de = inicio + i * passo + vao / 2, ate = inicio + (i + 1) * passo - vao / 2
    return `M${ponto(de)}A${RAIO} ${RAIO} 0 ${ate - de > 180 ? 1 : 0} 1 ${ponto(ate)}`
  })
}
