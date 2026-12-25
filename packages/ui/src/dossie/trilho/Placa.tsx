'use client'

import { animate } from 'animejs/animation'
import { useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { CURVA } from '../movimento/tempos'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { FOCO_PLACA, PLACA, VISTO } from './formas'
import { textoDaFalta, textoDaSituacao, type Etapa } from './logica'
import { Pino } from './Pino'

/** Número, nome e etiqueta. A placa e a janela do carro desenham o mesmo, no mesmo lugar. */
export function Texto({ etapa, numero }: { etapa: Etapa; numero: number }) {
  const falta = textoDaFalta(etapa)
  return <span className="dv-trilho-texto">
    <span className="dv-trilho-numero">{numero}</span>
    <span className="dv-trilho-nome" data-longo={etapa.nome.length > 17 || undefined}>{etapa.nome}</span>
    {falta && <span className="dv-trilho-falta"><b>{falta}</b></span>}
    {/* Na placa estreita cabe só a quantidade. */}
    {falta && <span className="dv-trilho-sinal">{etapa.faltam ?? 1}</span>}
  </span>
}

/**
 * Situação que o mecanismo mostra. Debaixo do carro ela fica como estava: o pino só afunda
 * quando o carro sai, para a pessoa ver.
 */
function useNoMecanismo(situacao: Etapa['situacao'], atual: boolean) {
  const [vista, setVista] = useState({ situacao, atual, liberada: false })
  const nova = atual ? vista.situacao : situacao
  if (vista.atual !== atual || vista.situacao !== nova) {
    setVista({ situacao: nova, atual, liberada: vista.atual && !atual })
  }
  return { situacao: nova, atraso: vista.liberada ? 380 : 0 }
}

export function Placa({ etapa, numero, atual, aoIr }: { etapa: Etapa; numero: number; atual: boolean; aoIr?: (id: string) => void }) {
  const raiz = useRef<HTMLLIElement>(null)
  const { situacao, atraso } = useNoMecanismo(etapa.situacao, atual)
  const feita = useMudou(situacao === 'completa')

  useMovimento(raiz, () => {
    if (!feita.vez) return
    const pino = raiz.current!.querySelector('.dv-trilho-pino-corpo')!
    const visto = raiz.current!.querySelector('.dv-trilho-visto')!
    if (feita.atual) {
      animate(pino, { translateY: [-4, 26], duration: 200, delay: atraso, ease: CURVA.bater })
      animate(visto, { rotateX: [-90, 0], opacity: [{ from: 0, to: 0, duration: 1 }, { to: 1, duration: 1 }], duration: 260, delay: atraso + 190, ease: CURVA.assentar })
    } else {
      animate(visto, { rotateX: [0, 90], opacity: [{ from: 1, to: 1, duration: 140 }, { to: 0, duration: 1 }], duration: 150, delay: atraso, ease: CURVA.sair })
      animate(pino, { translateY: [26, 0], duration: 240, delay: atraso + 140, ease: CURVA.assentar })
    }
  }, [feita.vez])

  return <li ref={raiz} className="dv-trilho-etapa" data-situacao={etapa.situacao} data-mostra={situacao}
    data-atual={atual || undefined} data-longo={etapa.nome.length > 17 || undefined} data-estado={etapa['data-estado']}>
    <button type="button" className="dv-nativo dv-trilho-botao" disabled={!aoIr} aria-current={atual ? 'step' : undefined}
      aria-label={`${numero}. ${etapa.nome}, ${textoDaSituacao(etapa)}`} onClick={() => aoIr?.(etapa.id)}>
      <span className="dv-trilho-chapa">
        <Moldura desenho={PLACA} />
        <ParafusoForte tipo="fenda" giro={-40} tamanho={13} />
        <ParafusoForte tipo="fenda" giro={35} tamanho={13} />
      </span>
      <Moldura desenho={FOCO_PLACA} className="dv-foco" />
      <Texto etapa={etapa} numero={numero} />
      <Pino />
      <span className="dv-trilho-visto">
        <Moldura desenho={VISTO} />
        <svg viewBox="0 0 24 18" width="22" height="17" aria-hidden><path d="M2 9.5 6 5.5 9.5 9 18.5 1 22 4.800 9.500 16.5Z" fill="var(--dv-tinta)" /></svg>
      </span>
    </button>
  </li>
}
