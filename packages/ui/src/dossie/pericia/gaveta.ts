// O que cada gesto faz com a gaveta e com a escolha. Sem DOM, para testar direto.
export type Gesto =
  | 'ponteiro-entra' | 'ponteiro-sai'
  | 'foco-entra' | 'foco-sai' | 'escape'
  /** Clique de mouse, Enter ou espaço. */
  | 'acionar'
  | 'tocar-placa' | 'tocar-gaveta' | 'tocar-fora'

type Situacao = { aberta: boolean; escolhida: boolean }

/** `escolher` diz se o gesto também marca ou desmarca a perícia. */
export function reagir(gesto: Gesto, { aberta, escolhida }: Situacao): { aberta: boolean; escolher: boolean } {
  switch (gesto) {
    case 'ponteiro-entra': case 'foco-entra': return { aberta: true, escolher: false }
    case 'acionar': return { aberta: true, escolher: true }
    // No toque não há como espiar antes. Tocar em uma escolhida que está fechada só abre, para não desmarcar sem querer.
    case 'tocar-placa': return { aberta: true, escolher: aberta || !escolhida }
    default: return { aberta: false, escolher: false }
  }
}
