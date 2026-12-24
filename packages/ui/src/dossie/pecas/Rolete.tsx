'use client'

import { animate } from 'animejs/animation'
import { get } from 'animejs/utils'
import { useRef, useState } from 'react'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

/** Quantos algarismos a roda anda, com sinal: de 9 para 0 subindo é 1, e não −9. */
export const passos = (de: number, para: number, sobe: boolean) =>
  sobe ? (para - de + 10) % 10 : -((de - para + 10) % 10)

/** Contador mecânico. `casas` completa com zeros à esquerda. O leitor de tela recebe o número por `rotulo`. */
export function Rolete({ valor, casas = 1, rotulo }: { valor: number; casas?: number; rotulo?: string }) {
  const { anterior, atual } = useMudou(valor)
  const texto = String(Math.abs(valor)).padStart(casas, '0')
  return <span className="dv-rolete" role={rotulo ? 'img' : undefined} aria-label={rotulo} aria-hidden={rotulo ? undefined : true}>
    {valor < 0 && <span key="sinal">−</span>}
    {/* A chave conta a partir da direita: a unidade continua a mesma roda quando o número ganha uma casa. */}
    {texto.split('').map((a, i) => /\d/.test(a)
      ? <Roda key={texto.length - i} algarismo={Number(a)} sobe={atual >= anterior} />
      : <span key={texto.length - i}>{a}</span>)}
  </span>
}

/** Uma roda. O algarismo certo fica no fluxo; os que passam pela janela ficam acima e abaixo dele. */
function Roda({ algarismo, sobe }: { algarismo: number; sobe: boolean }) {
  const [giro, setGiro] = useState({ algarismo, passo: 0, vez: 0 })
  if (giro.algarismo !== algarismo) setGiro({ algarismo, passo: passos(giro.algarismo, algarismo, sobe), vez: giro.vez + 1 })

  const raiz = useRef<HTMLSpanElement>(null)
  /** Quantos algarismos ainda faltavam quando o giro anterior foi interrompido. */
  const sobra = useRef(0)
  const { passo, vez } = giro
  useMovimento(raiz, () => {
    const fita = raiz.current?.firstElementChild as HTMLElement | null
    const altura = fita?.offsetHeight
    if (vez === 0 || !fita || !altura) return
    // A fita tem um algarismo a mais em cada ponta; além disso a janela ficaria vazia.
    const falta = Math.max(Math.min(0, passo) - 1, Math.min(Math.max(0, passo) + 1, passo + sobra.current))
    sobra.current = falta
    animate(fita, {
      y: [falta * altura, 0], duration: Math.abs(falta) > 2 ? TEMPO.longo : TEMPO.medio,
      onRender: () => { sobra.current = get(fita, 'y', false) / altura },
      onComplete: () => { sobra.current = 0 },
    })
  }, [vez], () => { sobra.current = 0 })

  // `d` é a distância até o algarismo certo. Quando sobe, os antigos estão acima dele.
  const ate = Math.max(0, passo) + 1, desde = Math.min(0, passo) - 1
  const vizinhos = vez === 0 ? [] : Array.from({ length: ate - desde + 1 }, (_, i) => i + desde).filter(d => d !== 0)
  return <span ref={raiz} className="dv-roda">
    <span className="dv-roda-fita">
      {algarismo}
      {vizinhos.map(d => <i key={d} style={{ top: `${-d * 100}%` }}>{(algarismo - d + 20) % 10}</i>)}
    </span>
  </span>
}
