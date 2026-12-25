export type Pendencia = {
  id: string
  /** Número da etapa da criação onde se resolve. */
  etapa: number
  texto: string
}

/** `viva` está pendurada; `caindo` acabou de ser resolvida; `vazia` é o gancho que sobrou. */
export type Linha = { p: Pendencia; estado: 'viva' | 'caindo' | 'vazia'; atraso: number }

/** Intervalo entre as quedas quando várias se resolvem de uma vez. */
export const PASSO_DA_QUEDA = 90

export const linhasDe = (atuais: readonly Pendencia[]): Linha[] => atuais.map(p => ({ p, estado: 'viva', atraso: 0 }))

/**
 * Junta o que está na tela com a lista nova. Quem saiu fica no lugar até terminar de cair;
 * quem já caiu some quando a lista volta a ter o que mostrar.
 */
export function mesclar(antes: readonly Linha[], atuais: readonly Pendencia[]): Linha[] {
  const novos = new Map(atuais.map(p => [p.id, p]))
  let saidas = 0
  const lista: Linha[] = atuais.map(p => ({ p, estado: 'viva', atraso: 0 }))
  let ultimo = -1
  for (const linha of antes) {
    const id = linha.p.id
    if (novos.has(id)) { ultimo = lista.findIndex(l => l.p.id === id); continue }
    if (linha.estado === 'vazia' && atuais.length) continue
    const sai: Linha = linha.estado === 'viva' ? { p: linha.p, estado: 'caindo', atraso: saidas++ * PASSO_DA_QUEDA } : linha
    lista.splice(++ultimo, 0, sai)
  }
  return lista
}

export const rotuloDaTira = (p: Pendencia) => `Etapa ${p.etapa}: ${p.texto}`

export const anuncio = (quantas: number) =>
  quantas ? `Falta preencher: ${quantas} ${quantas === 1 ? 'pendência' : 'pendências'}.` : 'Tudo pronto.'
