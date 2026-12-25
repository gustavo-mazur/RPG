'use client'

import { createTimeline } from 'animejs/timeline'
import { set } from 'animejs/utils'
import { useLayoutEffect, useRef, useState } from 'react'
import { CURVA } from '../movimento/tempos'
import { comSinal, numero, type Lancamento } from './conta'
import { semMovimento } from '../movimento/semMovimento'

// Pontas de baixo: cortada a 45 graus (parado) ou picotada (depois de imprimir).
const CORTADA = 'M2 0V4L14 16H186L198 4V0'
const PICOTADA = `M2 0V13${Array.from({ length: 14 }, (_, i) => `L${2 + i * 14 + 7} 3L${2 + (i + 1) * 14} 13`).join('')}V0`

function Papel({ linhas, picotado, velho }: { linhas: readonly Lancamento[]; picotado: boolean; velho?: boolean }) {
  const [nova] = linhas
  const Lista = velho ? 'div' : 'ul', Linha = velho ? 'div' : 'li'
  return <div className={velho ? 'dv-dinheiro-papel dv-dinheiro-velho' : 'dv-dinheiro-papel'} aria-hidden={velho || undefined}>
    {velho && <svg className="dv-dinheiro-rasgo" viewBox="0 0 200 16" preserveAspectRatio="none"><path d={PICOTADA} transform="matrix(1 0 0 -1 0 16)" /></svg>}
    <div className="dv-dinheiro-folha">
      {nova ? <Lista aria-label={velho ? undefined : 'Recibo'}>{linhas.slice(0, 2).map(l =>
        <Linha key={l.id} title={l.motivo || undefined}><span>{l.motivo || (l.valor < 0 ? 'Saída' : 'Entrada')}</span> <b>{comSinal(l.valor)}</b></Linha>)}</Lista>
        : <p>Sem movimentações</p>}
      {nova?.antes !== undefined && <p className="dv-dinheiro-soma">
        {numero(nova.antes)} {nova.valor < 0 ? '−' : '+'} {numero(Math.abs(nova.valor))} = {numero(Math.round((nova.antes + nova.valor) * 100) / 100)}
      </p>}
    </div>
    <svg className="dv-dinheiro-ponta" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden><path d={picotado ? PICOTADA : CORTADA} /></svg>
  </div>
}

/** Papel que sai de dentro da boca. O anterior é destacado pelo picote e cai; o novo sai aos trancos. */
export function Recibo({ linhas, saiu }: { linhas: readonly Lancamento[]; saiu: boolean }) {
  const id = linhas[0]?.id
  const [memoria, setMemoria] = useState({ id, linhas, velho: linhas, picotado: saiu, vez: 0 })
  if (memoria.id !== id) setMemoria({ id, linhas, velho: memoria.linhas, picotado: memoria.vez > 0, vez: memoria.vez + 1 })
  else if (memoria.linhas !== linhas) setMemoria({ ...memoria, linhas })

  const raiz = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const [papel, velho] = raiz.current!.querySelectorAll<HTMLElement>('.dv-dinheiro-papel')
    if (!memoria.vez || semMovimento()) return
    const h = papel.offsetHeight
    set(papel, { y: -h })
    set(velho, { opacity: 1, y: 0, x: 0, rotate: 0 })
    const linha = createTimeline()
      // O puxão: o papel estica um pouco, rompe o picote e cai girando.
      .add(velho, { y: 7, duration: 90, ease: CURVA.assentar }, 0)
      .add(velho, { y: 120, x: -26, rotate: 13, duration: 480, ease: CURVA.sair }, 130)
      .add(velho, { opacity: 0, duration: 200 }, 410)
    // Quatro trancos do motor: um por linha, com parada entre eles.
    ;[.7, .46, .22, 0].forEach((falta, i) => linha.add(papel, { y: -h * falta, duration: 85, ease: CURVA.assentar }, 390 + i * 150))
    return () => { linha.cancel(); set(velho, { opacity: 0 }); set(papel, { y: 0 }) }
  }, [memoria.vez])

  return <div ref={raiz} className="dv-dinheiro-saida">
    <Papel linhas={linhas} picotado={saiu} />
    <Papel linhas={memoria.velho} picotado={memoria.picotado} velho />
  </div>
}
