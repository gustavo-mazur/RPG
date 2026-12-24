// As peças de metal e o rasgo, desenhados como na folha 25.
const tinta = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }

/** Alça lateral: barra grossa com dois rebites, atravessando a borda do estojo. */
export const Alca = () => <svg viewBox="0 0 28 68" aria-hidden>
  <path d="M7 2H21L26 7V61L21 66H7L2 61V7Z" fill="var(--dv-metal)" {...tinta} strokeWidth="3.5" />
  <path d="M7.5 4H20.5L24 7.5L21 10H7L4 7.5Z" fill="var(--dv-metal-luz)" />
  <path d="M4 58L7 56H21L24 58V60.5L20.5 64H7.5L4 60.5Z" fill="var(--dv-metal-sombra)" />
  {[17, 51].map(y => <g key={y}><circle cx="14" cy={y} r="4.5" fill="var(--dv-metal-sombra)" {...tinta} strokeWidth="2" />
    <circle cx="13" cy={y - 1} r="1.6" fill="var(--dv-metal-luz)" /></g>)}
</svg>

/** Escora que aparece quando a tampa é forçada. */
export const Escora = () => <svg viewBox="0 0 30 44" aria-hidden>
  <path d="M18 2L29 7L13 43L2 38Z" fill="var(--dv-metal)" {...tinta} strokeWidth="3" />
  <path d="M19.5 4L23 5.5L8 39.5L4.5 38Z" fill="var(--dv-metal-luz)" />
</svg>

/** Fivelinha que prende a cinta de cada bloco. */
export const Trinco = () => <svg className="dv-carga-trinco" viewBox="0 0 28 30" aria-hidden>
  <path d="M6 1.5H22L26.5 6V24L22 28.5H6L1.5 24V6Z" fill="var(--dv-metal)" {...tinta} strokeWidth="3" />
  <path d="M6.5 3.5H21.5L24 6H7L4.5 8.5V23L3.5 22.5V6.5Z" fill="var(--dv-metal-luz)" />
  <path d="M4 23.5L6.5 22H21.5L24 23.5L21.5 26.5H6.5Z" fill="var(--dv-metal-sombra)" />
  <path d="M8.5 8.5H19.5V21.5H8.5Z" fill="var(--dv-chassi-face)" {...tinta} strokeWidth="2.5" />
</svg>

/** Rasgo do bloco que não aguenta: miolo escuro e a borda branca do material. */
export const Rasgo = () => <svg className="dv-carga-rasgo" viewBox="0 0 66 82" aria-hidden>
  <path d="M3 79L12 65L11 62L18 56L17 52L24 46L26 40L31 39L33 30L39 27L40 21L46 18L48 12L55 9L62 10L58 15L63 20L59 25L62 32L55 37L57 44L49 49L50 56L41 59L40 67L31 68L27 75L19 73Z" fill="var(--dv-tinta)" {...tinta} strokeWidth="2" />
  <path d="M3 79L12 65L11 62L18 56L17 52L24 46L26 40L31 39L33 30L39 27L40 21L46 18L48 12L55 9L51 17L53 20L45 25L46 30L39 34L40 39L33 43L32 49L26 52L27 57L20 61L19 68Z" fill="var(--dv-folha-luz)" {...tinta} strokeWidth="1.75" />
</svg>
