import { useId } from 'react'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { caminho, pinos, type Formato } from './formas'

const TINTA = 'var(--dv-tinta)'
const Parafuso = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) =>
  <g transform={`translate(${x - r / 2} ${y - r / 2})`}><ParafusoForte tipo="fenda" giro={-45} tamanho={r} /></g>

/** A tomada "A mesa": chapa parafusada, etiqueta costurada e os dois furos. */
const Tomada = () => <g strokeLinejoin="round">
  <path d="M266 93H424L455 124V298L424 329H266L235 298V124Z" fill={TINTA} />
  <path d="M268 96H422L450 124V292L422 320H268L240 292V124Z" fill="var(--dv-metal)" />
  <path d="M268 97H422L448 123L441 126L419 105H271L249 126V290L241 291V124Z" fill="var(--dv-metal-luz)" />
  <path d="M242 292L268 318H422L448 292L441 289L419 311H271L249 289Z" fill="var(--dv-metal-sombra)" />
  <path d="M271 103H419L443 127V289L419 313H271L247 289V127Z" fill="var(--dv-folha)" stroke={TINTA} strokeWidth="4" />
  <path d="M272 107H418L439 128" fill="none" stroke="var(--dv-folha-luz)" strokeWidth="3" />
  <rect x="284" y="111" width="122" height="40" rx="10" fill="none" stroke={TINTA} strokeWidth="2" strokeDasharray="8 5" />
  <text x="345" y="142" className="dv-avisos-letra">A mesa</text>
  <circle cx="345" cy="251" r="52" fill="var(--dv-folha)" stroke={TINTA} strokeWidth="6" />
  <path d="M301 251A44 44 0 0 1 345 207A44 44 0 0 1 389 251" fill="none" stroke="var(--dv-folha-sombra)" strokeWidth="5" />
  <path d="M308 281A48 48 0 0 0 382 281" fill="none" stroke="var(--dv-folha-luz)" strokeWidth="4" />
  <circle cx="322" cy="251" r="9" fill={TINTA} /><circle cx="368" cy="251" r="9" fill={TINTA} />
  <Parafuso x={267} y={123} /><Parafuso x={423} y={123} /><Parafuso x={267} y={293} /><Parafuso x={423} y={293} />
</g>

/** Plugue de metal apontando para a tomada. Os pinos encolhem ao entrar nos furos. */
const Plugue = ({ dx }: { dx: number }) => <g data-parte="plugue" transform={`translate(${dx} 0)`} strokeLinejoin="round">
  <g data-parte="pinos" transform={`translate(562 0) scale(${pinos(dx)} 1) translate(-562 0)`}>
    {[197, 258].map(y => <g key={y}>
      <path d={`M566 ${y - 11}H504A11 11 0 0 0 504 ${y + 11}H566Z`} fill="var(--dv-metal)" stroke={TINTA} strokeWidth="5" />
      <path d={`M564 ${y - 5}H504`} stroke="var(--dv-folha-luz)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M564 ${y + 6}H503`} stroke="var(--dv-metal-sombra)" strokeWidth="4" />
    </g>)}
  </g>
  <path d="M567 158H639L690 187V267L639 297H567L557 286V169Z" fill={TINTA} />
  <path d="M570 164H638L683 190V262L638 289H570Z" fill="var(--dv-metal)" />
  <path d="M571 166H637L680 191L672 194L635 173H571Z" fill="var(--dv-metal-luz)" />
  <path d="M571 278H635L682 252V261L638 288H571Z" fill="var(--dv-metal-sombra)" />
  <path d="M570 164L578 172V280L570 289Z" fill="var(--dv-metal-luz)" />
  <path d="M590 164V289M630 164V289M668 182V271" stroke={TINTA} strokeWidth="3" />
  <Parafuso x={650} y={199} r={22} /><Parafuso x={650} y={255} r={22} />
</g>

/** Trava que desce por cima do plugue encaixado e é parafusada. */
const Trava = ({ posta, corte }: { posta: boolean; corte: string }) => <g clipPath={`url(#${corte})`}>
  <clipPath id={corte}><rect x="405" y="143" width="80" height="180" /></clipPath>
  <g data-parte="trava" opacity={posta ? 1 : 0}>
  <path d="M424 146H464L474 156V300L464 312H424L414 300V156Z" fill={TINTA} />
  <path d="M426 152H462L468 158V296L461 303H427L420 296V158Z" fill="var(--dv-metal)" />
  <path d="M426 153H461L466 158H432V298L421 295V158Z" fill="var(--dv-metal-luz)" />
  <path d="M421 290H467V296L461 302H427Z" fill="var(--dv-metal-sombra)" />
  {[174, 280].map(y => <g key={y} transform={`translate(444 ${y})`}><g data-parte="rosca"><Parafuso x={0} y={0} /></g></g>)}
  </g>
</g>

/** Capa rasgada e fios de cobre à mostra. */
const Fiapo = ({ solto }: { solto: boolean }) => <g data-parte="fiapo" opacity={solto ? 1 : 0}>
  <g data-parte="fios" transform="translate(722 227)" fill="none" strokeLinecap="round">
    {['M0 -2C16 -6 14 -22 32 -30', 'M2 4C14 -6 26 -2 38 -5', 'M0 8C10 4 18 8 30 19'].map(d => <g key={d}>
      <path d={d} stroke={TINTA} strokeWidth="13" /><path d={d} stroke="var(--dv-alerta)" strokeWidth="6.5" />
      <path d={d} stroke="var(--dv-alerta-tinta)" strokeWidth="1.5" transform="translate(0 1.5)" />
    </g>)}
  </g>
  <path d="M703 210L722 209L728 216L721 222L727 229L720 233L724 245L703 244Z" fill="var(--dv-chassi)" stroke={TINTA} strokeWidth="5" strokeLinejoin="round" />
  <path d="M705 215H720" stroke="var(--dv-chassi-aresta)" strokeWidth="4" />
</g>

/** A placa "Seu aparelho", onde o cabo termina. */
const Aparelho = () => <g>
  <path d="M1096 179H1300L1320 199V261L1300 281H1096L1076 261V199Z" fill={TINTA} />
  <path d="M1098 184H1298L1315 201V255L1298 272H1098L1081 255V201Z" fill="var(--dv-metal)" />
  <path d="M1098 185H1298L1314 201L1306 202L1295 192H1101L1090 203V254L1082 254V201Z" fill="var(--dv-metal-luz)" />
  <path d="M1100 191H1296L1308 203V253L1296 265H1100L1088 253V203Z" fill="var(--dv-folha)" stroke={TINTA} strokeWidth="3.5" strokeLinejoin="round" />
  <rect x="1122" y="205" width="152" height="46" rx="9" fill="none" stroke={TINTA} strokeWidth="2" strokeDasharray="8 5" />
  <text x="1198" y="239" className="dv-avisos-letra" style={{ fontSize: 32 }}>Seu aparelho</text>
  <Parafuso x={1105} y={228} r={22} /><Parafuso x={1292} y={228} r={22} />
</g>

const QUADRO: Record<Formato, string> = { largo: '229 90 1098 246', curto: '226 90 640 354' }

/** A cena inteira já desenhada no estado final; o movimento só a leva até ali. */
export function Cena({ formato, dx, encaixado }: { formato: Formato; dx: number; encaixado: boolean }) {
  const corte = `gal-avisos-trava-${useId().replace(/:/g, '')}`
  const d = caminho(formato, dx)
  return <svg className={`dv-avisos-cena dv-avisos-${formato}`} data-formato={formato} viewBox={QUADRO[formato]} aria-hidden focusable="false">
    <g fill="none" strokeLinejoin="round">
      <path data-parte="cabo" d={d} stroke={TINTA} strokeWidth="36" />
      <path data-parte="cabo" d={d} stroke="var(--dv-chassi)" strokeWidth="25" />
      <path data-parte="cabo" d={d} stroke="var(--dv-chassi-aresta)" strokeWidth="4.5" transform="translate(0 -7)" />
    </g>
    <g data-parte="junto" transform={`translate(${dx} 0)`}><Fiapo solto={!encaixado} /></g>
    <Tomada />
    <Plugue dx={dx} />
    <Trava posta={encaixado} corte={corte} />
    {formato === 'largo' ? <Aparelho /> : <g transform="translate(-570 160)"><Aparelho /></g>}
  </svg>
}
