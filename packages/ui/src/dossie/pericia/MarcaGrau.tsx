import type { Grau } from './texto'

const PASSO = 5.75, ALTURA = 6

/** Uma barra de quatro: os pontos ganhos são blocos cheios, e o que falta é um trecho vazado. */
function barra(y: number, cheios: number) {
  const x = cheios * PASSO
  return <>
    {cheios > 0 && <path fill="currentColor" d={Array.from({ length: cheios }, (_, i) => `M${i * PASSO} ${y}h${PASSO - .9}v${ALTURA}h${.9 - PASSO}Z`).join('')} />}
    {cheios < 4 && <path fill="none" stroke="currentColor" strokeWidth="1.3" d={`M${x + .65} ${y + .65}H21.45V${y + ALTURA - .65}H${x + .65}Z`} />}
  </>
}

/** Grau de 0 a 8 em duas barras de quatro, como na folha 12. Enche a de baixo primeiro. */
export const MarcaGrau = ({ grau }: { grau: Grau }) =>
  <svg viewBox="0 0 22.1 15" width="22" height="15" className="dv-grau" aria-hidden>
    {barra(0, Math.max(0, grau - 4))}{barra(9, Math.min(4, grau))}
  </svg>
