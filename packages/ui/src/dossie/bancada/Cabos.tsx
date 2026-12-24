'use client'

import { animate } from 'animejs/animation'
import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject, type SVGProps } from 'react'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { usePresenca } from '../movimento/usePresenca'
import { caminho, medir, raio, type Cabo, type Mapa } from './geometria'

const CAMADAS: SVGProps<SVGGElement>[] = [
  { stroke: 'var(--dv-tinta)', strokeWidth: 17 },
  { className: 'dv-bancada-capa-funda', strokeWidth: 11 },
  { className: 'dv-bancada-capa', strokeWidth: 8, transform: 'translate(-.5 -1.2)' },
  { stroke: 'var(--dv-magia-claro)', strokeWidth: 2.25, transform: 'translate(-1 -2.8)' },
]

/** Os cabos por cima da grade, do cartucho ao nó e do nó aos cursores. Só desenho. */
export function Cabos({ grade }: { grade: RefObject<HTMLElement | null> }) {
  const [mapa, setMapa] = useState<Mapa | null>(null)
  const texto = useRef('')
  const base = useId().replace(/:/g, '')
  const atualizar = () => {
    if (!grade.current) return
    const novo = medir(grade.current), s = JSON.stringify(novo)
    if (s !== texto.current) { texto.current = s; setMapa(novo) }
  }
  useLayoutEffect(atualizar)
  useEffect(() => {
    const o = new ResizeObserver(atualizar)
    if (grade.current) o.observe(grade.current)
    return () => o.disconnect()
  }, [])

  // O que já estava ligado quando a bancada apareceu não se anima.
  const montada = useRef(false)
  useEffect(() => { if (mapa) montada.current = true }, [mapa])
  const ultimo = useRef(new Map<string, Cabo>())
  mapa?.cabos.forEach(c => ultimo.current.set(c.id, c))
  const { saindo, concluir } = usePresenca(mapa?.cabos ?? [])
  const vivos = new Set(mapa?.cabos.map(c => c.id))
  const todos = [...(mapa?.cabos ?? []), ...saindo.filter(c => !vivos.has(c.id)).map(c => ultimo.current.get(c.id)!)]

  return <svg className="dv-bancada-cabos" width={mapa?.l ?? 0} height={mapa?.a ?? 0} aria-hidden focusable="false">
    {todos.map(c => <Fio key={c.id} cabo={c} base={base} entra={montada} sai={!vivos.has(c.id)} concluir={concluir} />)}
    {/* Soldados: o contorno de todos, depois a capa de todos, depois a luz. Nenhum traço passa por cima do tronco. */}
    {CAMADAS.map((camada, i) => <g key={i} {...camada} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {todos.map(c => <use key={c.id} href={`#${base}-${c.id}`} clipPath={`url(#${base}-${c.id}-corte)`} />)}
    </g>)}
    {todos.map(c => <g key={c.id} data-plugue={c.id} transform={`translate(${c.ponta.x} ${c.ponta.y}) rotate(${c.giro})`}><Plugue /></g>)}
    {mapa?.no && <g className="dv-bancada-no" transform={`translate(${mapa.no.x} ${mapa.no.y})`}>
      <circle r="14" fill="var(--dv-tinta)" />
      <circle r="10" className="dv-bancada-no-capa" />
      <path d="M-8 -1A8 8 0 0 1 1 -8" fill="none" stroke="var(--dv-magia-claro)" strokeWidth="2.5" strokeLinecap="round" />
      <circle r="5.5" fill="var(--dv-tinta)" />
      <circle r="3.5" fill="var(--dv-folha-luz)" />
    </g>}
  </svg>
}

/** O caminho, o corte e o movimento de um cabo. Entra pelo plugue e cresce dali; sai soltando o plugue e recolhendo para o nó. */
function Fio({ cabo, base, entra, sai, concluir }: { cabo: Cabo; base: string; entra: RefObject<boolean>; sai: boolean; concluir: (id: string) => void }) {
  const [novo] = useState(() => entra.current)
  const raiz = useRef<SVGGElement>(null)
  const doCursor = cabo.id.startsWith('cursor')

  useMovimento(raiz as unknown as RefObject<HTMLElement>, () => {
    const g = raiz.current!
    const corte = g.querySelector<SVGCircleElement>('circle[data-corte]')!
    const plugue = g.ownerSVGElement!.querySelector(`[data-plugue="${cabo.id}"] > g`)!
    const fios = g.querySelectorAll('[data-fio]')
    const d = (folga: number) => fios.forEach(f => f.setAttribute('d', caminho(cabo, folga)))
    const de = (q: { x: number; y: number }) => { corte.setAttribute('cx', `${q.x}`); corte.setAttribute('cy', `${q.y}`) }
    const inteiro = raio(cabo, cabo.ponta)
    if (sai) {
      // Puxa o plugue, depois o cabo corre de volta para o nó.
      de(cabo.fim)
      animate(plugue, { x: [0, -16, -16], opacity: [1, 1, 0], duration: 260, ease: CURVA.assentar })
      animate(corte, { r: [raio(cabo, cabo.fim), 0], duration: 300, delay: 120, ease: CURVA.sair, onComplete: () => concluir(cabo.id) })
      return
    }
    if (!novo) return
    const espera = doCursor ? 620 : 300
    const balanco = { s: 0 }
    de(cabo.ponta)
    corte.setAttribute('r', '0')
    animate(plugue, { x: [{ from: -22, to: -22, duration: espera }, { to: 2, duration: 130, ease: CURVA.bater }, { to: 0, duration: 90 }], opacity: [{ from: 0, to: 0, duration: espera }, { to: 1, duration: 40 }] })
    animate(corte, { r: [0, inteiro], duration: 300, delay: espera + 120, ease: CURVA.assentar })
    animate(balanco, {
      s: [{ to: 11, duration: 130 }, { to: -5, duration: 120 }, { to: 0, duration: 110 }], delay: espera + 360,
      onRender: () => d(balanco.s),
    })
    return () => { d(0); corte.setAttribute('r', '4000') }
  }, [sai], () => { if (sai) concluir(cabo.id) })

  return <g ref={raiz} data-cabo={cabo.id} data-saindo={sai || undefined}>
    <defs>
      <path id={`${base}-${cabo.id}`} data-fio d={caminho(cabo)} />
      <clipPath id={`${base}-${cabo.id}-corte`}><circle data-corte cx={cabo.ponta.x} cy={cabo.ponta.y} r="4000" /></clipPath>
    </defs>
  </g>
}

/** Plugue de metal apontando para a direita, com a ponta em 0,0 e o cabo entrando em −24. */
const Plugue = () => <g className="dv-bancada-plugue-corpo" strokeLinejoin="round">
  <path d="M-27-8.5H-18V8.5H-27Z" className="dv-bancada-capa" stroke="var(--dv-tinta)" strokeWidth="3" />
  <path d="M-23-8V8" stroke="var(--dv-tinta)" strokeWidth="1.75" />
  <path d="M-19-12H-5L-2-9V9L-5 12H-19Z" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="3.5" />
  <path d="M-17.5-10H-5.5L-4-8.5V-5H-17.5Z" fill="var(--dv-metal-luz)" />
  <path d="M-17.5 5H-4V8.5L-5.5 10H-17.5Z" fill="var(--dv-metal-sombra)" />
  <path d="M-13-12V12M-9-12V12" stroke="var(--dv-tinta)" strokeWidth="1.25" />
  <path d="M-2-6H3V6H-2Z" fill="var(--dv-metal-sombra)" stroke="var(--dv-tinta)" strokeWidth="2.5" />
</g>
