'use client'

import { useCallback, useState } from 'react'
import { fila, type NaFila } from './fila'

/** Mantém na gaveta o que foi excluído até o triturador terminar. */
export function useFila<T extends { id: string }>(atuais: readonly T[]) {
  const [estado, setEstado] = useState(() => ({ atuais, lista: fila([], atuais) }))
  if (estado.atuais !== atuais) setEstado({ atuais, lista: fila(estado.lista, atuais) })
  const concluir = useCallback((id: string) => {
    setEstado(e => ({ ...e, lista: e.lista.filter((n: NaFila<T>) => !(n.saindo && n.item.id === id)) }))
  }, [])
  return { lista: estado.lista, concluir }
}
