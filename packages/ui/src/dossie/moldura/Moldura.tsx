import { memo, type CSSProperties } from 'react'
import { cheio, recuar, traco, type Contorno } from './contorno'

/** Uma chapa de cor. A lista vai do fundo para a frente. */
export type Camada = {
  /** Qualquer fundo CSS, sempre com tokens. Degradê, só em degraus. */
  cor: string
  /** px para dentro do contorno; negativo sai da peça. */
  recuo?: number
  /** Com valor, desenha só um traço dessa espessura em px. */
  espessura?: number
  /** Encolhe a chapa antes de recortar: cima, direita, baixo, esquerda. É o que cria a lateral e o chanfro. */
  margem?: readonly [number, number, number, number]
  /** Troca o contorno só nesta chapa. */
  contorno?: Contorno
}

/** Declare o desenho fora do componente: os recortes são calculados uma vez só. */
export type Desenho = readonly CSSProperties[]
export function desenhar(contorno: Contorno, camadas: readonly Camada[]): Desenho {
  return camadas.map(({ cor, recuo = 0, espessura, margem, contorno: outro = contorno }) => {
    const c = recuo ? recuar(outro, recuo) : outro
    return {
      background: cor,
      inset: margem?.map(v => `${v}px`).join(' ') ?? 0,
      clipPath: espessura ? traco(c, espessura) : cheio(c),
      // Fora da caixa não há fundo para recortar; o contorno do CSS preenche a sobra.
      ...(recuo < 0 && { outline: `${-recuo}px solid ${cor}` }),
    }
  })
}

/**
 * Moldura em chapas recortadas por `clip-path` com `calc()`.
 * Técnica: o SVG medido precisa de JavaScript e aparece depois do texto, e o `border-image` não aceita os
 * tokens nem degraus no meio do lado; o `clip-path` estica sozinho, já vem do servidor e mantém canto e traço.
 */
export const Moldura = memo(function Moldura({ desenho, className = '' }: { desenho: Desenho; className?: string }) {
  return <span className={`dv-moldura ${className}`} aria-hidden>
    {desenho.map((estilo, i) => <i key={i} style={estilo} />)}
  </span>
})
