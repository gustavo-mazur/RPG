/** Inclinação e altura da carta `i` em um leque de `n`. O meio fica reto e no alto. */
export function leque(i: number, n: number) {
  const lado = i - (n - 1) / 2, abertura = Math.min(2.6, 11 / Math.max(1, n))
  const giro = lado * abertura
  return { giro: +giro.toFixed(2), desce: +(giro * giro * .22).toFixed(1) }
}

/** Para onde a tecla leva o foco. `null` quando a tecla não é da mão. */
export function vizinha(tecla: string, i: number, n: number): number | null {
  switch (tecla) {
    case 'ArrowRight': return Math.min(n - 1, i + 1)
    case 'ArrowLeft': return Math.max(0, i - 1)
    case 'Home': return 0
    case 'End': return n - 1
    default: return null
  }
}
