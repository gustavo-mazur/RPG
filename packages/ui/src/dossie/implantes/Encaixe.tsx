// O encaixe atrás do módulo: tomadas, trilhos, cabos e o puxador de metal.
import { Moldura } from '../moldura/Moldura'
import { PUXADOR } from './formas'

export const Puxador = ({ baixo }: { baixo?: boolean }) =>
  <span className="dv-implantes-puxador" data-baixo={baixo || undefined} aria-hidden><Moldura desenho={PUXADOR} /></span>

/** Tomada de três furos com aro dourado. */
export const Tomada = () => <svg className="dv-implantes-tomada" viewBox="0 0 108 46" aria-hidden stroke="var(--dv-tinta)" strokeLinejoin="round">
  <path d="M11 2H97L106 11V35L97 44H11L2 35V11Z" fill="var(--dv-metal-sombra)" strokeWidth="4" />
  <path d="M11 4H97L104 11V30L96 38H12L4 30V11Z" fill="var(--dv-metal-luz)" stroke="none" />
  <path d="M14 9H94L99 14V32L94 37H14L9 32V14Z" fill="var(--dv-chassi-face)" strokeWidth="2.5" />
  {[27, 54, 81].map(x => <g key={x}><circle cx={x} cy="23" r="10.5" fill="var(--dv-alerta)" strokeWidth="3" />
    <circle cx={x} cy="23" r="5" fill="var(--dv-chassi-fundo)" strokeWidth="2" /></g>)}
</svg>

const Cabo = ({ d }: { d: string }) => <><path className="dv-implantes-capa" d={d} /><path className="dv-implantes-alma" d={d} /></>
const Plugue = ({ x, y }: { x: number; y: number }) => <path className="dv-implantes-pe" d={`M${x - 11} ${y}H${x + 11}V${y + 11}H${x - 11}Z`} />
const Pe = ({ x }: { x: number }) => <path className="dv-implantes-pe" d={`M${x - 20} 66L${x - 14} 60H${x + 14}L${x + 20} 66V77H${x - 20}Z`} />

/** Um cabo estica até o pente; o outro arrebenta, e sobra um toco em cada ponta. */
export const Cabos = () => <svg className="dv-implantes-cabos" viewBox="0 0 200 80" preserveAspectRatio="xMidYMax meet" aria-hidden>
  <g className="dv-implantes-cabo"><Cabo d="M40 66C40 34 80 52 78 10" /><Plugue x={78} y={4} /></g>
  <g className="dv-implantes-inteiro"><Cabo d="M160 66C160 34 120 52 122 10" /><Plugue x={122} y={4} /></g>
  <g className="dv-implantes-partido">
    <Cabo d="M160 66C160 52 156 46 148 40" />
    <path className="dv-implantes-pe" d="M141 39L148 32L156 40L149 47Z" />
    {[['M144 36L130 27', -1], ['M146 34L139 19', 0], ['M150 34L152 18', 1]].map(([d, n]) => <g key={n} className="dv-implantes-fio" data-lado={n}><Cabo d={d as string} /></g>)}
  </g>
  <g className="dv-implantes-toco"><Cabo d="M121 9C121 17 124 20 130 23" /><Plugue x={121} y={3} /><path className="dv-implantes-fiapo" d="M130 23L138 24M130 23L135 30" /></g>
  <Pe x={40} /><Pe x={160} />
</svg>
