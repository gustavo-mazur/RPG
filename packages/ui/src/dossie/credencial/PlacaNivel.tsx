'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ABA_LATERAL, PLACA_NIVEL, TAMPA_NIVEL, TAMPA_VERSO } from './formas'
import { Pino } from './metais'

/** Quanto a tampa pode subir acima do eixo, em px. O mesmo número está no css. */
const FOLGA = 44

/**
 * Plaquinha do nível. Ao subir, o eixo aparece, a tampa com o número antigo gira para trás,
 * fica um instante em pé e desce por trás do aro, sem cobrir o nome.
 */
export function PlacaNivel({ nivel, virando = false }: { nivel: number; virando?: boolean }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { anterior, vez } = useMudou(nivel)
  const [fim, setFim] = useState(vez)
  const subiu = vez !== fim && nivel > anterior
  const antigo = virando ? nivel - 1 : anterior

  useMovimento(raiz, () => {
    if (!subiu) return
    createTimeline({ onComplete: () => setFim(vez) })
      .add('.dv-credencial-eixo > *', { scale: [0, 1], duration: TEMPO.toque, ease: CURVA.assentar })
      // Recua um nada, sobe com peso, passa do ponto e assenta em pé.
      .add('.dv-credencial-aba', { rotateX: [0, -9], duration: TEMPO.toque, ease: CURVA.assentar }, '<<')
      .add('.dv-credencial-aba', { rotateX: 130, duration: TEMPO.longo, ease: CURVA.bater })
      .add('.dv-credencial-aba', { rotateX: 123, duration: TEMPO.curto, ease: CURVA.assentar })
      // Segue para trás; o corte desce junto, até a linha do eixo, e o aro a esconde.
      .add('.dv-credencial-aba', { rotateX: 178, duration: TEMPO.medio, ease: CURVA.sair }, `+=${TEMPO.tracado}`)
      .add('.dv-credencial-corte', { clipPath: ['inset(0px -20px 0px -20px)', `inset(${FOLGA}px -20px 0px -20px)`], duration: TEMPO.medio, ease: 'linear' }, '<<')
      .add('.dv-credencial-eixo > *', { scale: 0, duration: TEMPO.toque, ease: CURVA.sair })
  }, [vez], () => setFim(vez))

  return <div ref={raiz} className="dv-credencial-nivel" data-virando={virando || undefined}>
    {[0, 1].map(i => <span key={i} className="dv-credencial-orelha" aria-hidden>
      <Moldura desenho={ABA_LATERAL} /><ParafusoForte tamanho={20} giro={i ? -20 : 25} />
    </span>)}
    <p><Moldura desenho={PLACA_NIVEL} /><b>Nível {nivel}</b></p>
    {(subiu || virando) && <span key={vez} className="dv-credencial-virada" aria-hidden>
      <span className="dv-credencial-corte">
        <span className="dv-credencial-aba">
          <span><Moldura desenho={TAMPA_NIVEL} />Nível {antigo}</span>
          <span><Moldura desenho={TAMPA_VERSO} />{antigo}</span>
        </span>
      </span>
      <span className="dv-credencial-eixo"><i /><Pino /><Pino /></span>
    </span>}
  </div>
}
