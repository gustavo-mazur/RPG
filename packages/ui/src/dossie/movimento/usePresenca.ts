'use client'

import { useCallback, useState } from 'react'

/** Mantém na tela os itens removidos até a saída terminar. */
export function usePresenca<T extends { id: string }>(atuais: readonly T[]) {
  const chave = atuais.map(item => item.id).join('|')
  const [memoria, setMemoria] = useState({ chave, atuais, saindo: [] as T[] })

  if (memoria.chave !== chave) {
    const ids = new Set(atuais.map(item => item.id))
    const saindo = [...memoria.saindo, ...memoria.atuais].filter(item => !ids.has(item.id))
    setMemoria({ chave, atuais, saindo })
  }

  const concluir = useCallback((id: string) => {
    setMemoria(m => ({ ...m, saindo: m.saindo.filter(item => item.id !== id) }))
  }, [])

  return { saindo: memoria.saindo, concluir }
}
