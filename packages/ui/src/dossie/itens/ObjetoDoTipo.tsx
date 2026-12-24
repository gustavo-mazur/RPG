import type { CSSProperties, ReactNode } from 'react'
import { DESENHOS, type TipoDeItem } from './desenhos'

/**
 * O objeto de um tipo de item, na folha 26. Precisa de itens.css.
 * `recorte` mostra só o buraco na espuma (item em uso); `buraco` desenha o buraco atrás do objeto.
 * `children` é desenhado por cima, na mesma caixa de 240 × 130 (a cinta).
 */
export function ObjetoDoTipo({ tipo, recorte = false, buraco = false, className = '', children }:
  { tipo: TipoDeItem; recorte?: boolean; buraco?: boolean; className?: string; children?: ReactNode }) {
  const { silhueta, pecas, giro, escala = 1 } = DESENHOS[tipo]
  const k = { '--k': 1 / escala } as CSSProperties
  const caminhos = silhueta.map(d => <path key={d} d={d} />)
  return <svg viewBox="0 0 240 130" className={`dv-itens-objeto ${className}`} data-tipo={tipo} aria-hidden>
    {(recorte || buraco) && <g className="dv-itens-buraco" transform={giro} style={k}>
      <g className="dv-itens-labio">{caminhos}</g>
      <g className="dv-itens-borda">{caminhos}</g>
      <g className="dv-itens-fundo">{caminhos}</g>
    </g>}
    {!recorte && <g className="dv-itens-solto"><g className="dv-itens-levanta"><g transform={giro} style={k}>
      <g className="dv-itens-fora">{caminhos}</g>
      {pecas.map(([d, cor, traco = 2], i) => {
        // Caminho sem "Z" é risco: o material vai no traço.
        const risco = !d.endsWith('Z')
        return <path key={i} d={d} fillRule="evenodd" style={{
          fill: risco ? 'none' : `var(--o-${cor})`, stroke: risco ? `var(--o-${cor})` : traco ? undefined : 'none',
          strokeWidth: `calc(${traco}px * var(--k))`,
        }} />
      })}
    </g></g></g>}
    {children}
  </svg>
}
