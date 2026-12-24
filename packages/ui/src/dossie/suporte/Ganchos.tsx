// Os dois ganchos de um lugar, na caixa de 240 × 170 da cena. São duas camadas: a de trás (a volta do gancho,
// que passa por baixo do objeto) e a da frente (braço, beiço e sapata parafusada). O braço gira no pino.

/** x de cada gancho e até onde o braço desce, para cada tipo. */
export const GANCHOS = {
  arma: { x: [72, 180], fim: [74, 74] }, armadura: { x: [82, 158], fim: [72, 72] }, escudo: { x: [62, 178], fim: [72, 72] },
  kit: { x: [70, 170], fim: [74, 74] }, item: { x: [88, 152], fim: [74, 74] },
} as const

const braco = (f: number) => `M-10 18H10V${f - 14}L12.5 ${f - 11}V${f - 5}L7 ${f}H-7L-12.5 ${f - 5}V${f - 11}L-10 ${f - 14}Z`

function Frente({ f }: { f: number }) {
  return <>
    <path className="dv-suporte-traco" fill="var(--dv-metal)" d={braco(f)} />
    <path fill="var(--dv-metal-luz)" d={`M-8 20H-2.5V${f - 13}H-8ZM-10.5 ${f - 10}H10.5V${f - 7.5}H-10.5Z`} />
    <path fill="var(--dv-metal-sombra)" d={`M3.5 20H8V${f - 13}H3.5ZM-10.5 ${f - 6}H10.5L6 ${f - 2}H-6Z`} />
    <path className="dv-suporte-plano" d={`M-10 ${f - 13}H10`} />
  </>
}

const Tras = ({ f }: { f: number }) => <>
  <path className="dv-suporte-traco" fill="var(--dv-trilho-sombra)" d={`M-2 30H18V${f + 2}L11 ${f + 11}H-3L-9 ${f + 4}V${f - 8}H-2Z`} />
  <path fill="var(--dv-trilho)" d={`M12 32H16V${f + 1}L12 ${f + 5}Z`} />
</>

const Sapata = () => <>
  <path className="dv-suporte-traco" fill="var(--dv-metal)" d="M-18 1H18L22 5V25L18 29H-18L-22 25V5Z" />
  <path fill="var(--dv-metal-luz)" d="M-18 3H18L20 5V8H-20V5Z" />
  <path fill="var(--dv-metal-sombra)" d="M-20 22H20V25L18 27H-18L-20 25Z" />
  {[-10, 10].map(c => <g key={c}>
    <circle cx={c} cy="15" r="5.6" fill="var(--dv-tinta)" />
    <circle cx={c} cy="15" r="3.1" fill="var(--dv-metal-sombra)" />
    <circle cx={c - .8} cy="14" r="1.5" fill="var(--dv-metal-luz)" />
  </g>)}
</>

export function Ganchos({ tipo, camada }: { tipo: keyof typeof GANCHOS; camada: 'tras' | 'frente' }) {
  const { x, fim } = GANCHOS[tipo]
  return <svg className="dv-suporte-ganchos" data-camada={camada} viewBox="0 0 240 170" aria-hidden>
    {x.map((cx, i) => <g key={cx} transform={`translate(${cx} 2) scale(.86)`}>
      <g className="dv-suporte-lingueta" data-lado={i ? 'direito' : 'esquerdo'}>
        {camada === 'tras' ? <Tras f={fim[i]!} /> : <Frente f={fim[i]!} />}
      </g>
      {camada === 'frente' && <Sapata />}
    </g>)}
  </svg>
}
