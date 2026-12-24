import { Miolo, Pontos, resumo } from './Disco'
import { ASPECTOS, type Valores } from './formas'

/** Roda só de leitura, para listas e cartões. Sem nomes; o leitor de tela ouve os valores. */
export function RodaPequena({ valores, limite = 2, tamanho = 96, className = '' }:
  { valores: Valores; limite?: number; tamanho?: number; className?: string }) {
  return <svg className={`dv-roda-cores dv-roda-mini ${className}`} viewBox="-380 -380 760 784"
    width={tamanho} height={tamanho * 784 / 760} role="img" aria-label={`Roda de aspectos: ${resumo(valores)}`}>
    {/* Sem nomes, os setores crescem até perto do aro; o traço engrossa para sobreviver ao tamanho. */}
    <circle r="378" cy="24" fill="var(--dv-tinta)" />
    <circle r="378" fill="var(--dv-tinta)" />
    <circle r="360" fill="var(--dv-metal-sombra)" />
    <circle r="355" cy="-4" fill="var(--dv-metal)" />
    <circle r="338" fill="var(--dv-tinta)" />
    <circle r="320" fill="var(--dv-folha)" />
    <g transform="scale(1.19)">
      {ASPECTOS.map(([id], i) => <Pontos key={id} i={i} aspecto={id} valor={valores[id]} limite={limite} vao={16} />)}
      <Miolo />
    </g>
  </svg>
}
