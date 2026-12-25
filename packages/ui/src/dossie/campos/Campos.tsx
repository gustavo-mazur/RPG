'use client'

import { useEffect, useId, useImperativeHandle, useRef, useState, type ComponentProps } from 'react'
import { Moldura } from '../moldura/Moldura'
import { PASSOS, PASSOS_P, TECLA, TECLA_P } from './formas'
import { juntar } from './logica'
import { Placa, type PropsDaPlaca } from './Placa'

/** Guarda o `ref` de quem usa e conta o que está escrito, controlado ou não. */
function useContagem<T extends HTMLInputElement | HTMLTextAreaElement>(ref: React.Ref<T> | undefined, limite: number | undefined) {
  const no = useRef<T>(null)
  const [tamanho, setTamanho] = useState(0)
  useImperativeHandle(ref, () => no.current!, [])
  const contar = () => setTamanho(no.current?.value.length ?? 0)
  // Depois de cada render, para pegar `value`, `reset()` do formulário e afins.
  useEffect(contar)
  return { no, contar, contador: limite === undefined ? undefined : `${tamanho}/${limite}` }
}

function descrever(id: string, p: { erro?: string; motivo?: string; disabled?: boolean; contador?: string; extra?: string }) {
  return juntar(p.extra, p.erro && `${id}-erro`, p.disabled && p.motivo && `${id}-motivo`, p.contador && `${id}-contador`)
}

/** Uma linha. Com `type="number"`, ganha as teclas de subir e descer. */
export function CampoDeTexto({ rotulo, erro, motivo, compacto, className, 'data-estado': estado, ref, id: dado, ...nativo }:
  PropsDaPlaca & Omit<ComponentProps<'input'>, 'children'>) {
  const proprio = useId(), id = dado ?? proprio
  const { no, contar, contador } = useContagem<HTMLInputElement>(ref, nativo.maxLength)
  const numero = nativo.type === 'number'
  /** `stepUp` não avisa ninguém: o evento `input` leva a mudança ao `onChange`. */
  const passo = (sinal: 1 | -1) => {
    const el = no.current!
    if (sinal > 0) el.stepUp(); else el.stepDown()
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const teclas = numero && <span className="dv-campos-passos">
    <Moldura desenho={compacto ? PASSOS_P : PASSOS} />
    {([1, -1] as const).map(s => <button key={s} type="button" className="dv-nativo dv-campos-tecla" disabled={nativo.disabled || nativo.readOnly}
      aria-label={s > 0 ? 'Aumentar' : 'Diminuir'} aria-controls={id} onClick={() => passo(s)}>
      <Moldura desenho={compacto ? TECLA_P : TECLA} /><span data-sinal={s} aria-hidden />
    </button>)}
  </span>
  return <Placa id={id} rotulo={rotulo} erro={erro} motivo={motivo} disabled={nativo.disabled} contador={contador} compacto={compacto}
    travas={!numero} presilha={!numero} ao_lado={teclas} data-estado={estado} className={`${numero ? 'dv-campos-numero' : ''} ${className ?? ''}`}>
    <input autoComplete="off" {...nativo} ref={no} id={id} className="dv-nativo dv-campos-entrada"
      aria-invalid={erro ? true : undefined} onInput={e => { contar(); nativo.onInput?.(e) }}
      aria-describedby={descrever(id, { erro, motivo, disabled: nativo.disabled, contador, extra: nativo['aria-describedby'] })} />
  </Placa>
}

/** Várias linhas, em papel pautado. Com `preenche`, ocupa a altura de quem o contém e o texto rola por dentro. */
export function CampoLongo({ rotulo, erro, motivo, compacto, preenche, className, 'data-estado': estado, ref, id: dado, ...nativo }:
  PropsDaPlaca & Omit<ComponentProps<'textarea'>, 'children'> & { preenche?: boolean }) {
  const proprio = useId(), id = dado ?? proprio
  const { no, contar, contador } = useContagem<HTMLTextAreaElement>(ref, nativo.maxLength)
  return <Placa id={id} rotulo={rotulo} erro={erro} motivo={motivo} disabled={nativo.disabled} contador={contador} compacto={compacto}
    travas={false} presilha={false} data-estado={estado} className={`dv-campos-longo ${preenche ? 'dv-campos-preenche' : ''} ${className ?? ''}`}>
    <textarea rows={3} {...nativo} ref={no} id={id} className="dv-nativo dv-campos-entrada dv-campos-rola"
      aria-invalid={erro ? true : undefined} onInput={e => { contar(); nativo.onInput?.(e) }}
      aria-describedby={descrever(id, { erro, motivo, disabled: nativo.disabled, contador, extra: nativo['aria-describedby'] })} />
  </Placa>
}
