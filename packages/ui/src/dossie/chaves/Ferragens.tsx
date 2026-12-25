// Metais da folha 39: a presilha lateral dos painéis e o desenho dos símbolos do cabeçalho e das janelas.
const Rebite = ({ x, y }: { x: number; y: number }) => <g>
  <circle cx={x} cy={y} r="5" fill="var(--dv-tinta)" stroke="none" />
  <circle cx={x} cy={y} r="2.8" fill="var(--dv-metal-sombra)" stroke="none" />
  <circle cx={x - .8} cy={y - .9} r="1.5" fill="var(--dv-metal-luz)" stroke="none" />
</g>

export const Trava = ({ lado }: { lado: 'e' | 'd' }) =>
  <svg className="dv-chaves-trava" data-lado={lado} viewBox="0 0 30 56" aria-hidden stroke="var(--dv-tinta)" strokeLinejoin="round">
    <path fill="var(--dv-metal)" strokeWidth="3.5" d="M6 2H24L28 6V50L24 54H6L2 50V6Z" />
    <path stroke="none" fill="var(--dv-metal-luz)" d="M7 4H23L26 7V10H4V7Z" />
    <path stroke="none" fill="var(--dv-metal-sombra)" d="M4 45H26V49L23 52H7L4 49Z" />
    <Rebite x={15} y={16} /><Rebite x={15} y={39} />
  </svg>

const SIMBOLOS = {
  chave: 'M22 10a19 19 0 1 0 17.6 26H46v8h9v-8h5v8h9v-8l5-7-5-7H39.600A19 19 0 0 0 22 10ZM17 23a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z',
  ficha: 'M14 4H50L66 20V68L62 72H18L14 68ZM22 12V64H58V26H44V12ZM27 33H53V38H27ZM27 43H53V48H27ZM27 53H45V58H27Z',
  pessoa: 'M40 4a16 16 0 1 1 0 32 16 16 0 0 1 0-32ZM22 40H32L40 46L48 40H58L68 52V72H12V52Z',
} as const

export const Simbolo = ({ nome, tamanho }: { nome: keyof typeof SIMBOLOS; tamanho: number }) =>
  <svg viewBox="0 0 80 76" width={tamanho} height={tamanho * .95} fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d={SIMBOLOS[nome]} />
  </svg>

/** Os dois elos do cabeçalho do link. */
export const Elos = () => <svg viewBox="0 0 64 64" width="78" height="78" aria-hidden fill="none" stroke="currentColor" strokeWidth="9">
  <g transform="rotate(-45 32 32)">
    <path d="M27 21H13L4 30V34L13 43H27L36 34V32" />
    <path d="M37 43H51L60 34V30L51 21H37L28 30V32" />
  </g>
</svg>
