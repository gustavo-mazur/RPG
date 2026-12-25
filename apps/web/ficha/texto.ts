import type { Ambiente } from './ambiente'
import { classificar, type Falha } from './falha'

export type SaveState = 'salvo' | 'salvando' | 'aguardando' | 'conflito' | 'recusado'
export type Send<T> = (value: T, revision: number) => Promise<{ revision: number }>
// `sent` é o último texto enviado: se o servidor o tem, só a resposta se perdeu.
type Draft<T> = { value: T; revision: number; sent?: T }

/** Um texto com salvamento automático. O rascunho fica no aparelho, em `key`, até o servidor confirmar. */
export function createText<T extends object>(
  key: string, first: T & { revision: number }, firstSend: Send<T>,
  { armazenamento, depois, aoReconectar }: Pick<Ambiente, 'armazenamento' | 'depois' | 'aoReconectar'>,
) {
  const fields = Object.keys(first).filter(name => name !== 'revision') as (keyof T)[]
  const pick = (source: T) => Object.fromEntries(fields.map(name => [name, source[name]])) as T
  const same = (a: T, b?: T) => !!b && fields.every(name => a[name] === b[name])
  let latest = first, send = firstSend
  let value = pick(first), revision = first.revision, sent: T | undefined
  let state: SaveState = 'salvo'
  let failure: Falha | undefined
  // Há texto que o servidor ainda não confirmou.
  let dirty = false, sending = false
  let unschedule = () => {}
  let loaded = false
  const early: Partial<T> = {}
  let shown: { value: T; state: SaveState; failure?: Falha } = { value, state }
  const listeners = new Set<() => void>()
  let writes: Promise<unknown> = Promise.resolve()

  const publish = () => { shown = { value, state, failure }; listeners.forEach(run => run()) }
  const keep = () => {
    const draft: Draft<T> | undefined = dirty ? { value, revision, sent } : undefined
    writes = writes.then(() => draft ? armazenamento.guardar(key, draft) : armazenamento.apagar(key)).catch(() => {})
  }
  const clean = () => { dirty = false; sent = undefined; state = 'salvo'; failure = undefined; keep() }
  const schedule = (delay: number) => { unschedule(); unschedule = depois(delay, () => void flush()) }

  async function flush() {
    unschedule()
    if (!loaded || !dirty || sending || state === 'conflito') return
    sending = true
    const going = value
    sent = going
    state = 'salvando'; failure = undefined
    keep(); publish()
    try {
      revision = (await send(going, revision)).revision
      sending = false
      if (same(value, going)) clean()
      else { keep(); schedule(800) }
    } catch (e) {
      sending = false
      failure = classificar(e)
      state = failure.tipo === 'conflito' ? 'conflito' : failure.tipo === 'recusada' ? 'recusado' : 'aguardando'
      // Só falha de rede ou do servidor vale a pena repetir sozinha. O que mudou durante o envio ainda não foi tentado.
      if (state === 'aguardando') schedule(5000)
      else if (state === 'recusado' && !same(value, going)) { state = 'salvando'; failure = undefined; schedule(800) }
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

  void armazenamento.ler<Draft<T>>(key).catch(() => undefined).then(draft => {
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
  aoReconectar(() => void flush())

  return {
    subscribe: (run: () => void) => { listeners.add(run); return () => { listeners.delete(run) } },
    snapshot: () => shown,
    server,
    use: (next: Send<T>) => { send = next },
    set(patch: Partial<T>) {
      if (!loaded) Object.assign(early, patch)
      value = { ...value, ...patch }
      dirty = true
      if (state !== 'conflito') { state = 'salvando'; failure = undefined; schedule(800) }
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
