/** Setor que recebe o foco com cada tecla. `null` quando a tecla não anda pela roda. */
export function vizinho(i: number, tecla: string, total = 6): number | null {
  if (tecla === 'ArrowRight' || tecla === 'ArrowDown') return (i + 1) % total
  if (tecla === 'ArrowLeft' || tecla === 'ArrowUp') return (i + total - 1) % total
  if (tecla === 'Home') return 0
  if (tecla === 'End') return total - 1
  return null
}
