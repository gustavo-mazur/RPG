'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from '../movimento/tempos'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Rolete } from '../pecas/Rolete'
import { Grampo, Prancheta } from './Ferragens'
import { AMBAR, CABECA } from './formas'
import { Queda, type Lugar } from './Queda'
import { anuncio, linhasDe, mesclar, type Pendencia } from './texto'
import { Tira } from './Tira'
import { useVirada } from './useVirada'
import { Verso } from './Verso'

export type PropsPendencias = {
  pendencias: readonly Pendencia[]
  /** Levar à etapa da pendência. */
  aoEscolher: (p: Pendencia) => void
  rotulo?: string
}

/** O que falta preencher na revisão, numa prancheta. Folha 34. */
export function QuadroDePendencias({ pendencias, aoEscolher, rotulo = 'Falta preencher' }: PropsPendencias) {
  const chave = JSON.stringify(pendencias)
  const [memoria, setMemoria] = useState(() => ({ chave, linhas: linhasDe(pendencias) }))
  if (memoria.chave !== chave) setMemoria({ chave, linhas: mesclar(memoria.linhas, pendencias) })
  const { linhas } = memoria
  const caindo = linhas.some(l => l.estado === 'caindo')
  const virado = !pendencias.length && !caindo

  const raiz = useRef<HTMLElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const camada = useRef<HTMLDivElement>(null)
  const pronto = useRef<HTMLHeadingElement>(null)
  useVirada(raiz, virado)

  // Quem acabou de sair vira um pedaço de papel por cima da lista, no mesmo lugar.
  const [quedas, setQuedas] = useState<Lugar[]>([])
  const soltos = useRef(new Set<string>())
  useLayoutEffect(() => {
    const novas: Lugar[] = []
    for (const l of linhas) {
      if (l.estado !== 'caindo') { soltos.current.delete(l.p.id); continue }
      if (soltos.current.has(l.p.id) || window.matchMedia(CONSULTA_REDUZIR).matches) continue
      soltos.current.add(l.p.id)
      const li = lista.current?.querySelector(`[data-id="${CSS.escape(l.p.id)}"] .dv-pendencias-tira`)
      const de = li?.getBoundingClientRect(), base = camada.current?.getBoundingClientRect()
      if (de && base) novas.push({ chave: `${l.p.id}-${performance.now()}`, p: l.p, atraso: l.atraso, top: de.top - base.top, left: de.left - base.left, width: de.width, height: de.height })
    }
    if (novas.length) setQuedas(q => [...q, ...novas])
  }, [linhas])

  const fimDaQueda = useCallback((chave: string) => setQuedas(q => q.filter(x => x.chave !== chave)), [])
  const fimDoGancho = useCallback((id: string) => setMemoria(m => ({
    ...m, linhas: m.linhas.map(l => l.p.id === id && l.estado === 'caindo' ? { ...l, estado: 'vazia' } : l),
  })), [])

  // Mais do que cabe: a lista ganha as bordas sob as quais as tiras passam.
  useLayoutEffect(() => {
    const ul = lista.current!
    // Pela posição no leiaute, que não conta o deslocamento de quem ainda está subindo.
    const ultima = ul.lastElementChild as HTMLElement | null
    ul.toggleAttribute('data-cheia', !!ultima && ultima.offsetTop + ultima.offsetHeight > ul.clientHeight)
  }, [linhas])

  // Só quando todas terminaram: os ganchos vazios saem e as de baixo sobem.
  const antes = useRef(new Map<string, number>())
  const sobrando = !caindo && pendencias.length > 0 && linhas.some(l => l.estado === 'vazia')
  const medir = () => lista.current?.querySelectorAll<HTMLElement>('li[data-id]')
    .forEach(li => antes.current.set(li.dataset.id!, li.getBoundingClientRect().top))
  useLayoutEffect(() => {
    if (!sobrando) return
    medir()
    setMemoria(m => ({ ...m, linhas: m.linhas.filter(l => l.estado !== 'vazia') }))
  }, [sobrando])
  useLayoutEffect(() => {
    if (!antes.current.size || window.matchMedia(CONSULTA_REDUZIR).matches) return antes.current.clear()
    lista.current?.querySelectorAll<HTMLElement>('li[data-id]').forEach(li => {
      const de = antes.current.get(li.dataset.id!)
      const dy = de === undefined ? 0 : de - li.getBoundingClientRect().top
      if (dy) animate(li, { y: [dy, 0], duration: TEMPO.medio, ease: CURVA.assentar, onComplete: cleanInlineStyles })
    })
    antes.current.clear()
  }, [linhas.length])

  // O foco que estava na tira resolvida vai para a próxima, sem rolar a página.
  const comFoco = useRef(false)
  useLayoutEffect(() => {
    if (!comFoco.current || (document.activeElement && document.activeElement !== document.body && !document.activeElement.matches(':disabled'))) return
    const proxima = virado ? pronto.current : lista.current?.querySelector<HTMLElement>('button:not(:disabled)')
    if (!proxima) return
    comFoco.current = false
    proxima.focus({ preventScroll: true })
  }, [linhas, virado])

  return <section ref={raiz} className="dv-pendencias" aria-label={rotulo} data-virado={virado || undefined}
    onFocus={() => { comFoco.current = true }}
    onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) comFoco.current = false }}>
    <p className="dv-oculto" role="status">{anuncio(pendencias.length)}</p>
    <div className="dv-pendencias-corpo">
      <span className="dv-pendencias-quina" data-quina="alto" aria-hidden />
      <span className="dv-pendencias-quina" data-quina="baixo" aria-hidden />
      <div className="dv-pendencias-face" data-face="frente" inert={virado} aria-hidden={virado || undefined}>
        <Moldura desenho={AMBAR} />
        {['se', 'sd', 'ie', 'id'].map(c => <ParafusoForte key={c} className={`dv-pendencias-canto-${c}`} tipo="liso" tamanho={15} />)}
        <header className="dv-pendencias-cabeca" data-dois={pendencias.length > 9 || undefined}>
          <Moldura desenho={CABECA} />
          <Prancheta />
          <span className="dv-pendencias-risco" aria-hidden />
          <h2>Falta preencher</h2>
          <strong><Rolete valor={pendencias.length} rotulo={String(pendencias.length)} /></strong>
        </header>
        <Grampo />
        <ul ref={lista} className="dv-pendencias-lista">
          {linhas.map(l => <Tira key={l.p.id} linha={l} recolhe={pendencias.length > 0} aoEscolher={aoEscolher} aoFim={fimDoGancho} />)}
        </ul>
        <div ref={camada} className="dv-pendencias-camada">
          {quedas.map(q => <Queda key={q.chave} lugar={q} aoFim={fimDaQueda} />)}
        </div>
      </div>
      <Verso ref={pronto} oculto={!virado} />
    </div>
  </section>
}
