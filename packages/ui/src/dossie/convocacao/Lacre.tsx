import { useId } from 'react'
import { ParafusoForte } from '../pecas/ParafusoForte'
import type { Medidas } from './formas'

/** Meio disco (ou o disco todo) do lacre, desenhado com raio 92. O corte leva o próprio contorno. */
function Disco({ lado }: { lado?: 'e' | 'd' }) {
  const id = `convocacao-meio${useId()}`
  return <svg viewBox="-96 -96 192 192" aria-hidden overflow="visible">
    {lado && <clipPath id={id}><path d={lado === 'e' ? 'M-96-96H0V96H-96Z' : 'M0-96H96V96H0Z'} /></clipPath>}
    <g clipPath={lado && `url(#${id})`}>
      <circle r="92" fill="var(--dv-tinta)" />
      <circle r="84" fill="var(--dv-metal-sombra)" />
      <circle r="84" cy="-4" fill="var(--dv-metal-luz)" />
      <circle r="76" cy="-1" fill="var(--dv-metal)" />
      <circle r="68" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="5" />
      {(lado ? [lado === 'e' ? ['EC', -33] : ['EE', 33]] : [['ECEE', 0]]).map(([texto, x]) =>
        <text key={texto} x={x} y="21" textAnchor="middle" className="dv-convocacao-marca">{texto}</text>)}
    </g>
    {lado && <path d="M0-89V89" stroke="var(--dv-tinta)" strokeWidth="9" transform={`translate(${lado === 'e' ? -3 : 3})`} />}
  </svg>
}

export function Lacre({ m }: { m: Medidas }) {
  const { x, y, r } = m.lacre, d = r * 2 * 96 / 92
  return <span className="dv-convocacao-lacre" aria-hidden
    style={{ left: `calc(${x - d / 2} * var(--u))`, top: `calc(${y - d / 2} * var(--u))`, width: `calc(${d} * var(--u))`, height: `calc(${d} * var(--u))` }}>
    <span data-parte="inteiro"><Disco /><Parafusos lado="meio" /></span>
    <span data-parte="e"><Disco lado="e" /><Parafusos lado="e" /></span>
    <span data-parte="d"><Disco lado="d" /><Parafusos lado="d" /></span>
  </span>
}

/** Os dois parafusos da folha, no eixo. Quando o lacre parte, cada metade leva os seus, já afastados do corte. */
function Parafusos({ lado }: { lado: 'meio' | 'e' | 'd' }) {
  const left = { meio: '50%', e: '34%', d: '66%' }[lado]
  return <>{[[19, 35], [81, 55]].map(([top, giro]) =>
    <span key={top} className="dv-convocacao-parafuso" style={{ left, top: `${lado === 'meio' ? top : top === 19 ? 23 : 77}%` }}>
      <ParafusoForte giro={giro} />
    </span>)}</>
}
