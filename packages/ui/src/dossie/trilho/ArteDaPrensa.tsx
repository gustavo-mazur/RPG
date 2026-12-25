// Prensa em coordenadas da folha 33: 1 unidade = 0,76 px. Traços: 5,5 por fora, 4 no metal, 2,3 entre planos.
const T = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }
const LUZ = 'var(--dv-metal-luz)', METAL = 'var(--dv-metal)', SOMBRA = 'var(--dv-metal-sombra)'

const Parafuso = ({ x, y, r = 7.5, giro = -40 }: { x: number; y: number; r?: number; giro?: number }) =>
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={METAL} strokeWidth="3.500" {...T} />
    <path d={`M${-r * .65} 0A${r * .65} ${r * .65} 0 0 1 0 ${-r * .65}`} fill="none" stroke={LUZ} strokeWidth="2.500" />
    <path d={`M${-r * .6} 0H${r * .6}`} transform={`rotate(${giro})`} stroke="var(--dv-tinta)" strokeWidth="3" />
  </g>

/** Um lado da armação e do pé; o outro é o espelho. */
const Lado = () => <>
  <path d="M1268 87H1292V106H1269V230H1246V108Z" fill={METAL} strokeWidth="4.500" {...T} />
  <path d="M1269 90H1289V95H1271L1255 111V226H1250V110Z" fill={LUZ} />
  <path d="M1261 226V122L1269 114V226Z" fill={SOMBRA} />
  <path d="M1231 250L1250 229H1268V293H1231Z" fill={METAL} strokeWidth="4.500" {...T} />
  <path d="M1234 251L1251 232H1265V237H1253L1238 254V289H1234Z" fill={LUZ} />
  <path d="M1234 282H1265V290H1234Z" fill={SOMBRA} />
</>

export const ArteDaPrensa = () => <svg viewBox="1228 40 286 272" width="218" height="207" className="dv-trilho-arte" aria-hidden overflow="visible">
  <path d="M1229 286H1509V294L1495 309H1243L1229 294Z" fill="var(--dv-folha)" strokeWidth="4.500" {...T} />
  <path d="M1234 299H1504L1494 306H1244Z" fill="var(--dv-folha-sombra)" />
  {/* Armação escura com o vão aberto. */}
  <path fillRule="evenodd" d="M1266 85H1472L1492 106V230L1508 248V288L1498 297H1240L1230 288V248L1244 230V106ZM1298 125H1439L1452 139V217H1285V139Z"
    fill="var(--dv-chassi)" strokeWidth="4.500" {...T} />
  <path d="M1289 101H1449M1270 112V226M1468 112V226" fill="none" stroke="var(--dv-chassi-face)" strokeWidth="4.500" />
  <Lado /><g transform="translate(2738 0) scale(-1 1)"><Lado /></g>
  <Parafuso x={1259} y={119} /><Parafuso x={1479} y={119} giro={35} /><Parafuso x={1250} y={249} /><Parafuso x={1488} y={249} giro={35} />
  <path d="M1268 227H1470V238H1268Z" fill={METAL} strokeWidth="3.500" {...T} />
  <path d="M1270 229H1468V232H1270Z" fill={LUZ} />
  {/* Bigorna. */}
  <path d="M1317 190H1421L1434 203V216H1304V203Z" fill={METAL} strokeWidth="4.500" {...T} />
  <path d="M1319 193H1419L1427 201H1311Z" fill={LUZ} />
  <path d="M1307 209H1431V213H1307Z" fill={SOMBRA} />
  <g className="dv-trilho-papel">
    <path d="M1307 189H1431L1456 239H1282Z" fill="var(--dv-folha)" strokeWidth="4.500" {...T} />
    <path d="M1311 194H1427L1444 234H1294Z" fill="none" stroke="var(--dv-tinta)" strokeWidth="2.300" strokeDasharray="7 5" />
    <text x="1371" y="225" textAnchor="middle" className="dv-trilho-marca">ECEE</text>
  </g>
  {/* Pistão: a haste desce por trás da camisa e leva a sapata. */}
  <g className="dv-trilho-pistao">
    <path d="M1350 80H1388V150H1350Z" fill={METAL} strokeWidth="4.500" {...T} />
    <path d="M1357 82H1367V146H1357Z" fill={LUZ} /><path d="M1377 82H1385V146H1377Z" fill={SOMBRA} />
    <path d="M1320 148H1418L1425 153V162H1313V153Z" fill={METAL} strokeWidth="4.500" {...T} />
    <path d="M1321 151H1417L1421 154H1317Z" fill={LUZ} /><path d="M1316 157H1422V159H1316Z" fill={SOMBRA} />
  </g>
  <path d="M1338 88H1400V126L1396 130H1342L1338 126Z" fill={METAL} strokeWidth="4.500" {...T} />
  <path d="M1348 90H1363V129H1348Z" fill={LUZ} /><path d="M1383 90H1397V127L1394 129H1383Z" fill={SOMBRA} />
  {/* Cabeçote. */}
  <path d="M1294 43H1444L1452 51V84L1448 89H1290L1286 84V51Z" fill="var(--dv-folha)" strokeWidth="4.500" {...T} />
  <path d="M1295 46H1443L1447 50H1291Z" fill="var(--dv-folha-luz)" />
  <path d="M1289 74H1449V83L1446 86H1292L1289 83Z" fill="var(--dv-folha-sombra)" />
  <Parafuso x={1306} y={59} /><Parafuso x={1432} y={59} giro={35} />
  {/* Barra atravessada: gira no parafuso da esquerda. */}
  <g transform="translate(1287 162)"><g className="dv-trilho-tranca">
    <path d="M-10 -16H174L184 -6V7L174 17H-10L-20 7V-6Z" fill={METAL} strokeWidth="4.500" {...T} />
    <path d="M-9 -13H173L178 -8H-14Z" fill={LUZ} /><path d="M-15 7H179L173 13H-9Z" fill={SOMBRA} />
    <Parafuso x={1} y={0} r={9.500} /><Parafuso x={164} y={0} r={9.500} giro={35} />
  </g></g>
</svg>
