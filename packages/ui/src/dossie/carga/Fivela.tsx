const tinta = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }

/** Fivela de fechar: a chapa fica presa no estojo e a alça arrebenta, voa e volta. */
export const Fivela = ({ solta = false, fecha }: { solta?: boolean; fecha?: boolean }) =>
  <span className="dv-carga-fivela" data-solta={solta || undefined} data-fecha={fecha || undefined} aria-hidden>
    <svg viewBox="0 0 56 58" className="dv-carga-base">
      <path d="M7 2H49L54 7V23L49 28H7L2 23V7Z" fill="var(--dv-metal)" {...tinta} strokeWidth="3.5" />
      <path d="M7.5 4H48.5L51 6.5H8L5 9.5L4 8Z" fill="var(--dv-metal-luz)" />
      <path d="M4 21L7 23H49L52 21V22.5L48.5 26H7.5L4 22.5Z" fill="var(--dv-metal-sombra)" />
      {[10, 46].map(x => <g key={x}><circle cx={x} cy="12" r="3.8" fill="var(--dv-metal-sombra)" {...tinta} strokeWidth="2" />
        <circle cx={x - .8} cy="11.2" r="1.3" fill="var(--dv-metal-luz)" /></g>)}
    </svg>
    <span className="dv-carga-voa">
      <svg viewBox="0 0 56 58" className="dv-carga-alca">
        <path d="M12 12H44V50L38 56H18L12 50Z" fill="var(--dv-metal)" {...tinta} strokeWidth="4" />
        <path d="M14 14H18V49L21 52L18.5 54L14 49.5Z" fill="var(--dv-metal-luz)" />
        <path d="M38 54L35 50H21L18 54Z" fill="var(--dv-metal-sombra)" />
        <path d="M21 22H35V44L32 47H24L21 44Z" fill="var(--dv-chassi-face)" {...tinta} strokeWidth="3" />
        <path d="M21 16H35V24H21Z" fill="var(--dv-metal-luz)" {...tinta} strokeWidth="2.5" />
      </svg>
    </span>
    <svg viewBox="0 0 40 36" className="dv-carga-riscos">
      <path d="M3 17L17 31M11 9L23 21M23 4L37 12" stroke="var(--dv-tinta)" strokeWidth="3.5" />
    </svg>
  </span>
