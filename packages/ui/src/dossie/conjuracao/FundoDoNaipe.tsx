import { memo, type ReactNode } from 'react'
import { Simbolo } from '../../icones'
import { fios, type NomeNaipe } from './naipes'

// Medidas da folha 14 ampliada. Cada grupo é centrado em zero, para o gesto girar e crescer no lugar.
const Em = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>
const COR = 'var(--c-naipe)', CLARO = 'var(--c-claro)', FOLHA = 'var(--dv-folha)'

const LAMINAS_CIMA = 'M512 548L690 277H730ZM520 586L772 277H811V285ZM546 606L811 330V370Z'
const LAMINAS_BAIXO = 'M265 862L65 1030V1060ZM292 880L65 1096V1114H90ZM313 902L126 1114H162ZM308 960L194 1114H221Z'
const Espadas = () => <>
  {(['cima', 'baixo'] as const).map(lado => <g key={lado} className={`dv-carta-metade-${lado}`}>
    <Em x={443} y={742}><g transform="rotate(-49)">
      <path d={`M-345 0A345 345 0 0 ${lado === 'cima' ? 1 : 0} 345 0`} fill="none" stroke={COR} strokeWidth="9" />
      <path d={`M-322 0A322 322 0 0 ${lado === 'cima' ? 1 : 0} 322 0Z`} fill={CLARO} />
    </g></Em>
  </g>)}
  <path d="M443 700L578 408L700 262H824V380L692 514ZM443 760L268 830L160 928L52 1024V1126H214L282 1046Z" fill={FOLHA} />
  <path className="dv-carta-laminas-cima" d={LAMINAS_CIMA} fill={COR} />
  <path className="dv-carta-laminas-baixo" d={LAMINAS_BAIXO} fill={COR} />
</>

const CANTONEIRA = 'M0 87V0H88M26 65V26H68'
const Copas = () => <>
  <Em x={447} y={735}>
    <circle r="341" fill="none" stroke={COR} strokeWidth="13" /><circle r="320" fill="none" stroke={COR} strokeWidth="5" />
    {fios(0).map((d, i) => <path key={i} className="dv-carta-fio" d={d} fill="none" stroke={COR} strokeWidth="9" />)}
  </Em>
  {([[447, 385], [447, 1075], [107, 735], [788, 735]] as const).map(([x, y]) => <Em key={`${x} ${y}`} x={x} y={y}>
    <g className="dv-carta-ancora"><circle r="36" fill={FOLHA} stroke={COR} strokeWidth="10" /><circle r="18" fill={COR} /></g>
  </Em>)}
  {([[112, 424, 1, 1], [783, 424, -1, 1], [112, 1048, 1, -1], [783, 1048, -1, -1]] as const).map(([x, y, a, b]) =>
    <path key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${a} ${b})`} d={CANTONEIRA} fill="none" stroke={COR} strokeWidth="9" />)}
</>

const ONDAS = [[683, 387, [116, 87, 60], 36], [193, 1003, [105, 76, 53], 33], [720, 1062, [65, 43], 23]] as const
const Paus = () => <>
  <circle cx="440" cy="740" r="352" fill={CLARO} stroke={COR} strokeWidth="11" />
  <path d="M600 466C545 524 480 500 428 502C262 510 168 640 192 750C204 806 214 836 195 900M585 818C662 828 692 902 681 1000" fill="none" stroke={COR} strokeWidth="14" />
  {ONDAS.map(([x, y, raios, miolo]) => <Em key={x} x={x} y={y}>
    <circle r={raios[0]} fill={FOLHA} />
    {raios.map(r => <circle key={r} className="dv-carta-onda" r={r} fill="none" stroke={COR} strokeWidth="8" />)}
    <circle r={miolo} fill={COR} />
  </Em>)}
</>

const ESCALA = Array.from({ length: 60 }, (_, i) => {
  const a = i * Math.PI / 30, p = (r: number) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`
  return `M${p(277)}L${p(315)}`
}).join('')
const Ouros = () => <>
  <Em x={425} y={732}>
    <circle r="338" fill={CLARO} stroke={COR} strokeWidth="12" />
    <path className="dv-carta-escala" d={ESCALA} stroke={COR} strokeWidth="11" />
  </Em>
  <rect x="746" y="434" width="48" height="608" rx="14" fill={FOLHA} stroke={COR} strokeWidth="12" />
  {/* Em um grupo, porque em `rect` o anime.js moveria o atributo `y`. */}
  <g className="dv-carta-ajuste"><rect x="700" y="703" width="115" height="60" rx="14" fill={FOLHA} stroke={COR} strokeWidth="12" /></g>
</>

const FUNDOS = { espadas: Espadas, copas: Copas, paus: Paus, ouros: Ouros }
/** Canto e tamanho do naipe grande, para cobrir o mesmo lugar da folha. */
const NAIPE = { espadas: [231, 540, 17.7], copas: [237, 545, 17.5], paus: [242, 550, 16.5], ouros: [220, 527, 17.1] } as const

/** Desenho do naipe com o que ele representa em volta. O naipe vem da base e fica sempre por cima. */
export const FundoDoNaipe = memo(function FundoDoNaipe({ naipe, soNaipe = false }: { naipe: NomeNaipe; soNaipe?: boolean }) {
  const Fundo = FUNDOS[naipe], [x, y, escala] = NAIPE[naipe]
  return <svg viewBox="46 258 794 874" className="dv-carta-arte" aria-hidden focusable="false">
    {!soNaipe && <Fundo />}
    <Em x={x} y={y}><Simbolo naipe={naipe} tamanho={24 * escala} /></Em>
  </svg>
})
