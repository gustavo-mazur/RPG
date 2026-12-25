'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { navegador } from '../ficha/navegador'
import { createText, type Send } from '../ficha/texto'

export type { SaveState } from '../ficha/texto'

// Um texto por chave, fora do React: sair e voltar à tela não cria um segundo envio do mesmo texto.
const texts = new Map<string, unknown>()

/** O texto daquela chave. Na primeira vez ele é criado, e um rascunho guardado no aparelho volta e é enviado. */
export function textoDe<T extends object>(key: string, saved: T & { revision: number }, send: Send<T>) {
  let found = texts.get(key) as ReturnType<typeof createText<T>> | undefined
  if (!found) texts.set(key, found = createText<T>(key, saved, send, navegador))
  return found
}

/** Grava 800 ms após a última tecla e guarda o rascunho no IndexedDB a cada mudança. */
export function useAutosave<T extends object>({ key, saved, send }: { key: string; saved: T & { revision: number }; send: Send<T> }) {
  const [text] = useState(() => textoDe(key, saved, send))
  const { value, state, failure } = useSyncExternalStore(text.subscribe, text.snapshot, text.snapshot)
  useEffect(() => { text.use(send) })
  useEffect(() => { text.server(saved) }, [text, saved])
  // Ao sair da tela o que falta é enviado na hora.
  useEffect(() => text.flush, [text])
  /** `server` recebe a versão lida agora do servidor. `failure` traz a mensagem do servidor quando `state` é `recusado`. */
  return { value, set: text.set, state, failure: failure?.mensagem, reload: text.reload, server: text.server }
}
