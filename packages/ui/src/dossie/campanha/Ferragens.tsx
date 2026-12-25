import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ABA, TRILHO } from './formas'

/** Régua de metal da esquerda, com os dois cilindros da dobradiça. */
export const Regua = () => <span className="dv-campanha-regua" aria-hidden>
  <Moldura desenho={TRILHO} />
  <ParafusoForte tamanho={17} />
  <i className="dv-campanha-pino" /><i className="dv-campanha-pino" />
  <ParafusoForte tamanho={17} giro={20} />
</span>

/** Aba de título, parafusada por cima da borda. */
export const Aba = ({ texto }: { texto: string }) => <span className="dv-campanha-aba">
  <Moldura desenho={ABA} />
  <ParafusoForte tamanho={15} giro={-12} /><span>{texto}</span><ParafusoForte tamanho={15} giro={16} />
</span>

/** Presilha do crachá pequeno: trapézio com a fenda e dois rebites. */
export const Grampo = () => <svg viewBox="0 0 46 23" width="46" height="23" className="dv-campanha-grampo" aria-hidden>
  <path d="M7 1.5H39L41 3.5L44.5 17V19.5L42 21.5H4L1.5 19.5V17L5 3.5Z" fill="var(--dv-metal)" stroke="var(--dv-tinta)" strokeWidth="2.5" strokeLinejoin="round" />
  <path d="M7.4 3H38.6L39.4 5.4H6.6Z" fill="var(--dv-metal-luz)" />
  <path d="M3 17H43V19L41.5 20.2H4.5L3 19Z" fill="var(--dv-metal-sombra)" />
  <path d="M13 6.5H33V11.5H13Z" fill="var(--dv-chassi)" stroke="var(--dv-tinta)" strokeWidth="1.75" strokeLinejoin="round" />
  {[8.5, 37.5].map(x => <g key={x}><circle cx={x} cy="15.5" r="2.6" fill="var(--dv-metal-luz)" stroke="var(--dv-tinta)" strokeWidth="1.5" /></g>)}
</svg>

/** O que sobra no crachá depois de a foto ser arrancada: o papel com as duas bordas rasgadas. */
export const Rasgo = () => <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="dv-campanha-rasgo" aria-hidden>
  <path d="M0 34L9 29L15 31L24 24L31 27L38 21L47 24L55 17L63 20L70 14L80 17L87 11L94 13L100 9V112L92 117L85 115L78 121L68 119L61 125L52 122L44 128L35 126L28 131L18 129L10 135L0 133Z"
    fill="var(--dv-folha)" stroke="var(--dv-tinta)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
</svg>
