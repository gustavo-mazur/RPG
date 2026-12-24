// Metais fixos da folha 27: a presilha de cima e os braços que prendem a placa de Defesa.
import type { ReactNode } from 'react'

const Rebite = ({ x, y }: { x: number; y: number }) => <g>
  <circle cx={x} cy={y} r="6" fill="var(--dv-tinta)" />
  <circle cx={x} cy={y} r="3.4" fill="var(--dv-metal-sombra)" />
  <circle cx={x - .9} cy={y - 1} r="1.8" fill="var(--dv-metal-luz)" />
</g>

const Desenho = ({ caixa, classe, children }: { caixa: string; classe: string; children: ReactNode }) =>
  <svg viewBox={`0 0 ${caixa}`} className={classe} aria-hidden stroke="var(--dv-tinta)" strokeLinejoin="round">{children}</svg>

export const Presilha = () => <Desenho caixa="168 50" classe="dv-suporte-presilha">
  <path fill="var(--dv-metal)" strokeWidth="3.5" d="M22 2H146L153 9L166 38V42L159 48H9L2 42V38L15 9Z" />
  <path stroke="none" fill="var(--dv-metal-luz)" d="M23 4H145L150 9H18Z" />
  <path stroke="none" fill="var(--dv-metal-sombra)" d="M4 39H164V41.5L158 46H10L4 41.5Z" />
  <path fill="var(--dv-chassi)" strokeWidth="3" d="M46 11H122V24H46Z" />
  <path stroke="none" fill="var(--dv-metal-luz)" d="M46 25.5H122V27.5H46Z" />
  <Rebite x={24} y={32} /><Rebite x={144} y={32} />
</Desenho>

export const Bracos = () => <Desenho caixa="304 52" classe="dv-suporte-bracos">
  {[7, 30].map(y => <g key={y}>
    <path fill="var(--dv-metal)" strokeWidth="3" d={`M20 ${y}H284V${y + 15}H20Z`} />
    <path stroke="none" fill="var(--dv-metal-luz)" d={`M21.5 ${y + 1.5}H282.5V${y + 6}H21.5Z`} />
    <path stroke="none" fill="var(--dv-metal-sombra)" d={`M21.5 ${y + 10.5}H282.5V${y + 13.5}H21.5Z`} />
  </g>)}
  {[2, 274].map(x => <g key={x}>
    <path fill="var(--dv-metal)" strokeWidth="3.5" d={`M${x + 5} 2H${x + 23}L${x + 28} 7V45L${x + 23} 50H${x + 5}L${x} 45V7Z`} />
    <path stroke="none" fill="var(--dv-metal-luz)" d={`M${x + 6} 4H${x + 22}L${x + 26} 8H${x + 2}Z`} />
    <path stroke="none" fill="var(--dv-metal-sombra)" d={`M${x + 2} 42H${x + 26}V44L${x + 22} 48H${x + 6}L${x + 2} 44Z`} />
    <Rebite x={x + 14} y={15} /><Rebite x={x + 14} y={36} />
  </g>)}
</Desenho>
