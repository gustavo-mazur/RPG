'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { validar, type Campo, type Valores } from './validar'

/** O que deu errado: por campo, no formulário inteiro, e qual campo recebe o foco quando nenhum tem erro próprio. */
export type Recusa = { erros?: Valores; falha?: string; foco?: Campo }

/** Confere, envia uma vez só e leva o foco ao primeiro erro. `aoEnviar` devolve a recusa, se houver. */
export function useFormulario(campos: readonly Campo[], aoEnviar: (valores: Valores) => Promise<Recusa | void>) {
  const form = useRef<HTMLFormElement>(null)
  const ocupado = useRef(false)
  const [recusa, recusar] = useState<Recusa>({})
  const [enviando, esperar] = useState(false)

  useEffect(() => {
    const campo = campos.find(nome => recusa.erros?.[nome]) ?? recusa.foco
    if (campo) form.current?.querySelector<HTMLInputElement>(`[name="${campo}"]`)?.focus()
    // Só uma recusa nova move o foco.
  }, [recusa]) // eslint-disable-line react-hooks/exhaustive-deps

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (ocupado.current) return
    const escrito = new FormData(evento.currentTarget)
    const { valores, erros } = validar(campos, campo => String(escrito.get(campo) ?? ''))
    if (Object.keys(erros).length) return recusar({ erros })
    ocupado.current = true
    recusar({}); esperar(true)
    try { recusar(await aoEnviar(valores) ?? {}) } finally { ocupado.current = false; esperar(false) }
  }
  return { form, enviar, enviando, erros: recusa.erros ?? {}, falha: recusa.falha, /** Apaga os erros e leva o foco a um campo. */ limpar: (foco: Campo) => recusar({ foco }) }
}
