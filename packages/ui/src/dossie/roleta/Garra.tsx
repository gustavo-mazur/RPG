import type { CSSProperties } from 'react'

/** Centro (no eixo de cima) e raio de uma ficha parada no ponteiro. */
export type Ficha = { y: number; r: number }

const TINTA = { stroke: 'var(--dv-tinta)', strokeWidth: 7, strokeLinejoin: 'round' } as const

/** Uma mandíbula, a da esquerda: sai do pino, contorna o ombro da ficha e morde a lateral. */
function Mandibula({ y, r }: Ficha) {
  const x = (d: number) => 500 - d
  return <>
    <path d={`M470 22H446Q${x(r + 30)} ${y - r - 8} ${x(r + 27)} ${y - 4}L${x(r + 20)} ${y + 24}L${x(r - 14)} ${y + 8}L${x(r + 3)} ${y - 8}Q${x(r + 1)} ${y - r * .72} ${x(r * .48)} ${y - r - 3}L472 62Z`} fill="var(--dv-metal)" {...TINTA} />
    <path d={`M448 31Q${x(r + 21)} ${y - r} ${x(r + 19)} ${y - 6}`} fill="none" stroke="var(--dv-metal-luz)" strokeWidth="8" strokeLinecap="round" />
    <path d={`M${x(r + 20)} ${y + 19}L${x(r - 6)} ${y + 8}L${x(r + 7)} ${y - 6}Z`} fill="var(--dv-metal-sombra)" />
  </>
}

/** Ponteiro do alto com as duas mandíbulas. `presa` falso deixa a garra aberta. */
export function Garra({ ficha, presa }: { ficha: Ficha; presa: boolean }) {
  const ponta = Math.max(ficha.y - ficha.r + 20, 98)
  return <svg className="dv-roleta-desenho dv-roleta-garra" data-aberta={!presa || undefined} viewBox="0 0 1000 1000" aria-hidden>
    <g className="dv-roleta-mandibula" data-lado="e"><Mandibula {...ficha} /></g>
    <g className="dv-roleta-mandibula" data-lado="d"><g transform="translate(1000 0) scale(-1 1)"><Mandibula {...ficha} /></g></g>
    <path d={`M444 2H556L566 12V56L548 66L500 ${ponta + 8}L452 66L434 56V12Z`} fill="var(--dv-tinta)" transform="translate(0 7)" />
    <path d={`M444 2H556L566 12V56L548 66L500 ${ponta}L452 66L434 56V12Z`} fill="var(--dv-metal)" {...TINTA} />
    <path d="M444 11H555" stroke="var(--dv-metal-luz)" strokeWidth="9" />
    <path d={`M457 68H500V${ponta - 10}Z`} fill="var(--dv-metal-luz)" />
    <path d={`M543 68H500V${ponta - 10}Z`} fill="var(--dv-metal-sombra)" />
    <path d="M436 57L452 66H548L564 57" fill="none" {...TINTA} strokeWidth="4" />
    {[456, 544].map((x, i) => <g key={x}>
      <circle cx={x} cy="34" r="14" fill="var(--dv-metal-sombra)" {...TINTA} />
      <path d={`M${x - 8} 30A9 9 0 0 1 ${x + 4} 26`} fill="none" stroke="var(--dv-metal-luz)" strokeWidth="5" />
      <path d={`M${x - 8} ${i ? 28 : 40}L${x + 8} ${i ? 40 : 28}`} stroke="var(--dv-tinta)" strokeWidth="5" />
    </g>)}
  </svg>
}

/** Ligação violeta: sai do sinal, passa pela forma escolhida e chega ao efeito, sempre em curva. */
export function Ligacao({ efeito, forma }: { efeito?: Ficha; forma?: Ficha }) {
  const trechos: string[] = []
  const meio = forma ?? { y: 350, r: 64 }
  if (forma) trechos.push(`M500 ${forma.y + forma.r - 8}C498 ${forma.y + forma.r + 34} 546 ${forma.y + forma.r + 20} 528 478`)
  if (efeito) {
    const a = efeito.y + efeito.r - 8, b = forma ? meio.y - meio.r + 8 : 478, l = b - a
    trechos.push(forma ? `M500 ${a}C462 ${a + l * .8} 540 ${a + l * .3} 500 ${b}` : `M500 ${a}C480 ${a + l * .5} 560 ${a + l * .6} 528 ${b}`)
  }
  // Até onde a ligação sobe, para o recorte crescer do sinal até lá.
  const topo = ((efeito ?? meio).y + (efeito ?? meio).r - 20) / 10
  return <svg className="dv-roleta-desenho dv-roleta-ligacao" style={{ '--topo': topo } as CSSProperties} viewBox="0 0 1000 1000" aria-hidden>
    {trechos.length > 0 && <g fill="none" strokeLinecap="round">
      {trechos.map(d => <path key={d} d={d} stroke="var(--dv-tinta)" strokeWidth="28" />)}
      {trechos.map(d => <path key={d} d={d} stroke="var(--dv-magia-claro)" strokeWidth="15" />)}
      <circle cx="528" cy="478" r="14" fill="var(--dv-magia-claro)" stroke="var(--dv-tinta)" strokeWidth="6" />
    </g>}
  </svg>
}
