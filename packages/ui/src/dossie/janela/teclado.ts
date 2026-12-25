const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]'

/** Paradas do Tab dentro da janela. Um grupo de rádios é uma parada só: o marcado, ou o primeiro. */
export function filaDoTab(raiz: HTMLElement): HTMLElement[] {
  const todos = [...raiz.querySelectorAll<HTMLElement>(FOCAVEIS)].filter(e => e.tabIndex >= 0 && e.closest('dialog') === raiz && !e.closest('[inert]') && e.getClientRects().length > 0)
  const radios = todos.filter((e): e is HTMLInputElement => (e as HTMLInputElement).type === 'radio')
  const parada = new Map<string, HTMLInputElement>()
  for (const r of radios) if (!parada.has(r.name) || r.checked) parada.set(r.name, r)
  return todos.filter(e => !radios.includes(e as HTMLInputElement) || parada.get((e as HTMLInputElement).name) === e)
}

/** Para onde o Tab dá a volta. `null` quando o navegador já resolve sozinho. */
export function proximoDoTab<T>(fila: readonly T[], atual: unknown, voltando: boolean): T | null {
  if (!fila.length) return null
  const i = fila.indexOf(atual as T)
  if (voltando) return i <= 0 ? fila[fila.length - 1] : null
  return i === fila.length - 1 ? fila[0] : null
}
