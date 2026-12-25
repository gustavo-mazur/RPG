'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { CONSULTA_REDUZIR } from '../movimento/tempos'
import { arrumar, soltar, type LinkAtivo } from './logica'
import { Nicho } from './Nicho'

const reduz = () => matchMedia(CONSULTA_REDUZIR).matches

/** O quadro de ganchos: um nicho por link, pelo menos quatro. O que não couber rola por dentro, de nicho em nicho. */
export function Quadro({ links, copiada, revogando = [], aoRevogar }: {
  links: readonly LinkAtivo[]
  copiada?: string
  revogando?: readonly string[]
  aoRevogar: (id: string) => void
}) {
  const chave = links.map(l => l.id).join('|')
  const [memoria, setMemoria] = useState(() => ({ chave, vagas: arrumar([], links), novas: [] as string[] }))
  if (memoria.chave !== chave) {
    const antigas = new Set(memoria.vagas.map(v => v?.id))
    setMemoria({ chave, vagas: arrumar(memoria.vagas, links), novas: links.filter(l => !antigas.has(l.id)).map(l => l.id) })
  }
  const cair = useCallback((id: string) => setMemoria(m => ({ ...m, vagas: soltar(m.vagas, id) })), [])
  const { vagas, novas } = memoria

  const lista = useRef<HTMLUListElement>(null)
  const [rolo, setRolo] = useState({ de: 0, parte: 1 })
  const medir = useCallback(() => {
    const el = lista.current
    if (!el) return
    const parte = Math.min(1, el.clientWidth / (el.scrollWidth || 1)), de = el.scrollLeft / (el.scrollWidth || 1)
    setRolo(r => Math.abs(r.de - de) < .002 && Math.abs(r.parte - parte) < .002 ? r : { de, parte })
  }, [])
  useLayoutEffect(() => {
    const ro = new ResizeObserver(medir)
    ro.observe(lista.current!)
    return () => ro.disconnect()
  }, [medir])
  useLayoutEffect(medir, [vagas.length, medir])

  // A chave nova pode estar fora da janela: a lista desliza até o gancho dela.
  useLayoutEffect(() => {
    const el = lista.current!, li = novas[0] && el.querySelector<HTMLElement>(`[data-id="${CSS.escape(novas[0])}"]`)
    if (!li) return
    const fora = li.offsetLeft < el.scrollLeft - 1 || li.offsetLeft + li.offsetWidth > el.scrollLeft + el.clientWidth + 1
    if (fora) el.scrollTo({ left: li.offsetLeft, behavior: reduz() ? 'auto' : 'smooth' })
  }, [novas])

  const andar = (sentido: number) => {
    const el = lista.current!, passo = el.querySelector('li')!.offsetWidth + 8
    el.scrollBy({ left: sentido * passo, behavior: reduz() ? 'auto' : 'smooth' })
  }
  const rola = rolo.parte < .99
  return <div className="dv-chaves-quadro">
    <div className="dv-chaves-rolagem" data-rola={rola || undefined}>
      <button type="button" className="dv-nativo" aria-label="Ver chaves anteriores" disabled={!rola || rolo.de < .005} onClick={() => andar(-1)}>‹</button>
      <span aria-hidden><i style={{ left: `${rolo.de * 100}%`, width: `${rolo.parte * 100}%` }} /></span>
      <button type="button" className="dv-nativo" aria-label="Ver chaves seguintes" disabled={!rola || rolo.de + rolo.parte > .995} onClick={() => andar(1)}>›</button>
    </div>
    <ul ref={lista} onScroll={medir} aria-label="Chaves no quadro">
      {vagas.map((l, i) => <Nicho key={l?.id ?? `vago-${i}`} link={l ?? undefined} nova={!!l && novas.includes(l.id)}
        copiada={!!l && copiada === l.id} ocupada={!!l && revogando.includes(l.id)} aoRevogar={aoRevogar} aoCair={cair} />)}
    </ul>
    {!links.length && !vagas.some(Boolean) && <p className="dv-chaves-nenhum" aria-hidden>Nenhum link ativo.</p>}
  </div>
}
