'use client'

import { animate } from 'animejs/animation'
import { useRef, type CSSProperties } from 'react'
import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { CaixaMedidor, Escala, useNivel, type PropsMedidor } from './CaixaMedidor'
import { parte } from './escala'
import { QUADRO } from './formas'

/** Acima disso, em 318 px, o corpo do fusível fica menor que as pontas. */
export const MAXIMO_FUSIVEIS = 14

/** Pontos de esforço, folha 05. Um fusível por ponto; com muitos, um fusível comprido com escala. */
export function MedidorPE(p: PropsMedidor) {
  const Barra = p.maximo > MAXIMO_FUSIVEIS ? Comprido : Fusiveis
  return <CaixaMedidor {...p} tipo="pe" nome="PE" icone={<Icone nome="pe" tamanho={32} />}>
    <Barra valor={p.valor} maximo={p.maximo} />
  </CaixaMedidor>
}

type Barra = { valor: number; maximo: number }

function Fusiveis({ valor, maximo }: Barra) {
  const raiz = useRef<HTMLDivElement>(null)
  const { anterior, vez } = useMudou(valor)
  useMovimento(raiz, () => {
    if (!vez) return
    const mudaram = [...raiz.current!.querySelectorAll('.dv-clarao')].slice(Math.max(0, Math.min(anterior, valor)), Math.max(0, anterior, valor))
    // Gastar estoura o fusível em um clarão; recuperar só acende de leve.
    if (mudaram.length) animate(mudaram, { opacity: [valor < anterior ? 1 : .55, 0], duration: TEMPO.curto, ease: 'linear' })
  }, [vez])
  return <div ref={raiz} className="dv-fusiveis" data-muitos={maximo > 9 || undefined}>
    <Moldura desenho={QUADRO} />
    {Array.from({ length: maximo }, (_, i) => <span key={i} className="dv-soquete">
      <span className="dv-fusivel" data-queimado={i >= valor || undefined}><i className="dv-vidro" /><i className="dv-clarao" /></span>
    </span>)}
    {maximo <= 0 && <span className="dv-soquete" />}
  </div>
}

function Comprido({ valor, maximo }: Barra) {
  const raiz = useRef<HTMLDivElement>(null)
  useNivel(raiz, '.dv-nivel', valor, maximo)
  return <div ref={raiz} className="dv-fusiveis" data-comprido>
    <Moldura desenho={QUADRO} />
    <span className="dv-soquete"><span className="dv-fusivel" data-queimado>
      <span className="dv-vidro" style={{ '--parte': parte(valor, maximo) } as CSSProperties}><i className="dv-nivel" /><Escala maximo={maximo} cabem={20} /></span>
    </span></span>
  </div>
}
