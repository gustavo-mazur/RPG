/** Ponta do bico, presa ao aro. Entra antes da placa e é onde o encaixe dela encosta. */
export function Ponta() {
  return <g className="dv-roda-bico-giro" aria-hidden pointerEvents="none">
    <g className="dv-roda-bico">
      <path fill="var(--dv-metal)" d="M340 0L368 -27H396V27H368Z" />
      <path fill="var(--dv-metal-luz)" d="M340 0L368 -27H396V-12H366Z" />
      <path fill="var(--dv-metal-sombra)" d="M340 0L366 11H396V27H368Z" />
      <path fill="none" stroke="var(--dv-tinta)" strokeWidth="8" strokeLinejoin="round" d="M340 0L368 -27H396V27H368Z" />
    </g>
  </g>
}

/** Encaixe com dois parafusos, que viaja com a placa. */
export function Encaixe() {
  return <svg className="dv-roda-encaixe" viewBox="0 0 42 30" width="42" height="30" aria-hidden>
    <path fill="var(--dv-tinta)" d="M0 0H39L42 3V27L39 30H0Z" />
    <path fill="var(--dv-metal)" d="M0 4H38V26H0Z" />
    <path fill="var(--dv-metal-luz)" d="M0 4H38V10H0Z" />
    <path fill="var(--dv-metal-sombra)" d="M0 20H38V26H0Z" />
    {[18, 33].map(x => <g key={x}>
      <circle cx={x} cy="15" r="6.4" fill="var(--dv-tinta)" />
      <circle cx={x} cy="15" r="4.4" fill="var(--dv-metal-sombra)" />
      <circle cx={x - .6} cy="14.2" r="3.2" fill="var(--dv-metal-luz)" />
      <path stroke="var(--dv-tinta)" strokeWidth="1.8" d={`M${x - 4} 18L${x + 4} 12`} />
    </g>)}
  </svg>
}
