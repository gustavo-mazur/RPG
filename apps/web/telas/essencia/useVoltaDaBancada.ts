'use client'
import { useEffect, useRef } from 'react'

/** O grupo das manifestações na página. */
export const TECNICAS = 'essencia-tecnicas'

/** Ao voltar da bancada, o foco fica nas manifestações, de onde ela foi aberta. */
export function useVoltaDaBancada(montando: boolean) {
  const antes = useRef(false)
  useEffect(() => {
    if (antes.current && !montando) document.getElementById(TECNICAS)?.focus({ preventScroll: true })
    antes.current = montando
  }, [montando])
}
