'use client'

import { useLayoutEffect, useRef, useState } from 'react'

const DENTE = 20, FUNDO = 7

/** Contorno do papel: serrilha dos dois lados, com o número certo de dentes para a altura. */
export function contornoDoPapel(l: number, a: number) {
  const n = Math.max(1, Math.round((a - 8) / DENTE)), passo = (a - 8) / n
  const lado = (fora: number, dentro: number, i: number) => `L${dentro} ${+((i + .5) * passo).toFixed(1)}L${fora} ${+((i + 1) * passo).toFixed(1)}`
  const direita = Array.from({ length: n }, (_, i) => lado(l - 2, l - 2 - FUNDO, i)).join('')
  const esquerda = Array.from({ length: n }, (_, i) => lado(2, 2 + FUNDO, n - 1 - i).replace(/L2 ([\d.]+)$/, `L2 ${+((n - 1 - i) * passo).toFixed(1)}`)).join('')
  return `M2 0H${l - 2}${direita}L${l - 5} ${a - 3}H5L2 ${+(n * passo).toFixed(1)}${esquerda}Z`
}

/** Fundo de papel que acompanha o tamanho do que está escrito. `rasgado` é o recibo arrancado. */
export function Papel({ rasgado = false }: { rasgado?: boolean }) {
  const raiz = useRef<SVGSVGElement>(null)
  const [t, setT] = useState({ l: 0, a: 0 })
  useLayoutEffect(() => {
    const pai = raiz.current!.parentElement!
    const medir = () => setT({ l: pai.offsetWidth, a: pai.offsetHeight })
    medir()
    const o = new ResizeObserver(medir)
    o.observe(pai)
    return () => o.disconnect()
  }, [])
  return <svg ref={raiz} className="dv-bancada-papel-fundo" width={t.l} height={t.a} aria-hidden focusable="false" strokeLinejoin="round">
    {t.l > 0 && <>
      <path d={contornoDoPapel(t.l, t.a)} fill="var(--dv-folha)" stroke="var(--dv-tinta)" strokeWidth="4" />
      <path d={`M10 3V${t.a - 8}`} stroke="var(--dv-folha-luz)" strokeWidth="3" />
      <path d={`M${t.l - 11} 3V${t.a - 8}H10`} fill="none" stroke="var(--dv-folha-sombra)" strokeWidth="3" />
      {rasgado
        ? <path d={`M2 0L${t.l * .14} 9L${t.l * .27} 3L${t.l * .41} 12L${t.l * .56} 4L${t.l * .7} 11L${t.l * .84} 2L${t.l - 2} 8V0Z`} fill="var(--dv-chassi)" stroke="var(--dv-tinta)" strokeWidth="2.5" />
        : <path d={`M12 13H${t.l - 12}`} stroke="var(--dv-tinta)" strokeWidth="2.5" strokeDasharray="1 8" strokeLinecap="round" />}
    </>}
  </svg>
}
