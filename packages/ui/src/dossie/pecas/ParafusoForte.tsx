/** Parafuso das folhas: tinta grossa, cabeça em três tons e fenda. Bom a partir de 14 px; abaixo disso, `Parafuso`. */
export function ParafusoForte({ tipo = 'cruz', tamanho = 18, giro = 0, className = '' }:
  { tipo?: 'cruz' | 'fenda' | 'liso'; tamanho?: number; giro?: number; className?: string }) {
  return <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className={`dv-parafuso ${className}`} aria-hidden>
    <circle cx="12" cy="12" r="12" fill="var(--dv-tinta)" />
    <circle cx="12" cy="12" r="8.8" fill="var(--dv-metal-sombra)" />
    <path d="M3.4 13.6A8.8 8.8 0 1 1 20.6 13.6A9.6 9.6 0 0 0 3.4 13.6Z" fill="var(--dv-metal)" />
    <path d="M4.6 10.4A7.7 7.7 0 0 1 14 4.6L13.3 7A5.4 5.4 0 0 0 7 11Z" fill="var(--dv-metal-luz)" />
    <g transform={`rotate(${giro} 12 12)`} fill="var(--dv-tinta)">
      {tipo === 'cruz' && <path d="M10.6 6.4H13.4V10.6H17.6V13.4H13.4V17.6H10.6V13.4H6.4V10.6H10.6Z" />}
      {tipo === 'fenda' && <path d="M5.6 10.5H18.4V13.5H5.6Z" />}
    </g>
  </svg>
}
