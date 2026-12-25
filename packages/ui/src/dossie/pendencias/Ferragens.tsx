// Metal e desenhos do quadro: grampo, gancho, plaquinha da seta e os ícones da folha 34.

const tinta = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }

/** Grampo de cima: a chapa parafusada e a barra que morde a folha. Coordenadas da folha (283..605 × 48..133). */
export function Grampo() {
  return <svg className="dv-pendencias-grampo" viewBox="-3 -3 328 91" aria-hidden>
    <g {...tinta} strokeWidth="6">
      <path fill="var(--dv-metal)" d="M36 0H286L305 16V62H17V16Z" />
      <path fill="var(--dv-metal)" d="M7 52H315L322 59V78L315 85H7L0 78V59Z" />
    </g>
    <path fill="var(--dv-metal-luz)" d="M37 3H285L297 13H25ZM8 55H314L319 60H3Z" />
    <path fill="var(--dv-metal-sombra)" d="M20 42H302V49H20ZM3 74H319V77L314 82H8L3 77Z" />
    <path fill="var(--dv-trilho)" d="M20 45H302V49H20Z" />
    {[46, 277].map(x => <g key={x}>
      <circle cx={x} cy="28" r="12" fill="var(--dv-tinta)" />
      <circle cx={x} cy="28" r="7.5" fill="var(--dv-metal-sombra)" />
      <circle cx={x - 1.5} cy="26.5" r="4.5" fill="var(--dv-metal-luz)" />
    </g>)}
  </svg>
}

// O ilhó fica em (29, 40) a partir do canto da tira; a caixa começa 14 px acima dela.
const PRESO = 'M38 1C38 -8 15 -9 15 8V18C15 30 19 39 29 40'
const SOLTO = 'M20 7C31 2 35 16 27 21V31C27 45 44 44 41 31'

/** Gancho de arame grosso. Preso, sai de trás da borda do papel e entra no ilhó; solto, é um J parafusado. */
export function Gancho({ solto = false }: { solto?: boolean }) {
  const caminho = solto ? SOLTO : PRESO
  return <svg className="dv-pendencias-gancho" viewBox="0 -14 48 62" data-solto={solto || undefined} aria-hidden>
    {solto && <g>
      <circle cx="20" cy="7" r="9.5" fill="var(--dv-metal)" {...tinta} strokeWidth="3" />
      <circle cx="20" cy="7" r="3.6" fill="var(--dv-tinta)" />
    </g>}
    <g fill="none" strokeLinecap="round">
      <path d={caminho} stroke="var(--dv-tinta)" strokeWidth="11.5" />
      <path d={caminho} stroke="var(--dv-metal-sombra)" strokeWidth="6" />
      <path d={caminho} stroke="var(--dv-metal)" strokeWidth="4.4" transform="translate(-.5 -.5)" />
      <path d={caminho} stroke="var(--dv-metal-luz)" strokeWidth="1.8" transform="translate(-1.6 -1.4)" />
    </g>
  </svg>
}

export function Ilho() {
  return <svg className="dv-pendencias-ilho" viewBox="-16 -16 32 32" aria-hidden>
    <circle r="14.5" fill="var(--dv-alerta)" {...tinta} strokeWidth="3" />
    <path fill="none" stroke="var(--dv-folha-luz)" strokeWidth="2" d="M-10 -2A10 10 0 0 1 2 -10" />
    <circle r="7" fill="var(--dv-tinta)" />
  </svg>
}

const SETA = 'M0 14H28V0L53 21L28 42V28H0Z'
export const Seta = () => <svg className="dv-pendencias-seta" viewBox="0 0 53 42" aria-hidden><path fill="currentColor" d={SETA} /></svg>

/** Plaquinha com a seta em duas hastes, escondida atrás da tira. */
export function Plaquinha() {
  return <svg className="dv-pendencias-placa" viewBox="0 0 64 44" aria-hidden>
    {[11, 25].map(y => <g key={y}>
      <path fill="var(--dv-metal)" {...tinta} strokeWidth="2.5" d={`M2 ${y}H28V${y + 8}H2Z`} />
      <path fill="var(--dv-metal-luz)" d={`M3 ${y + 1.5}H27V${y + 3.5}H3Z`} />
    </g>)}
    <path fill="var(--dv-folha)" {...tinta} strokeWidth="3" d="M30 2H56L62 8V36L56 42H30L24 36V8Z" />
    <path fill="var(--dv-folha-luz)" d="M31 4H55L57.5 6.5H28.5Z" />
    <path fill="var(--dv-folha-sombra)" d="M25.5 35H60.5L55.5 40.5H30.5Z" />
    <path fill="var(--dv-tinta)" transform="translate(29 11.5) scale(.5)" d={SETA} />
    {[9, 35].map(y => <circle key={y} cx="56.5" cy={y} r="2.4" fill="var(--dv-metal)" {...tinta} strokeWidth="1.5" />)}
  </svg>
}

export function Prancheta() {
  return <svg className="dv-pendencias-icone" viewBox="0 0 104 112" aria-hidden>
    <path fill="var(--dv-tinta)" d="M14 14H27V9H36C38 -2 57 -2 59 9H68V14H81Q89 14 89 22V100Q89 108 81 108H14Q6 108 6 100V22Q6 14 14 14Z" />
    <circle cx="47.5" cy="9" r="4.5" fill="var(--dv-folha)" />
    <g stroke="var(--dv-folha)" strokeWidth="7" strokeLinecap="round">
      <path d="M26 33H69M25 50H70M25 66H52" />
    </g>
    <path fill="var(--dv-folha)" stroke="var(--dv-tinta)" strokeWidth="5" strokeLinejoin="round" d="M53 105L58 87L89 55Q93 52 97 56L101 60Q104 64 101 68L70 99Z" />
    <path stroke="var(--dv-tinta)" strokeWidth="4" d="M82 63L93 74" />
  </svg>
}

export const Visto = () => <svg className="dv-pendencias-visto" viewBox="0 0 96 80" aria-hidden>
  <path fill="var(--dv-tinta)" {...tinta} strokeWidth="3" d="M2 44L16 30L34 47L80 2L94 16L34 77Z" />
</svg>
