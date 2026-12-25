'use client'

import { animate } from 'animejs/animation'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { CURVA, PASSO } from '../movimento/tempos'
import { limparCodigo, TAMANHO } from './codigo'
import { AMBAR, PLACA_CODIGO } from './formas'
import { DESALINHO, Rolo } from './Rolo'

export type PropsCodigo = {
  valor: string
  aoMudar: (codigo: string) => void
  /** Chamado quando o oitavo sinal entra, e de novo com Enter. */
  aoCompletar?: (codigo: string) => void
  /** Código recusado: os roletes desalinham e cai a etiqueta com este texto. */
  erro?: string
  desligado?: boolean
}

/** Placa "Entrar com código": um campo de verdade por trás de um rolete por sinal. */
export function EntrarComCodigo({ valor, aoMudar, aoCompletar, erro, desligado }: PropsCodigo) {
  const id = useId()
  const raiz = useRef<HTMLFormElement>(null)
  const [recusado, setRecusado] = useState('')
  const [foco, setFoco] = useState(false)
  const completo = valor.length === TAMANHO
  const { anterior, vez } = useMudou(valor)
  const { vez: vezErro } = useMudou(erro)

  // Ao completar, os roletes travam um depois do outro.
  useMovimento(raiz, () => {
    if (vez === 0 || !completo || anterior.length === TAMANHO) return
    raiz.current!.querySelectorAll('.dv-convocacao-trava').forEach((el, i) =>
      animate(el, { y: [{ to: 4, duration: 70 }, { to: 0, duration: 120 }], delay: 200 + i * PASSO.medio, ease: CURVA.assentar }))
  }, [vez])

  useMovimento(raiz, () => {
    if (vezErro === 0 || !erro) return
    animate('.dv-convocacao-queda', { y: [-30, 0], rotate: [-6, 0], opacity: [0, 1], duration: 420, ease: CURVA.carta })
    animate('.dv-convocacao-trava', { x: [{ to: -4, duration: 60 }, { to: 4, duration: 60 }, { to: 0, duration: 80 }] })
  }, [vezErro])

  function digitar(texto: string) {
    const { codigo, recusados } = limparCodigo(texto)
    setRecusado(recusados.length ? `O código não usa ${recusados.join(' ')}.` : '')
    if (codigo === valor) return
    aoMudar(codigo)
    if (codigo.length === TAMANHO) aoCompletar?.(codigo)
  }
  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (completo) aoCompletar?.(valor)
    else setRecusado(`O código tem ${TAMANHO} sinais.`)
  }

  return <form ref={raiz} className={`dv-convocacao-codigo ${desligado ? 'dv-desligada' : ''}`} onSubmit={enviar} noValidate>
    <div className="dv-convocacao-chapa">
      <Moldura desenho={PLACA_CODIGO} />
      <span className="dv-convocacao-furos" aria-hidden><i /><i /><i /></span>
      <label htmlFor={id}>Entrar com código</label>
      <span className="dv-convocacao-fileira">
        {Array.from({ length: TAMANHO }, (_, i) =>
          <span key={i} style={{ translate: `0 ${erro ? DESALINHO[i] * .8 : 0}px` }}>
            <span className="dv-convocacao-trava"><Rolo letra={valor[i] ?? ''} ativo={foco && i === Math.min(valor.length, TAMANHO - 1)} /></span>
          </span>)}
        <input id={id} value={valor} disabled={desligado} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="go"
          aria-label={`Código do convite, ${TAMANHO} letras ou números`} aria-invalid={!!erro} aria-describedby={`${id}-aviso`}
          onChange={e => digitar(e.target.value)} onFocus={() => setFoco(true)} onBlur={() => setFoco(false)}
          // O cursor fica no fim: o que se vê são os roletes, preenchidos da esquerda para a direita.
          onSelect={e => { const c = e.currentTarget; if (c.selectionStart === c.selectionEnd) c.setSelectionRange(c.value.length, c.value.length) }} />
      </span>
    </div>
    <div className="dv-convocacao-rodape">
      <p id={`${id}-aviso`} role="status">
        {erro ? <span className="dv-convocacao-queda"><Moldura desenho={AMBAR} />{erro}</span>
          : recusado && <span className="dv-convocacao-dica">{recusado}</span>}
      </p>
    </div>
  </form>
}
