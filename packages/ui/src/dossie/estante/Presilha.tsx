// Presilha de metal que fecha sobre a pasta aprendida: duas chapas parafusadas e a barra do meio.
import { ParafusoForte } from '../pecas/ParafusoForte'

/** Cada chapa: contorno, face, luz no alto e chanfro escuro embaixo. */
const CHAPAS = [
  ['M11 2H51L60 11V21H2V11Z', 'M11 4H51L53 6H11L4 13V11Z', 'M4 18H58V20H4Z'],
  ['M2 21H60V39H2Z', 'M4 23H58V25H4Z', 'M4 35H58V37.5H4Z'],
  ['M2 39H60V52L51 61H11L2 52Z', 'M4 41H58V43H4Z', 'M4 51H58L51 58.5H11Z'],
]

export function Presilha() {
  return <span className="dv-estante-presilha" aria-hidden>
    <svg viewBox="0 0 62 63" width="62" height="63">
      {CHAPAS.map(([corpo, luz, sombra], i) => <g key={i}>
        <path d={corpo} fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="3" strokeLinejoin="round" />
        <path d={luz} fill="var(--dv-metal-luz)" />
        <path d={sombra} fill="var(--dv-metal-sombra)" />
      </g>)}
      <g transform="translate(40 5)"><ParafusoForte tipo="fenda" giro={-45} tamanho={14} /></g>
      <g transform="translate(40 43)"><ParafusoForte tipo="fenda" giro={-45} tamanho={14} /></g>
    </svg>
  </span>
}
