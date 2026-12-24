'use client'

import { useState } from 'react'

/** Par anterior/atual de um valor, calculado no render. `vez` cresce a cada mudança. */
export function useMudou<T>(valor: T) {
  const [estado, setEstado] = useState({ anterior: valor, atual: valor, vez: 0 })
  if (!Object.is(estado.atual, valor)) {
    setEstado({ anterior: estado.atual, atual: valor, vez: estado.vez + 1 })
  }
  return estado
}
