'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useRef, type ReactNode, type RefObject } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Divisoria } from '../pecas/Papel'
import { marcas, parte } from './escala'
import { CAIXA } from './formas'
import { Rebite, TravaLateral } from './metais'
import { Tecla } from './Tecla'

export type PropsMedidor = {
  valor: number
  maximo: number
  /** Sem as duas ações, o medidor é só leitura e não mostra botões. */
  aoDiminuir?: () => void
  aoAumentar?: () => void
  /** Limites que a tela conhece. Falso desliga o botão. */
  podeDiminuir?: boolean
  podeAumentar?: boolean
}

/** Caixa comum aos três medidores: travas, rebites, ícone, leitura e botões. `children` é o que se enche. */
export function CaixaMedidor({ tipo, nome, icone, valor, maximo, detalhe, aoDiminuir, aoAumentar, podeDiminuir = true, podeAumentar = true, children, porCima }:
  PropsMedidor & { tipo: 'pv' | 'pe' | 'sobrecarga'; nome: string; icone: ReactNode; /** Só para leitor de tela, depois do valor. */ detalhe?: string; children: ReactNode; porCima?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { vez } = useMudou(valor)
  useMovimento(raiz, () => {
    if (vez) animate('.dv-medidor-valor > b', { scale: [1.16, 1], duration: TEMPO.curto, ease: CURVA.assentar })
  }, [vez])
  const comBotoes = !!(aoDiminuir || aoAumentar)
  return <div ref={raiz} role="group" aria-label={nome} className="dv-medidor" data-tipo={tipo} data-leitura={!comBotoes || undefined}
    data-longo={`${valor}${maximo}`.length > (tipo === 'sobrecarga' ? 2 : 5) || undefined}>
    <Moldura desenho={CAIXA} />
    <TravaLateral /><TravaLateral />
    {[0, 1, 2, 3].map(i => <Rebite key={i} />)}
    <div className="dv-medidor-alto">
      <span className="dv-medidor-icone">{icone}</span>
      <Divisoria />
      {/* O próprio texto é a região viva: lê-se uma vez, e a mudança é anunciada uma vez. */}
      <p role="status" aria-atomic="true" className="dv-medidor-leitura">
        <span className="dv-medidor-nome">{nome}</span>{' '}
        <span className="dv-medidor-valor"><b>{valor}</b></span>{' '}
        <span className="dv-medidor-maximo">de {maximo}</span>
        {detalhe && <span className="dv-oculto">, {detalhe}</span>}
      </p>
      {comBotoes && <span className="dv-medidor-botoes">
        <Tecla sinal="menos" rotulo={`Diminuir ${nome}`} disabled={!aoDiminuir || !podeDiminuir} onClick={aoDiminuir} />
        <Tecla sinal="mais" rotulo={`Aumentar ${nome}`} disabled={!aoAumentar || !podeAumentar} onClick={aoAumentar} />
      </span>}
    </div>
    <div className="dv-medidor-barra" aria-hidden>{children}</div>
    {porCima}
  </div>
}

/** Faz o nível correr do valor anterior ao novo. No CSS ele já está no lugar final. */
export function useNivel(raiz: RefObject<HTMLElement | null>, alvo: string, valor: number, maximo: number) {
  const { anterior, vez } = useMudou(valor)
  useMovimento(raiz, () => {
    const de = parte(anterior, maximo), ate = parte(valor, maximo)
    if (!vez || de === ate) return
    animate(alvo, { x: [`${(de - 1) * 100}%`, `${(ate - 1) * 100}%`], duration: TEMPO.curto, ease: CURVA.assentar, onComplete: cleanInlineStyles })
  }, [vez])
}

/** Marcas de escala. O traço tem a mesma espessura em qualquer largura. */
export function Escala({ maximo, cabem }: { maximo: number; cabem: number }) {
  return <svg className="dv-escala" viewBox={`0 0 ${Math.max(1, maximo)} 1`} preserveAspectRatio="none" aria-hidden>
    <path d={marcas(maximo, cabem).map(v => `M${v} 0V1`).join('')} vectorEffect="non-scaling-stroke" />
  </svg>
}
