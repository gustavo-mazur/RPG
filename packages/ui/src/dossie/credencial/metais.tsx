// Metais que só existem na credencial. Tamanho fixo.

const Rebite = ({ x, y }: { x: number; y: number }) => <g>
  <circle cx={x} cy={y} r="4.2" fill="var(--dv-tinta)" /><circle cx={x} cy={y} r="2.7" fill="var(--dv-metal)" /><circle cx={x} cy={y} r="1" fill="var(--dv-tinta)" />
</g>

/** Parafuso das asas, no desenho do parafuso forte. */
const Cruz = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}>
  <circle r="8.4" fill="var(--dv-tinta)" /><circle r="6" fill="var(--dv-metal-sombra)" />
  <path d="M-6 1A6 6 0 1 1 6 1A7 7 0 0 0 -6 1Z" fill="var(--dv-metal)" /><path d="M-4.6 -1.4A4.8 4.8 0 0 1 1.6 -4.6L1 -3A3 3 0 0 0 -3 -1Z" fill="var(--dv-folha-luz)" />
  <path d="M-1.1 -4H1.1V-1.1H4V1.1H1.1V4H-1.1V1.1H-4V-1.1H-1.1Z" fill="var(--dv-tinta)" />
</g>

/** Uma asa da garra, de cantos redondos. A outra é a mesma, espelhada. */
const Asa = () => <g>
  <path d="M0 13Q0 5 8 5H34V59H8Q0 59 0 51Z" fill="var(--dv-tinta)" />
  <path d="M3 13Q3 8 8 8H32V56H8Q3 56 3 51Z" fill="var(--dv-metal)" />
  <path d="M3 13Q3 8 8 8H32V14H9Q5 14 3 17Z" fill="var(--dv-metal-luz)" /><path d="M5 11Q6.5 9.6 9 9.5H32V11.5H9Q7 11.5 5 13Z" fill="var(--dv-folha-luz)" />
  <path d="M3 46Q5 49 9 49H32V56H8Q3 56 3 51Z" fill="var(--dv-metal-sombra)" /><path d="M4 53Q5.5 54 8 54H32V56H8Q5 56 4 53Z" fill="var(--dv-trilho-sombra)" />
  <path d="M25 8H32V56H25Q28 32 25 8Z" fill="var(--dv-metal-sombra)" />
  <Cruz x={15} y={32} />
</g>

/** O nó que abraça o pino: faixas verticais redondas, do escuro ao brilho. */
const No = () => <g>
  <path d="M27 7Q28 0 36 0H56Q64 0 65 7V57Q64 64 56 64H36Q28 64 27 57Z" fill="var(--dv-tinta)" />
  <path d="M30 8Q31 3 37 3H55Q61 3 62 8V56Q61 61 55 61H37Q31 61 30 56Z" fill="var(--dv-metal)" />
  <path d="M30 8Q31 4 34 3.5V60.5Q31 60 30 56Z" fill="var(--dv-metal-sombra)" />
  <path d="M38 3H50V61H38Z" fill="var(--dv-metal-luz)" /><path d="M40 3H43.5V61H40Z" fill="var(--dv-folha-luz)" />
  <path d="M53 3H58V61H53Z" fill="var(--dv-metal-sombra)" /><path d="M58 4Q61 5 62 8V56Q61 59 58 60Z" fill="var(--dv-trilho-sombra)" />
  <path d="M30 9Q46 14 62 9M30 55Q46 60 62 55" fill="none" stroke="var(--dv-trilho-sombra)" strokeWidth="1.5" />
</g>

/**
 * As três garras da dobradiça. A asa esquerda é da capa e gira com ela; o nó e a asa direita ficam no lombo.
 * Sem `lado`, a garra vem inteira.
 */
export const Garras = ({ lado }: { lado?: 'esquerda' | 'direita' }) => <>{[0, 1, 2].map(i =>
  lado ? <svg key={i} viewBox="0 0 34 64" width="37" height="70" className="dv-credencial-asa" data-n={i} data-lado={lado} aria-hidden>
    {lado === 'esquerda' ? <Asa /> : <g transform="matrix(-1 0 0 1 34 0)"><Asa /></g>}
  </svg> : <svg key={i} viewBox="0 0 92 64" width="100" height="70" className="dv-credencial-garra" data-n={i} aria-hidden>
    <g className="dv-credencial-garra-esquerda"><Asa /></g>
    <g transform="matrix(-1 0 0 1 92 0)"><Asa /></g>
    <No />
  </svg>)}</>

/** Fecho da capa: chapa na tampa, lingueta que corre e o trinco que a segura no passador. */
export const Fecho = () =>
  <svg viewBox="0 0 108 96" width="108" height="96" className="dv-credencial-fecho" aria-hidden>
    <g className="dv-credencial-lingueta">
      <path d="M32 26H106V70H32Z" fill="var(--dv-tinta)" />
      <path d="M35 29H103V67H35Z" fill="var(--dv-metal)" /><path d="M35 29H103V35H35Z" fill="var(--dv-metal-luz)" /><path d="M35 58H103V67H35Z" fill="var(--dv-metal-sombra)" />
    </g>
    <path d="M4 8H46L50 12V84L46 88H4L0 84V12Z" fill="var(--dv-tinta)" />
    <path d="M5 11H45L47 13V83L45 85H5L3 83V13Z" fill="var(--dv-metal)" /><path d="M5 11H45L47 13V16H3V13Z" fill="var(--dv-metal-luz)" /><path d="M3 77H47V83L45 85H5L3 83Z" fill="var(--dv-metal-sombra)" />
    <Rebite x={15} y={25} /><Rebite x={15} y={71} />
    <path d="M62 16H94L98 20V76L94 80H62L58 76V20Z" fill="var(--dv-tinta)" />
    <path d="M63 19H93L95 21V75L93 77H63L61 75V21Z" fill="var(--dv-metal)" /><path d="M63 19H93L95 21V26H61V21Z" fill="var(--dv-metal-luz)" /><path d="M61 68H95V75L93 77H63L61 75Z" fill="var(--dv-metal-sombra)" />
    <circle cx="78" cy="48" r="15" fill="var(--dv-tinta)" /><circle cx="78" cy="48" r="12" fill="var(--dv-metal-sombra)" />
    <g className="dv-credencial-trinco">
      <path d="M70 24H86V72H70Z" fill="var(--dv-tinta)" />
      <path d="M73 27H83V69H73Z" fill="var(--dv-metal)" /><path d="M73 27H76V69H73Z" fill="var(--dv-metal-luz)" /><path d="M80 27H83V69H80Z" fill="var(--dv-metal-sombra)" />
      <circle cx="78" cy="48" r="3.2" fill="var(--dv-tinta)" />
    </g>
  </svg>

/** Presilha com fenda no alto das folhas de texto. */
export const Grampo = () =>
  <svg viewBox="0 0 80 30" width="96" height="36" className="dv-credencial-grampo" aria-hidden>
    <path d="M10 0H70L74 4V16H77L80 19V27L77 30H3L0 27V19L3 16H6V4Z" fill="var(--dv-tinta)" />
    <path d="M11 2.5H69L71.5 5V18.5H76L77.5 20V26L76 27.5H4L2.5 26V20L4 18.5H8.5V5Z" fill="var(--dv-metal)" />
    <path d="M11 2.5H69L71.5 5V7H8.5V5Z" fill="var(--dv-metal-luz)" /><path d="M2.5 22H77.5V26L76 27.5H4L2.5 26Z" fill="var(--dv-metal-sombra)" />
    <path d="M22 8H58V17H22Z" fill="var(--dv-tinta)" /><path d="M24.5 13H55.5V15H24.5Z" fill="var(--dv-trilho)" />
    {[11, 69].map(x => <g key={x}><circle cx={x} cy="22.5" r="4" fill="var(--dv-tinta)" /><circle cx={x} cy="22.5" r="2.7" fill="var(--dv-metal-luz)" /><circle cx={x} cy="22.5" r="1" fill="var(--dv-tinta)" /></g>)}
  </svg>

/** Ponta do eixo da plaquinha do nível: anel serrilhado e a ponta do pino, como na folha. */
export const Pino = () =>
  <svg viewBox="0 0 34 36" width="34" height="36" className="dv-credencial-pino" aria-hidden>
    <path d="M0 4Q0 0 4 0H17L20 3V7H29Q34 8 34 13V23Q34 28 29 29H20V33L17 36H4Q0 36 0 32Z" fill="var(--dv-tinta)" />
    <path d="M2.5 4L4.5 2.5H16L17.5 4V32L16 33.5H4.5L2.5 32Z" fill="var(--dv-metal)" />
    <path d="M2.5 4L4.5 2.5H16L17.5 4V10H2.5Z" fill="var(--dv-metal-luz)" /><path d="M2.5 26H17.5V32L16 33.5H4.5L2.5 32Z" fill="var(--dv-metal-sombra)" />
    <path d="M10 2.5V33.5" stroke="var(--dv-tinta)" strokeWidth="1.5" />
    <path d="M20 9.5H29Q31.5 10.5 31.5 13V23Q31.5 25.5 29 26.5H20Z" fill="var(--dv-metal)" />
    <path d="M20 9.5H29Q31 10 31.5 13H20Z" fill="var(--dv-metal-luz)" /><path d="M20 22H31.5V23Q31.5 25.5 29 26.5H20Z" fill="var(--dv-metal-sombra)" />
  </svg>

/** Canto metálico do enquadramento. Os outros três são o mesmo, girado no CSS. */
export const Cantoneira = () =>
  <svg viewBox="0 0 40 40" width="44" height="44" className="dv-credencial-canto" aria-hidden>
    <path d="M0 0H36L40 4V14H18L14 18V40H4L0 36Z" fill="var(--dv-tinta)" />
    <path d="M2.5 2.5H35L37.5 5V11.5H16.5L11.5 16.5V37.5H5L2.5 35Z" fill="var(--dv-metal)" />
    <path d="M2.5 2.5H35L37.5 5H5V37.5L2.5 35Z" fill="var(--dv-metal-luz)" />
    <Rebite x={28} y={7.5} /><Rebite x={7.5} y={28} />
  </svg>
