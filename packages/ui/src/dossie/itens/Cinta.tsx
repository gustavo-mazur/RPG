import type { CSSProperties } from 'react'
import { DESENHOS, type TipoDeItem } from './desenhos'

/**
 * Cinta com fivela, em duas metades. Cada uma é desenhada em pé a partir da fivela;
 * o CSS a leva ao lugar: fechada sobre o objeto, ou deitada num canto da espuma.
 */
export function Cinta({ tipo }: { tipo: TipoDeItem }) {
  const { x, y, angulo, acima, abaixo } = DESENHOS[tipo].cinta
  // A ponta dos furos descansa à direita. A cinta deitada só se afasta; dar meia-volta atravessaria o aro.
  const deitada = angulo < 0
  const vars = { '--fx': `${deitada ? 234 - abaixo : 234}px`, '--fa': deitada ? '-90deg' : '90deg', '--cx': `${x}px`, '--cy': `${y}px`, '--ca': `${angulo}deg`, '--acima': `${acima}px` } as CSSProperties
  const fim = abaixo
  return <g className="dv-itens-cinta" style={vars}>
    <g className="dv-itens-meia" data-lado="furos">
      <path className="dv-itens-tira" d={`M-10.5 0H10.5V${fim - 8}L4 ${fim}H-4L-10.5 ${fim - 8}Z`} />
      <path className="dv-itens-tira-luz" d={`M-8.5 2H-5V${fim - 8}L-3.5 ${fim - 3}L-8.5 ${fim - 9}Z`} />
      <path className="dv-itens-tira-sombra" d={`M6 2H8.8V${fim - 9}L6 ${fim - 5}Z`} />
      {[fim - 29, fim - 20, fim - 11].map(f => <circle key={f} className="dv-itens-furo" cx="0" cy={f} r="2.5" />)}
    </g>
    <g className="dv-itens-meia" data-lado="fivela">
      <path className="dv-itens-tira" d={`M-10.5 ${-acima + 3}L-7.5 ${-acima}H7.5L10.5 ${-acima + 3}V12H-10.5Z`} />
      <path className="dv-itens-tira-luz" d={`M-8.5 ${-acima + 3}H-5V10H-8.5Z`} />
      <path className="dv-itens-tira-sombra" d={`M6 ${-acima + 3}H8.8V10H6Z`} />
      <path className="dv-itens-fivela" fillRule="evenodd" d="M-10 -15H10Q14 -15 14 -11V11Q14 15 10 15H-10Q-14 15 -14 11V-11Q-14 -15 -10 -15ZM-7 -8V8H7V-8Z" />
      <path className="dv-itens-fivela-luz" d="M-12 -11Q-12 -13 -10 -13H10L8 -10H-9V8L-12 10Z" />
      <path className="dv-itens-fivela-sombra" d="M12 -10V11Q12 13 10 13H-10L-8 10H9V-9Z" />
      <path className="dv-itens-pino" d="M-2.2 -10Q0 -12 2.2 -10V3Q0 6 -2.2 3Z" />
    </g>
  </g>
}
