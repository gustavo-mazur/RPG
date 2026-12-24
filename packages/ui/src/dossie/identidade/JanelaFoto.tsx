'use client'

import { useEffect, useRef, useState } from 'react'
import { cheio, recuar } from '../moldura/contorno'
import { Moldura } from '../moldura/Moldura'
import { FOCO_FOTO, JANELA, MOLDURA_FOTO } from './formas'

/** Ponto da imagem que fica no centro, em porcentagem, e a ampliação a partir dele. */
export type Enquadramento = { x?: number; y?: number; zoom?: number }
export type FotoCracha = { src: string; alt: string; enquadramento?: Enquadramento }

const RECORTE = { clipPath: cheio(recuar(JANELA, 7)) }

/** Janela com moldura em degrau. A foto aparece como veio: nada é desenhado por cima dela. */
export function JanelaFoto({ foto, aoEscolher }: { foto?: FotoCracha | null; aoEscolher?: () => void }) {
  const [falhou, setFalhou] = useState<string | null>(null)
  const imagem = useRef<HTMLImageElement>(null)
  const mostra = foto && foto.src !== falhou ? foto : null
  const src = mostra?.src
  // Uma imagem que falhou antes de o React chegar não dispara `error`; por isso confere uma vez ao montar.
  useEffect(() => {
    const img = imagem.current
    if (src && img?.complete && !img.naturalWidth) img.decode().catch(() => { if (img.isConnected) setFalhou(src) })
  }, [src])
  const { x = 50, y = 50, zoom = 1 } = mostra?.enquadramento ?? {}
  const centro = `${x}% ${y}%`
  const miolo = <>
    <Moldura desenho={FOCO_FOTO} className="dv-foco" />
    <Moldura desenho={MOLDURA_FOTO} />
    <span className="dv-foto-recorte" style={RECORTE}>
      {mostra
        ? <img key={mostra.src} ref={imagem} src={mostra.src} alt={mostra.alt} draggable={false} onError={() => setFalhou(mostra.src)}
          style={{ objectPosition: centro, transformOrigin: centro, transform: zoom === 1 ? undefined : `scale(${zoom})` }} />
        : <span className="dv-foto-vazia">{aoEscolher ? 'Escolher foto' : 'Sem foto'}</span>}
    </span>
  </>
  return aoEscolher
    ? <button type="button" className="dv-nativo dv-foto" onClick={aoEscolher} aria-label={mostra ? `${mostra.alt}. Trocar foto` : undefined} title={mostra ? 'Trocar foto' : undefined}>{miolo}</button>
    : <div className="dv-foto">{miolo}</div>
}
