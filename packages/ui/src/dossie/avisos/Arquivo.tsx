import { ParafusoForte } from '../pecas/ParafusoForte'

const TINTA = 'var(--dv-tinta)'
/** Pasta de papel: corpo e aba, com a aba em `aba`. */
const Pasta = ({ x, y, l, aba }: { x: number; y: number; l: number; aba: number }) => <g stroke={TINTA} strokeWidth="3.5" strokeLinejoin="round">
  <path d={`M${x} ${y}H${aba}l9 -9H${aba + 42}l9 9H${x + l}V${y + 44}H${x}Z`} fill="var(--dv-folha)" />
  <path d={`M${x + l - 8} ${y + 3}V${y + 42}`} stroke="var(--dv-folha-sombra)" strokeWidth="6" />
  <path d={`M${x + 3} ${y + 4}H${x + l - 12}`} stroke="var(--dv-folha-luz)" strokeWidth="2" />
</g>

/** O móvel de metal, as pastas, o braço da corrediça e a frente da gaveta. */
export function Arquivo() {
  return <svg className="dv-avisos-arquivo" viewBox="1012 508 364 200" aria-hidden focusable="false">
    <g strokeLinejoin="round" stroke={TINTA}>
      <path d="M1062 532L1089 515H1362L1370 523V682L1353 698H1062Z" fill="var(--dv-chassi-face)" strokeWidth="5" />
      <path d="M1064 531L1090 517H1360L1346 531Z" fill="var(--dv-metal-sombra)" strokeWidth="3" />
      <path d="M1346 531L1367 521V681L1346 696Z" fill="var(--dv-chassi)" strokeWidth="3" />
      <path d="M1062 532H1347V697H1062Z" fill="var(--dv-trilho-sombra)" strokeWidth="5" />
      <path d="M1074 543H1335V686H1074Z" fill="var(--dv-chassi-fundo)" strokeWidth="3.5" />
      <path d="M1066 535H1343" stroke="var(--dv-metal)" strokeWidth="2.5" />
      <path d="M1065 690H1344" stroke="var(--dv-chassi-aresta)" strokeWidth="4" />
      {[[1062, 532], [1323, 532], [1323, 672]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}h24v18l-7 7h-17Z`} fill="var(--dv-trilho)" strokeWidth="3" />)}
    </g>
    {[[1074, 544], [1335, 544], [1335, 684]].map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x - 7} ${y - 7})`}><ParafusoForte tipo="liso" tamanho={14} /></g>)}
    <g data-parte="pastas">
      <Pasta x={1137} y={565} l={167} aba={1245} /><Pasta x={1121} y={573} l={160} aba={1226} />
      <Pasta x={1107} y={581} l={154} aba={1150} /><Pasta x={1093} y={589} l={148} aba={1205} />
    </g>
    <g data-parte="braco" strokeLinejoin="round" fill="none">
      <path d="M1262 622L1324 596V640L1262 672Z" fill="var(--dv-chassi-aresta)" stroke={TINTA} strokeWidth="4" />
      <path d="M1268 624L1321 601" stroke="var(--dv-metal-sombra)" strokeWidth="4" />
      <path d="M1262 678L1318 646L1346 648" stroke={TINTA} strokeWidth="17" />
      <path d="M1262 678L1318 646L1346 648" stroke="var(--dv-metal)" strokeWidth="9" />
      <path d="M1262 675L1318 643L1346 645" stroke="var(--dv-metal-luz)" strokeWidth="3" />
      <circle cx="1336" cy="647" r="3.5" fill={TINTA} />
    </g>
    <g data-parte="frente" transform="rotate(1.8 1158 645)" strokeLinejoin="round" stroke={TINTA}>
      <path d="M1042 597H1276L1285 604V681L1274 693H1042L1032 683V607Z" fill="var(--dv-folha-sombra)" strokeWidth="5.5" />
      <path d="M1044 600H1270L1273 603V682L1268 686H1042L1036 680V608Z" fill="var(--dv-folha)" strokeWidth="2.5" />
      <path d="M1043 605H1268" stroke="var(--dv-folha-luz)" strokeWidth="4" />
      <path d="M1277 605V684" stroke="var(--dv-folha)" strokeWidth="4" />
      <rect x="1122" y="613" width="80" height="24" rx="3" fill="var(--dv-metal)" strokeWidth="3.5" />
      <rect x="1129" y="619" width="66" height="12" rx="1" fill="var(--dv-folha)" strokeWidth="3" />
      <path d="M1125 616H1199" stroke="var(--dv-metal-luz)" strokeWidth="2.5" />
    </g>
  </svg>
}
