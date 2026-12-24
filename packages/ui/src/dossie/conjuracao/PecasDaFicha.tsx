import type { ComponentProps } from 'react'
import { Moldura } from '../moldura/Moldura'
import { Parafuso } from '../pecas/Metal'
import { ACAO } from './formasFicha'

/** Presilha grande do alto da ficha: um cilindro entre dois mancais. */
export const PresilhaDaFicha = () => <svg viewBox="0 0 112 34" width="102" height="31" className="dv-ficha-presilha" aria-hidden>
  {[0, 90].map(x => <g key={x} transform={`translate(${x} 0)`}>
    <path d="M4 1H18L22 5V25L18 29H4L0 25V5Z" fill="var(--dv-tinta)" />
    <path d="M4.8 3H17.2L20 5.8V24.2L17.2 27H4.8L2 24.2V5.8Z" fill="var(--dv-metal)" />
    <path d="M4.8 3H17.2L20 5.8V8H2V5.8Z" fill="var(--dv-metal-luz)" /><path d="M2 21H20V24.2L17.2 27H4.8L2 24.2Z" fill="var(--dv-metal-sombra)" />
    <path d={x ? 'M8 8V21' : 'M14 8V21'} stroke="var(--dv-metal-sombra)" strokeWidth="1.5" />
  </g>)}
  <path d="M19 0H93L95 2V32L93 34H19L17 32V2Z" fill="var(--dv-tinta)" />
  <path d="M19 2H93V32H19Z" fill="var(--dv-metal)" />
  <path d="M19 2H93V5H19Z" fill="var(--dv-metal-luz)" /><path d="M19 8H93V10H19Z" fill="var(--dv-metal-luz)" />
  <path d="M19 26H93V32H19Z" fill="var(--dv-metal-sombra)" /><path d="M19 26H93" stroke="var(--dv-tinta)" />
</svg>

/** Trilho serrilhado e cursor. `etapa` escolhe o encaixe; travado, o cursor ganha um parafuso. */
export const TrilhoDaFicha = ({ etapa, travado }: { etapa: 0 | 1 | 2 | 3; travado: boolean }) =>
  <span className="dv-ficha-trilho" aria-hidden>
    <span className="dv-ficha-cursor" data-etapa={etapa}>
      <svg viewBox="0 0 34 27" width="34" height="27">
        <path d="M4 0H30L34 4V23L30 27H4L0 23V4Z" fill="var(--dv-tinta)" />
        <path d="M4.8 2H29.2L32 4.8V21.2L29.2 24H4.8L2 21.2V4.8Z" fill="var(--dv-metal)" />
        <path d="M4.8 2H29.2L32 4.8V6H2V4.8Z" fill="var(--dv-metal-luz)" /><path d="M2 18.5H32V21.2L29.2 24H4.8L2 21.2Z" fill="var(--dv-metal-sombra)" />
        {!travado && <path d="M10 10H24M10 14H24" stroke="var(--dv-tinta)" strokeWidth="1.5" />}
      </svg>
      {travado && <Parafuso tipo="cruz" tamanho={14} />}
    </span>
  </span>

/** Ação larga da ficha. */
export const AcaoDaFicha = ({ children, disabled, ...nativo }: ComponentProps<'button'>) =>
  <button type="button" {...nativo} disabled={disabled} className="dv-nativo dv-ficha-acao">
    <Moldura desenho={ACAO.foco} className="dv-foco" />
    <Moldura desenho={ACAO.lateral} />
    <span className="dv-ficha-acao-tampa"><Moldura desenho={ACAO.tampa} /><span>{children}</span></span>
  </button>
