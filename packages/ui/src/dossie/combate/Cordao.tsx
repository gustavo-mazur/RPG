// Suporte, corda e ilhós da folha 10, em tamanho fixo.

/** Placa escura parafusada, com a boca de onde sai o cordão. */
export const Suporte = () => <svg viewBox="0 0 18 38" width="18" height="38" className="dv-condicao-suporte" aria-hidden>
  <path d="M4 0H14L18 4V34L14 38H4L0 34V4Z" fill="var(--dv-tinta)" />
  <path d="M4.7 1.6H13.3L16.4 4.7V33.3L13.3 36.4H4.7L1.6 33.3V4.7Z" fill="var(--dv-chassi-face)" />
  <path d="M1.6 5.4V4.7L4.7 1.6H13.3L16.4 4.7V5.4L13 3H5Z" fill="var(--dv-chassi-aresta)" />
  {[7.4, 30.6].map(y => <g key={y}><circle cx="9" cy={y} r="3.4" fill="var(--dv-tinta)" /><circle cx="9" cy={y} r="2.6" fill="var(--dv-metal-luz)" /><path d={`M7.8 ${y + 1.4}L10.2 ${y - 1.4}`} stroke="var(--dv-tinta)" strokeWidth="1.2" /></g>)}
  <circle cx="9" cy="19" r="6.6" fill="var(--dv-tinta)" /><circle cx="9" cy="19" r="5.3" fill="var(--dv-chassi-aresta)" />
  <path d="M4.3 21.4A5.3 5.3 0 0 0 13.7 21.4A6.4 6.4 0 0 1 4.3 21.4Z" fill="var(--dv-chassi)" /><circle cx="9" cy="19" r="3.2" fill="var(--dv-tinta)" />
</svg>

export const Ilhos = () => <svg viewBox="0 0 16 16" width="16" height="16" className="dv-ilhos" aria-hidden>
  <circle cx="8" cy="8" r="8" fill="var(--dv-tinta)" /><circle cx="8" cy="8" r="6.5" fill="var(--dv-metal)" />
  <path d="M1.6 7A6.5 6.5 0 0 1 14.4 7A8 8 0 0 0 1.6 7Z" fill="var(--dv-metal-luz)" /><circle cx="8" cy="8" r="3.4" fill="var(--dv-tinta)" />
</svg>

/** Fios soltos na ponta, a partir de (x, y), para a direita ou a esquerda. */
const fios = (x: number, y: number, s: 1 | -1) =>
  `M${x} ${y}q${3 * s} -1 ${6 * s} -4.5M${x} ${y}q${4 * s} -.4 ${7.5 * s} -1.8M${x} ${y}q${4 * s} .6 ${7 * s} 1.6M${x} ${y}q${3 * s} 1 ${5 * s} 4.6`

/**
 * A corda é desenhada em duas metades: uma fica com o suporte e a outra vai com a etiqueta.
 * Inteira, as duas se encontram no meio; arrebentada, cada uma encolhe e solta os fios.
 */
export function Cordao({ ponta, arrebentado }: { ponta: 'suporte' | 'etiqueta'; arrebentado: boolean }) {
  const doSuporte = ponta === 'suporte'
  // 0 é o centro da boca do suporte e 36 é o centro do ilhós.
  const corda = doSuporte
    ? arrebentado ? 'M2 7Q7 8 12 9.4' : 'M2 7Q10 8.4 18.2 9.6'
    : arrebentado ? 'M26 8.6Q30 7.6 34 7' : 'M17.8 9.6Q26 9 34 7'
  const trancas = (doSuporte ? [4, 8, 12, 16] : [20, 24, 28, 32]).filter(x => !arrebentado || (doSuporte ? x < 12 : x > 26))
  return <svg viewBox="0 0 36 20" width="36" height="20" className="dv-cordao" data-ponta={ponta} aria-hidden>
    {arrebentado && <path d={doSuporte ? fios(11, 9.2, 1) : fios(27, 8.4, -1)} fill="none" stroke="var(--dv-tinta)" strokeWidth="1.3" strokeLinecap="round" />}
    <path d={corda} fill="none" stroke="var(--dv-tinta)" strokeWidth="6" strokeLinecap={arrebentado ? 'butt' : 'round'} />
    <path d={corda} fill="none" stroke="var(--dv-chassi-face)" strokeWidth="3.4" strokeLinecap={arrebentado ? 'butt' : 'round'} />
    <path d={trancas.map(x => `M${x - 1.6} ${6 + (18 - Math.abs(18 - x)) / 9}l3 4`).join('')} stroke="var(--dv-tinta)" strokeWidth="1.1" />
    <path d={trancas.map(x => `M${x - .2} ${5.8 + (18 - Math.abs(18 - x)) / 9}l1.4 1.6`).join('')} stroke="var(--dv-chassi-aresta)" strokeWidth="1" />
  </svg>
}
