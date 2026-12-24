'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CONSULTA_REDUZIR } from '../movimento/tempos'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BotaoPlaca } from './BotaoPlaca'
import { Presilha } from './Ferragens'
import { CAIXA, DOBRADICA, ENCAIXE, TAMPA, TAMPA_FOCO, VERSO } from './formas'
import { juntar } from './logica'

/** Quanto dura fechar: a tampa desce, a caixa recolhe e o fecho bate. Igual a excluir.css. */
const FECHAR = 460, APERTAR = 150

/** Excluir em dois gestos: levantar a tampa de segurança e apertar o botão que estava embaixo. */
export function BotaoExcluir({ nome, aoExcluir, disabled = false, motivo, className = '', 'data-estado': estado }: {
  /** O que será excluído. */
  nome: string
  aoExcluir: () => void
  disabled?: boolean
  motivo?: string
  className?: string
  /** Só para a galeria: `aberta`, `cima` ou `foco`. */
  'data-estado'?: string
}) {
  const id = useId()
  const [levantada, setLevantada] = useState(false)
  const aberta = !disabled && (levantada || estado === 'aberta')
  const [montada, setMontada] = useState(aberta)
  const [noLugar, setNoLugar] = useState(false)
  const [apertado, setApertado] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const devolver = useRef(false)
  if (aberta && !montada) { setMontada(true); setApertado(false) }
  const baixar = (comFoco: boolean) => { devolver.current = comFoco; setLevantada(false) }

  // A caixa sobe por cima do que está acima, sem mudar o tamanho da peça; sem lugar em cima, ela desce.
  useLayoutEffect(() => {
    const el = raiz.current!
    if (!montada || !aberta) { setNoLugar(false); return }
    const cofre = el.querySelector<HTMLElement>('.dv-campos-cofre')!, carro = el.querySelector<HTMLElement>('.dv-campos-carro')!
    if (!el.hasAttribute('data-baixo')) el.toggleAttribute('data-baixo', el.getBoundingClientRect().top < cofre.offsetHeight + 40)
    el.style.setProperty('--subida', `${Math.max(0, carro.offsetTop - cofre.offsetTop)}px`)
    void el.offsetHeight // o ponto de partida precisa existir antes da transição
    setNoLugar(true)
  }, [montada, aberta, nome])

  useEffect(() => {
    if (aberta || !montada) return
    const espera = matchMedia(CONSULTA_REDUZIR).matches ? 0 : FECHAR + (apertado ? APERTAR : 0)
    const t = setTimeout(() => { setMontada(false); raiz.current?.removeAttribute('data-baixo') }, espera)
    return () => clearTimeout(t)
  }, [aberta, montada, apertado])

  // O foco vai para Cancelar, o gesto seguro; ao fechar por Esc ou Cancelar, volta para a tampa.
  useLayoutEffect(() => {
    if (levantada) raiz.current?.querySelector<HTMLElement>('.dv-campos-cancelar')?.focus({ preventScroll: true })
    else if (devolver.current) { devolver.current = false; raiz.current?.querySelector<HTMLElement>('.dv-campos-tampa')?.focus({ preventScroll: true }) }
  }, [levantada])

  // Tocar fora também baixa a tampa: no celular o toque nem sempre tira o foco.
  useEffect(() => {
    if (!levantada) return
    const fora = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setLevantada(false) }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [levantada])

  return <div ref={raiz} className={`dv-campos-excluir ${disabled ? 'dv-desligada' : ''} ${className}`} data-estado={estado}
    data-aberta={(aberta && noLugar) || undefined} data-excluindo={apertado || undefined}
    onKeyDown={e => { if (aberta && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); baixar(true) } }}
    // Tocar no fundo da caixa não pode tirar o foco de Cancelar, senão a tampa baixa sozinha.
    onMouseDown={e => { if (aberta && !(e.target as Element).closest('button')) e.preventDefault() }}
    onBlur={e => { if (levantada && !e.currentTarget.contains(e.relatedTarget)) baixar(false) }}>
    {montada && <div className="dv-campos-cofre" role="group" aria-labelledby={`${id}p`} inert={!aberta}>
      <Moldura desenho={CAIXA} />
      <p id={`${id}p`}><Moldura desenho={ENCAIXE} /><ParafusoForte tipo="liso" tamanho={12} /><span>Excluir {nome}?</span><ParafusoForte tipo="liso" tamanho={12} /></p>
      {/* `detail > 1` é o segundo clique de um clique duplo: não conta como segundo gesto. */}
      <BotaoPlaca tom="vermelho" className="dv-campos-vermelho" data-apertado={apertado || undefined}
        onClick={e => { if (e.detail > 1) return; setApertado(true); baixar(false); aoExcluir() }}>Excluir</BotaoPlaca>
      <BotaoPlaca className="dv-campos-cancelar" onClick={() => baixar(true)}>Cancelar</BotaoPlaca>
    </div>}
    <div className="dv-campos-carro">
      <div className="dv-campos-folhagem">
        <button type="button" className="dv-nativo dv-campos-tampa" disabled={disabled} inert={aberta} aria-expanded={aberta}
          aria-describedby={juntar(disabled && motivo && `${id}m`)} onClick={() => setLevantada(true)}>
          <Moldura desenho={TAMPA_FOCO} className="dv-foco" />
          <Moldura desenho={TAMPA} />
          <ParafusoForte tipo="cruz" tamanho={15} giro={20} />
          <span>Excluir {nome}</span>
          <ParafusoForte tipo="cruz" tamanho={15} giro={-15} />
          <Presilha />
        </button>
        <span className="dv-campos-verso" aria-hidden><Moldura desenho={VERSO} /></span>
      </div>
      {['e', 'd'].map(l => <span key={l} className="dv-campos-dobradica" data-lado={l} aria-hidden><Moldura desenho={DOBRADICA} /></span>)}
    </div>
    {disabled && motivo && <p className="dv-campos-notas"><span id={`${id}m`}>{motivo}</span></p>}
  </div>
}
