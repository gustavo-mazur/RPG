'use client'

import { animate } from 'animejs/animation'
import { get, set } from 'animejs/utils'
import { useLayoutEffect, useRef, useState } from 'react'
import { passos } from '../pecas/Rolete'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'

/** Espera o puxão da alavanca; depois cada roda, da direita para a esquerda, para um pouco mais tarde. */
const ESPERA = 260, GIRO = 320, DEGRAU = 170

/** Uma roda do mostrador. `ordem` conta a partir da direita. `entrando`: roda nova, que parte do zero. */
export function Tambor({ algarismo, sobe, ordem, entrando }: { algarismo: number; sobe: boolean; ordem: number; entrando: boolean }) {
  const [giro, setGiro] = useState(() => ({ algarismo, passo: entrando ? passos(0, algarismo, sobe) : 0, vez: entrando ? 1 : 0 }))
  if (giro.algarismo !== algarismo) setGiro({ algarismo, passo: passos(giro.algarismo, algarismo, sobe), vez: giro.vez + 1 })

  const raiz = useRef<HTMLSpanElement>(null)
  const { passo, vez } = giro
  useLayoutEffect(() => {
    const fita = raiz.current?.firstElementChild as HTMLElement | null
    const altura = fita?.offsetHeight
    if (!vez || !passo || !fita || !altura || semMovimento()) return
    // Interrompida no meio, a roda continua de onde está; a fita acaba um algarismo além de cada ponta.
    const de = Math.max(Math.min(0, passo) - 1, Math.min(Math.max(0, passo) + 1, passo + Number(get(fita, 'y', false)) / altura)) * altura
    set(fita, { y: de })
    const passa = -Math.sign(passo) * altura * .17
    const anda = animate(fita, {
      y: [{ from: de, to: passa, delay: ESPERA, duration: GIRO + ordem * DEGRAU, ease: CURVA.assentar }, { to: 0, duration: 90, ease: CURVA.bater }],
    })
    const janela = raiz.current!.closest<HTMLElement>('.dv-dinheiro-janela')!
    const tranco = animate(janela, {
      y: [{ from: 0, to: 2.5, duration: 50 }, { to: 0, duration: 90 }], delay: ESPERA + GIRO + ordem * DEGRAU + 90, ease: CURVA.assentar,
    })
    return () => { anda.cancel(); tranco.cancel(); set(janela, { y: 0 }) }
  }, [vez, passo, ordem])

  // `d` é a distância até o algarismo certo. Quando sobe, os antigos estão acima dele.
  const ate = Math.max(0, passo) + 1, desde = Math.min(0, passo) - 1
  const vizinhos = vez === 0 ? [] : Array.from({ length: ate - desde + 1 }, (_, i) => i + desde).filter(d => d !== 0)
  return <span ref={raiz} className="dv-roda" aria-hidden>
    <span className="dv-roda-fita">
      {algarismo}
      {vizinhos.map(d => <i key={d} style={{ top: `${-d * 100}%` }}>{(algarismo - d + 20) % 10}</i>)}
    </span>
  </span>
}
