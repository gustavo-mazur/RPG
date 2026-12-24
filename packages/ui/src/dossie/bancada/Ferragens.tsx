// Peças de metal desenhadas: alça e garra do chassi, presilhas da placa do nome, boca da impressora e cursor.
const T = 'var(--dv-tinta)', M = 'var(--dv-metal)', L = 'var(--dv-metal-luz)', S = 'var(--dv-metal-sombra)'
const Fenda = ({ x, y, r = 7, giro = -35 }: { x: number; y: number; r?: number; giro?: number }) => <g>
  <circle cx={x} cy={y} r={r} fill={T} />
  <circle cx={x} cy={y} r={r * .66} fill={S} />
  <circle cx={x - r * .1} cy={y - r * .16} r={r * .5} fill={L} />
  <path d={`M${x - r * .5} ${y}h${r}`} stroke={T} strokeWidth="2" transform={`rotate(${giro} ${x} ${y})`} />
</g>
const svg = (l: number, a: number, classe: string) => ({ viewBox: `0 0 ${l} ${a}`, className: classe, 'aria-hidden': true, focusable: false, strokeLinejoin: 'round' as const })

/** Alça de cima: degrau que sai do chassi, com o rasgo. */
export const Alca = () => <svg {...svg(156, 34, 'dv-bancada-alca')}>
  <path d="M2 34L22 4H134L154 34Z" fill={M} stroke={T} strokeWidth="4" />
  <path d="M24 7H132L135 11H21Z" fill={L} />
  <path d="M36 14H120L126 20L120 26H36L30 20Z" fill="var(--dv-chassi)" stroke={T} strokeWidth="3.5" />
  <path d="M36 26H120L124 22" fill="none" stroke={L} strokeWidth="2.5" />
</svg>

/** Garra de baixo, que morde a borda. */
export const Garra = () => <svg {...svg(184, 40, 'dv-bancada-garra')}>
  <path d="M2 4H40L48 12H136L144 4H182L166 24H18Z" fill={M} stroke={T} strokeWidth="4" />
  <path d="M6 7H39L47 15H137L145 7H178" fill="none" stroke={L} strokeWidth="2.5" />
  <path d="M42 16H142V32L136 38H48L42 32Z" fill={M} stroke={T} strokeWidth="4" />
  <path d="M45 19H139V23H45Z" fill={L} />
  <path d="M45 30H139V31L135 35H49L45 31Z" fill={S} />
</svg>

/** Presilha que segura a placa do nome pela lateral. */
export const PresilhaDoNome = ({ lado }: { lado: 'e' | 'd' }) => <svg {...svg(30, 62, `dv-bancada-presa dv-bancada-presa-${lado}`)}>
  <path d="M2 8L8 2H28V18H18V44H28V60H8L2 54Z" fill={M} stroke={T} strokeWidth="3.5" />
  <path d="M5 9L9 5H25V8H10L5 13Z" fill={L} />
  <path d="M4 53L9 57H25V53H11Z" fill={S} />
  <path d="M18 18V44" stroke={T} strokeWidth="1.75" />
  <Fenda x={10} y={31} r={6} />
</svg>

/** Boca da impressora: chapa parafusada, orelhas, rasgo e o rolete que segura o papel. */
export const Impressora = () => <svg {...svg(260, 84, 'dv-bancada-impressora')}>
  <path d="M14 46H46V68L38 80H24L14 70ZM246 46H214V68L222 80H236L246 70Z" fill={S} stroke={T} strokeWidth="4" />
  <path d="M2 18L18 2H242L258 18V50L250 58H220V36L214 30H46L40 36V58H10L2 50Z" fill={M} stroke={T} strokeWidth="4.5" />
  <path d="M6 19L19 6H241L254 19V22L240 10H20L6 24Z" fill={L} />
  <path d="M5 46H36V54H12L5 48ZM255 46H224V54H248L255 48Z" fill={S} />
  <path d="M42 36L48 28H212L218 36V52H42Z" fill="var(--dv-chassi-fundo)" stroke={T} strokeWidth="4" />
  <path d="M46 36H214V50H46Z" fill={M} stroke={T} strokeWidth="3" />
  <path d="M48 38H212V42H48Z" fill={L} />
  <path d="M48 46H212V49H48Z" fill={S} />
  <Fenda x={24} y={21} r={7.5} /><Fenda x={236} y={21} r={7.5} giro={30} />
</svg>

/** Cursor: orelha que aponta o dente, corpo chanfrado com ranhura e dois parafusos. */
export const Carro = () => <svg {...svg(74, 62, 'dv-bancada-carro')}>
  <path d="M27 22V5L31 2H43L47 5V22Z" fill={M} stroke={T} strokeWidth="4" />
  <path d="M31 5H43V9H31Z" fill={L} />
  <path d="M2 24L9 17H65L72 24V54L66 60H8L2 54Z" fill={T} stroke={T} strokeWidth="3" />
  <path d="M5 25L10 20H64L69 25V50L64 54H10L5 50Z" fill={M} />
  <path d="M7 25L11 21.5H63L67 25V27H7Z" fill={L} />
  <path d="M5 47L10 51H64L69 47V51L64 56H10L5 51Z" fill={S} />
  <path d="M33 24H41V48H33Z" fill="var(--dv-trilho-sombra)" stroke={T} strokeWidth="2.5" />
  <path d="M38 26H40V47H38Z" fill={L} />
  <Fenda x={19} y={37} r={7.5} /><Fenda x={55} y={37} r={7.5} giro={25} />
</svg>
