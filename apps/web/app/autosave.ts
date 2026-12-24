'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { get, set, del } from 'idb-keyval'
import { ApiError } from './client'

export type SaveState = 'salvo' | 'salvando' | 'aguardando' | 'conflito'
type Send<T> = (value: T, revision: number) => Promise<{ revision: number }>
// `sent` é o último texto enviado: se o servidor o tem, só a resposta se perdeu.
type Draft<T> = { value: T; revision: number; sent?: T }

// Um texto por chave, fora do React: sair e voltar à tela não cria um segundo envio do mesmo texto.
const texts = new Map<string, unknown>()

function createText<T extends object>(key: string, first: T & { revision: number }, firstSend: Send<T>) {
  const fields = Object.keys(first).filter(name => name !== 'revision') as (keyof T)[]
  const pick = (source: T) => Object.fromEntries(fields.map(name => [name, source[name]])) as T
  const same = (a: T, b?: T) => !!b && fields.every(name => a[name] === b[name])
  let latest = first, send = firstSend
  let value = pick(first), revision = first.revision, sent: T | undefined
  let state: SaveState = 'salvo'
  // Há texto que o servidor ainda não confirmou.
  let dirty = false, sending = false, timer = 0
  let loaded = false
  const early: Partial<T> = {}
  let shown: { value: T; state: SaveState } = { value, state }
  const listeners = new Set<() => void>()
  let writes: Promise<unknown> = Promise.resolve()

  const publish = () => { shown = { value, state }; listeners.forEach(run => run()) }
  const keep = () => {
    const draft: Draft<T> | undefined = dirty ? { value, revision, sent } : undefined
    writes = writes.then(() => draft ? set(key, draft) : del(key)).catch(() => {})
  }
  const clean = () => { dirty = false; sent = undefined; state = 'salvo'; keep() }
  const schedule = (delay: number) => { clearTimeout(timer); timer = window.setTimeout(flush, delay) }

  async function flush() {
    clearTimeout(timer)
    if (!loaded || !dirty || sending || state === 'conflito') return
    sending = true
    const going = value
    sent = going
    state = 'salvando'
    keep(); publish()
    try {
      revision = (await send(going, revision)).revision
      sending = false
      if (same(value, going)) clean()
      else { keep(); schedule(800) }
    } catch (e) {
      sending = false
      const status = e instanceof ApiError ? e.status : 0
      state = status === 409 ? 'conflito' : 'aguardando'
      // Só falha de rede ou do servidor vale a pena repetir sozinha.
      if (!status || status >= 500) schedule(5000)
    }
    publish()
  }

  /** A versão que o servidor devolveu na última consulta. */
  function server(saved: T & { revision: number }) {
    // Uma consulta antiga não desfaz o que o servidor já confirmou.
    if (saved.revision < latest.revision || (!dirty && saved.revision < revision)) return
    latest = saved
    if (!loaded || sending) return
    if (!dirty) {
      if (saved.revision === revision && same(pick(saved), value)) return
      value = pick(saved); revision = saved.revision; publish()
    }
    else if (saved.revision > revision) {
      if (same(pick(saved), value)) { revision = saved.revision; clean(); publish() }
      else if (same(pick(saved), sent)) { revision = saved.revision; state = 'salvando'; publish(); void flush() }
    }
  }

  void get<Draft<T>>(key).catch(() => undefined).then(draft => {
    loaded = true
    if (draft) {
      value = { ...draft.value, ...early }
      revision = draft.revision
      sent = draft.sent
      dirty = true
      state = 'salvando'
    }
    server(latest)
    if (dirty) { keep(); void flush() }
    publish()
  })
  window.addEventListener('online', () => void flush())

  return {
    subscribe: (run: () => void) => { listeners.add(run); return () => { listeners.delete(run) } },
    snapshot: () => shown,
    server,
    use: (next: Send<T>) => { send = next },
    set(patch: Partial<T>) {
      if (!loaded) Object.assign(early, patch)
      value = { ...value, ...patch }
      dirty = true
      if (state !== 'conflito') { state = 'salvando'; schedule(800) }
      keep(); publish()
    },
    reload() {
      value = pick(latest)
      revision = latest.revision
      clean(); publish()
    },
    flush: () => void flush(),
  }
}

/** Grava 800 ms após a última tecla e guarda o rascunho no IndexedDB a cada mudança. */
export function useAutosave<T extends object>({ key, saved, send }: { key: string; saved: T & { revision: number }; send: Send<T> }) {
  const [text] = useState(() => {
    let found = texts.get(key) as ReturnType<typeof createText<T>> | undefined
    if (!found) texts.set(key, found = createText<T>(key, saved, send))
    return found
  })
  const { value, state } = useSyncExternalStore(text.subscribe, text.snapshot, text.snapshot)
  useEffect(() => { text.use(send) })
  useEffect(() => { text.server(saved) }, [text, saved])
  // Ao sair da tela o que falta é enviado na hora.
  useEffect(() => text.flush, [text])
  return { value, set: text.set, state, reload: text.reload }
}
