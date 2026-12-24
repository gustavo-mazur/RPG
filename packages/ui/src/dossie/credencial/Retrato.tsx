'use client'

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Botao, BotaoMetal } from '../botoes/Botao'
import { BotaoFoto, JanelaEscada } from './pecas'
import { JanelaFoto, type FotoCracha } from '../identidade/JanelaFoto'
import type { Enquadramento } from '../identidade'
import { Moldura } from '../moldura/Moldura'
import { Ecee, Parafusos } from './Capa'
import { ampliar, completo, mover } from './enquadrar'
import { METADE_RETRATO } from './formas'
import { Cantoneira, Garras } from './metais'

export type PropsRetrato = {
  foto?: FotoCracha | null
  aoEscolherFoto?: () => void
  aoRemoverFoto?: () => void
  aoEnquadrar?: (enquadramento: Enquadramento) => void
  editando?: boolean
  /** Já começa enquadrando. Só a galeria usa. */
  enquadrando?: boolean
  /** A capa está fechando por cima: nada responde. */
  inerte?: boolean
}
const SETAS: Record<string, [number, number]> = { ArrowLeft: [4, 0], ArrowRight: [-4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }
/** Foca ao aparecer, sem rolar a tela. */
const focar = (quadro: HTMLElement | null) => quadro?.focus({ preventScroll: true })

/** Metade da foto. No enquadramento, arraste ou use as setas; mais e menos ampliam. */
export function Retrato({ foto, aoEscolherFoto, aoRemoverFoto, aoEnquadrar, editando, enquadrando = false, inerte }: PropsRetrato) {
  const [rascunho, setRascunho] = useState(enquadrando && foto ? completo(foto.enquadramento) : null)
  const ultimo = useRef<{ x: number; y: number } | null>(null)
  const ativo = !!foto && !!rascunho
  const mostrada = ativo ? { ...foto, enquadramento: rascunho } : foto
  const salvar = () => { if (rascunho) aoEnquadrar?.(rascunho); setRascunho(null) }

  const arrastar = (e: PointerEvent<HTMLDivElement>) => {
    const antes = ultimo.current
    if (!antes) return
    const { clientWidth: l, clientHeight: a } = e.currentTarget
    const dx = (e.clientX - antes.x) / l * 100, dy = (e.clientY - antes.y) / a * 100
    ultimo.current = { x: e.clientX, y: e.clientY }
    setRascunho(r => r && mover(r, dx / r.zoom, dy / r.zoom))
  }
  const teclar = (e: KeyboardEvent) => {
    const seta = SETAS[e.key]
    if (seta) setRascunho(r => r && mover(r, ...seta))
    else if (e.key === '+' || e.key === '=') setRascunho(r => r && ampliar(r, 1))
    else if (e.key === '-') setRascunho(r => r && ampliar(r, -1))
    else if (e.key === 'Escape') setRascunho(null)
    else if (e.key === 'Enter') salvar()
    else return
    e.preventDefault()
  }

  return <div className="dv-credencial-metade dv-credencial-retrato" inert={inerte}>
    <Moldura desenho={METADE_RETRATO} />
    <Parafusos />
    <Garras lado="esquerda" />
    <Ecee />
    <div className="dv-credencial-janela">
      <JanelaEscada>
        <JanelaFoto foto={mostrada} aoEscolher={ativo ? undefined : aoEscolherFoto} />
        {ativo && <div className="dv-credencial-quadro" tabIndex={0} ref={focar} role="group"
          aria-label="Enquadramento da foto. Arraste ou use as setas para mover, mais e menos para ampliar."
          onKeyDown={teclar} onPointerMove={arrastar}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); ultimo.current = { x: e.clientX, y: e.clientY } }}
          onPointerUp={() => { ultimo.current = null }} onPointerCancel={() => { ultimo.current = null }}>
          {[0, 1, 2, 3].map(i => <Cantoneira key={i} />)}
        </div>}
      </JanelaEscada>
    </div>
    {ativo && <div className="dv-credencial-zoom">
      <BotaoMetal sinal="menos" rotulo="Afastar a foto" onClick={() => setRascunho(r => r && ampliar(r, -2))} />
      <output aria-live="polite">{Math.round(rascunho.zoom * 100)}%</output>
      <BotaoMetal sinal="mais" rotulo="Aproximar a foto" onClick={() => setRascunho(r => r && ampliar(r, 2))} />
    </div>}
    {aoEscolherFoto && <div className="dv-credencial-acoes">
      {ativo ? <>
        <BotaoFoto onClick={() => setRascunho(null)}>Cancelar</BotaoFoto>
        <BotaoFoto onClick={salvar}>Salvar</BotaoFoto>
      </> : <>
        <BotaoFoto onClick={aoEscolherFoto}>{foto ? 'Trocar imagem' : 'Escolher imagem'}</BotaoFoto>
        {aoEnquadrar && <BotaoFoto disabled={!foto} onClick={() => setRascunho(completo(foto?.enquadramento))}>Enquadrar</BotaoFoto>}
        {editando && foto && aoRemoverFoto && <Botao tipo="pequeno" onClick={aoRemoverFoto}>Remover imagem</Botao>}
      </>}
    </div>}
  </div>
}
