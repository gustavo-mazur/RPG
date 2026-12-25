'use client'
import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { guardarEtapa } from '../../rede/personagens'

/** Guarda no servidor onde a pessoa está, para o rascunho reabrir ali. Sem rede, tenta de novo quando ela volta. */
export function useGuardarEtapa(etapa: number, aberta: boolean) {
  const { id, estado } = useFichaAberta()
  const consultas = useQueryClient()
  const doServidor = estado.personagem?.step
  const guardada = useRef<number>(undefined)
  // Um pedido por vez: o último a chegar é o que vale.
  const fila = useRef<Promise<void>>(Promise.resolve())
  useEffect(() => {
    if (!aberta) return
    guardada.current ??= doServidor
    let atual = true
    const enviar = () => {
      fila.current = fila.current.then(async () => {
        if (!atual || guardada.current === etapa) return
        try {
          await guardarEtapa(id, etapa)
          guardada.current = etapa
          void consultas.invalidateQueries({ queryKey: ['personagens'] })
        } catch { /* Só o lugar em que a pessoa parou: não interrompe a criação. */ }
      })
    }
    enviar()
    window.addEventListener('online', enviar)
    return () => { atual = false; window.removeEventListener('online', enviar) }
  }, [id, etapa, aberta, doServidor, consultas])
}
