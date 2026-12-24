'use client'

import { animate } from 'animejs/animation'
import { useId, useRef, type CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Carro } from './Ferragens'
import { PLACA } from './formas'
import type { Dente } from './tipos'

/** Cursor que trava nos dentes. Os dentes são rádios; o botão do trilho também se arrasta. */
export function Cursor({ rotulo, dentes, valor, aoMudar, disabled = false }: {
  rotulo: string
  dentes: readonly Dente[]
  valor: string
  aoMudar: (id: string) => void
  disabled?: boolean
}) {
  const nome = useId()
  const i = Math.max(0, dentes.findIndex(d => d.id === valor))
  const raiz = useRef<HTMLFieldSetElement>(null)
  const { anterior, vez } = useMudou(i)
  // Solta do dente, corre, passa um pouco e trava com um tranco para baixo.
  useMovimento(raiz, () => {
    const botao = raiz.current!.querySelector<HTMLElement>('.dv-bancada-botao')!
    const passo = botao.parentElement!.clientWidth / dentes.length
    if (!vez) return
    const de = (anterior - i) * passo, rumo = Math.sign(i - anterior)
    animate(botao, {
      x: [
        { from: de, to: de - rumo * 4, duration: 60, ease: CURVA.assentar },
        { to: rumo * 7, duration: 170, ease: CURVA.bater },
        { to: -rumo * 2.5, duration: 70, ease: CURVA.assentar },
        { to: 0, duration: 60 },
      ],
      y: [{ from: -3, to: -3, duration: 230 }, { to: 3, duration: 60, ease: CURVA.bater }, { to: 0, duration: 90, ease: CURVA.assentar }],
    })
  }, [vez])

  return <fieldset ref={raiz} className="dv-nativo dv-bancada-cursor" disabled={disabled} style={{ '--n': dentes.length, '--i': i } as CSSProperties}>
    <legend className="dv-oculto">{rotulo}</legend>
    <Moldura desenho={PLACA} />
    <span className="dv-bancada-rotulo" aria-hidden>{rotulo}</span>
    <div className="dv-bancada-dentes">
      {dentes.map(d => <label key={d.id} className="dv-bancada-dente">
        <input type="radio" className="dv-oculto" name={nome} value={d.id} checked={d.id === valor} onChange={() => aoMudar(d.id)} />
        <span>{d.nome}</span><b>{d.modificador}</b>
      </label>)}
    </div>
    <div className="dv-bancada-regua" aria-hidden>
      <span className="dv-bancada-barra" />
      <span className="dv-bancada-passos">
        {dentes.map(d => <i key={d.id} />)}
        <span className="dv-bancada-botao"><Carro /></span>
      </span>
      <input type="range" tabIndex={-1} min={0} max={dentes.length - 1} step={1} value={i} onChange={e => aoMudar(dentes[+e.target.value].id)} />
    </div>
  </fieldset>
}
