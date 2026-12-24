import { DESENHOS, type Faces } from '../icones/geometria'

const TINTA = 'var(--dv-tinta)'
const traco = (largura: number) => ({ stroke: TINTA, strokeWidth: largura, strokeLinejoin: 'round' as const, vectorEffect: 'non-scaling-stroke' as const })

/** Barra de metal do ponto: pontas roliças, chanfro claro em cima, face e chanfro escuro embaixo. */
export const Barra = () => <svg viewBox="0 0 80 30" preserveAspectRatio="none" aria-hidden>
  <path d="M11 1H69Q73 1 75 3L77 6Q79 8 79 11V19Q79 22 77 24L75 27Q73 29 69 29H11Q7 29 5 27L3 24Q1 22 1 19V11Q1 8 3 6L5 3Q7 1 11 1Z" fill="var(--dv-metal)" />
  <path d="M5 4Q7 2 11 2H69Q73 2 75 4L68 10H12Z" fill="var(--dv-metal-luz)" />
  <path d="M12 20H68L75 26Q73 28 69 28H11Q7 28 5 26Z" fill="var(--dv-metal-sombra)" />
  <path d="M68 10L75 4L78 10V20L75 26L68 20Z" fill="var(--dv-metal-sombra)" />
  <path d="M5 4L12 10V20L5 26M75 4L68 10V20L75 26M12 10H68M12 20H68" fill="none" {...traco(1.25)} />
  <path d="M11 1H69Q73 1 75 3L77 6Q79 8 79 11V19Q79 22 77 24L75 27Q73 29 69 29H11Q7 29 5 27L3 24Q1 22 1 19V11Q1 8 3 6L5 3Q7 1 11 1Z" fill="none" {...traco(2.75)} />
</svg>

/** O dado da folha 18, com um tom por face e a tinta no vão entre elas. */
export function Dado({ faces }: { faces: Faces }) {
  const tons = ['var(--dv-metal-luz)', 'var(--dv-metal)', 'var(--dv-metal-sombra)']
  const desenho = (DESENHOS[`d${faces}`][0] as string).split(/(?<=Z)/)
  return <svg className="dv-distribuir-cubo" viewBox="-2 -2 28 28" aria-hidden>
    <path d={desenho.join('')} fill={TINTA} stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
    {desenho.map((d, i) => <path key={i} d={d} fill={tons[i % 3]} />)}
  </svg>
}

const CAIXA = { viewBox: '-28 -30 56 40', width: 56, height: 40, 'aria-hidden': true }

/** Entalhe na base da coluna: abas de folha e o vão forrado de metal. */
export const Entalhe = () => <svg {...CAIXA} className="dv-distribuir-entalhe">
  {[-25, 17].map(x => <path key={x} d={`M${x} -15h8v19l-2 3h-4l-2-3Z`} fill="var(--dv-folha-luz)" stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round" />)}
  <path d="M-19 7V-19L-13 -26H13L19 -19V7Z" fill="var(--dv-chassi-fundo)" stroke={TINTA} strokeWidth="3.5" strokeLinejoin="round" />
  <path d="M-14.5 6V-17L-11 -21.5H11L14.5 -17V6" fill="none" stroke="var(--dv-trilho)" strokeWidth="3.5" />
</svg>

/** Argola de metal aparafusada sobre o entalhe: a haste âmbar aparece no olho dela e sai por baixo. */
export const Argola = () => <svg {...CAIXA} className="dv-distribuir-argola">
  <path d="M-15 -13H15L21 -7V1L15 7H-15L-21 1V-7ZM-11 -8V2H11V-8Z" fill="var(--dv-metal)" fillRule="evenodd" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
  <path d="M-14 -10.5H14M-9 4.5H9" stroke="var(--dv-metal-luz)" strokeWidth="2" />
  {[-16, 16].map(x => <g key={x}><circle cx={x} cy="-3" r="3.2" fill="var(--dv-metal-luz)" stroke={TINTA} strokeWidth="1.75" /><path d={`M${x - 1.7} -1.9l3.4-2.2`} stroke={TINTA} strokeWidth="1.4" /></g>)}
</svg>

/** Haste da etiqueta, com a cabeça que a segura na argola. */
export const Haste = () => <svg className="dv-distribuir-haste" viewBox="-12 -21 24 49" width="24" height="49" aria-hidden>
  <path d="M-10 -16L-7 -20H7L10 -16V-11H8V27H-8V-11H-10Z" fill="var(--dv-alerta)" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
  <path d="M-6 -17H5M-5 -9V24" stroke="var(--dv-folha-luz)" strokeWidth="2" />
  <path d="M4.5 -9V24" stroke="var(--dv-alerta-tinta)" strokeWidth="3" />
</svg>

/** Cabo em laço preso no meio: o Ser está amarrado aos outros e não tem tecla. */
export const Laco = () => <svg className="dv-distribuir-laco" viewBox="0 0 120 34" aria-hidden>
  <g fill="none">
    {[[11, TINTA], [6, 'var(--dv-metal)'], [1.5, 'var(--dv-metal-luz)']].map(([w, c]) =>
      <path key={w} d="M60 17C44 2 7 3 7 17S44 32 60 17C76 2 113 3 113 17S76 32 60 17Z" stroke={c as string} strokeWidth={w} strokeDasharray={w === 1.5 ? '4 4' : undefined} />)}
  </g>
  <path d="M50 7H70L74 11V23L70 27H50L46 23V11Z" fill="var(--dv-metal)" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
  <path d="M50 10H70" stroke="var(--dv-metal-luz)" strokeWidth="2.5" /><path d="M50 23.5H70" stroke="var(--dv-metal-sombra)" strokeWidth="3" />
</svg>
