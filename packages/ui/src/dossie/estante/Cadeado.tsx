// Ferragem da pasta bloqueada: duas chapas parafusadas e o cadeado entre elas. Tamanho fixo.
import { ParafusoForte } from '../pecas/ParafusoForte'

const TINTA = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' as const }

function Chapa({ x, curta }: { x: number; curta: boolean }) {
  const alto = curta ? 27 : 67
  return <g className="dv-estante-chapa" transform={`translate(${x} 1.5)`}>
    <path d={`M2 0H16L18 2V${alto - 2}L16 ${alto}H2L0 ${alto - 2}V2Z`} fill="var(--dv-metal)" strokeWidth="3" {...TINTA} />
    <path d="M2 2H16V4H4V14H2Z" fill="var(--dv-metal-luz)" />
    <path d={`M2 ${alto - 5}H16V${alto - 2}H2Z`} fill="var(--dv-metal-sombra)" />
    {(curta ? [12] : [12, 53]).map(y => <g key={y} transform={`translate(2 ${y - 7})`}><ParafusoForte tipo="fenda" giro={y > 20 ? -45 : 45} tamanho={14} /></g>)}
  </g>
}

/** `aberto` é a pose de quem está destravando; `texto` diz quanto falta, como "falta 1". */
export function Cadeado({ aberto = false, texto }: { aberto?: boolean; texto?: string }) {
  const arco = 'M30 40V19a13 13 0 0 1 26 0v25'
  return <svg viewBox="0 0 86 70" width="86" height="70" className="dv-estante-cadeado" data-aberto={aberto || undefined} aria-hidden overflow="visible">
    <Chapa x={1} curta={aberto} /><Chapa x={67} curta={aberto} />
    <g className="dv-estante-queda"><g transform={aberto ? 'translate(2 8) rotate(-18 43 40)' : undefined}>
      <g transform={aberto ? 'translate(0 -10)' : undefined}><g className="dv-estante-arco" fill="none">
        <path d={aberto ? 'M30 33V19a13 13 0 0 1 26 0v25' : arco} stroke="var(--dv-tinta)" strokeWidth="12" />
        <path d={aberto ? 'M30 31.5V19a13 13 0 0 1 26 0v25' : arco} stroke="var(--dv-metal)" strokeWidth="6" />
        <path d="M28.5 25V19A14.5 14.5 0 0 1 42 4.6" stroke="var(--dv-metal-luz)" strokeWidth="2.5" />
      </g></g>
      <path d="M22 29H64L69 34V58L64 63H22L17 58V34Z" fill="var(--dv-metal)" strokeWidth="3.5" {...TINTA} />
      <path d="M22.5 31H63.5L66 33.5H22L20 35.5V55L19 54V34.5Z" fill="var(--dv-metal-luz)" />
      <path d="M19 55H67V57.5L63.5 61H22.5L19 57.5Z" fill="var(--dv-metal-sombra)" />
      {texto ? <text x="43" y="52.5" textAnchor="middle" className="dv-estante-curto">{texto}</text>
        : <path d="M43 39a5 5 0 0 1 2.5 9.3L47 56H39L40.5 48.3A5 5 0 0 1 43 39Z" fill="var(--dv-tinta)" />}
    </g></g>
  </svg>
}
