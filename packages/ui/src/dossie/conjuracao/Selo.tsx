import { arcos } from './arcos'

/**
 * Selo simples: um arco por PE e o sinal da Essência no meio.
 * `motivo` é um caminho de traço em caixa de 24 × 24, o mesmo que a `CaixaDeDados` recebe.
 * A cor é a do texto em volta. Sem `titulo`, é só desenho: o custo precisa estar escrito por perto.
 */
export function Selo({ custo, motivo, tamanho = 107, titulo, className = '' }: {
  /** Custo em PE, de 1 a 12. Nulo desenha o anel tracejado. */
  custo: number | null
  motivo: string
  tamanho?: number | string
  titulo?: string
  className?: string
}) {
  return <svg viewBox="-50 -50 100 100" width={tamanho} height={tamanho} className={`dv-selo ${className}`} fill="none" stroke="currentColor"
    focusable="false" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
    {custo === null ? <circle r="44" strokeWidth="4.5" strokeDasharray="13.8 9.24" /> : arcos(custo).map((d, i) => <path key={i} d={d} strokeWidth="6" />)}
    <path d={motivo} transform="scale(2.8) translate(-12 -12)" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
