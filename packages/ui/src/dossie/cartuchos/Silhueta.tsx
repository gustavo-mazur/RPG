// O desenho do cartucho: corpo, contatos, pinos e berço. Tudo enfeite; o texto fica por cima, em HTML.
import { berco, chanfrar, CONTATO, encolher, pontos, silhueta, type TipoDeCartucho } from './formas'

type Medidas = { tipo: TipoDeCartucho; h: number; w: number }
const Chapa = ({ p, cor, className }: { p: ReturnType<typeof silhueta>; cor?: string; className?: string }) =>
  <polygon points={pontos(p)} fill={cor} className={className} />

/** Rebite em três tons: tinta grossa, cabeça de metal com luz em cima e o miolo. */
function Rebite({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill="var(--dv-tinta)" />
    <circle cx={x} cy={y} r={r * .62} fill="var(--dv-metal-sombra)" />
    <circle cx={x - r * .1} cy={y - r * .14} r={r * .46} fill="var(--dv-metal-luz)" />
    <circle cx={x} cy={y} r={r * .2} fill="var(--dv-tinta)" />
  </g>
}

/** Os dois contatos de metal na boca de baixo, soltos um do outro. */
const Contatos = ({ h, w }: { h: number; w: number }) => <g>{[-36.5, 5.5].map((d, i) => {
  const x = w / 2 + d, y = h - 11, a = CONTATO + 11
  return <g key={d} className={`dv-cartuchos-contato dv-cartuchos-contato-${i ? 'd' : 'e'}`}>
    <rect x={x} y={y} width="31" height={a} rx="4" fill="var(--dv-tinta)" />
    <rect x={x + 3.5} y={y + 3.5} width="24" height={a - 7} rx="1.5" fill="var(--dv-metal)" />
    <path d={`M${x + 3.5} ${y + 3.5}h24v5h-24Z`} fill="var(--dv-metal-luz)" />
    <path d={`M${x + 3.5} ${y + a - 8}h24v4.5h-24Z`} fill="var(--dv-metal-sombra)" />
  </g>
})}</g>

export function Corpo({ tipo, h, w, vaga = false }: Medidas & { vaga?: boolean }) {
  const fora = silhueta(tipo, h, w), aro = encolher(fora, 3.8), risco = encolher(fora, 7.6)
  const plano = encolher(fora, 8.8), boca = encolher(fora, 12.4), face = encolher(fora, 15.6)
  return <svg viewBox={`0 0 ${w} ${h + CONTATO}`} className="dv-cartuchos-desenho" aria-hidden focusable="false">
    <Chapa p={encolher(fora, -7)} cor="none" className="dv-cartuchos-anel-fora" />
    <Chapa p={encolher(fora, -3.5)} cor="none" className="dv-cartuchos-anel" />
    <g className="dv-cartuchos-espessura"><Chapa p={fora.map(([x, y]) => [x, y + 6])} cor="var(--dv-tinta)" /></g>
    <Chapa p={fora} cor="var(--dv-tinta)" />
    <Chapa p={aro} cor="var(--dv-metal-sombra)" />
    <Chapa p={chanfrar(aro, 0, 3.6)} cor="var(--dv-metal-luz)" />
    <Chapa p={risco} cor="var(--dv-trilho-sombra)" />
    <Chapa p={plano} cor="var(--dv-metal)" />
    <Chapa p={boca} cor="var(--dv-tinta)" />
    <Chapa p={face} cor={vaga ? 'var(--dv-chassi-fundo)' : undefined} className={vaga ? undefined : 'dv-cartuchos-fio'} />
    {vaga
      ? <>
        <Chapa p={encolher(fora, 19)} cor="none" className="dv-cartuchos-filete" />
        <polygon points={pontos(encolher(fora, 27))} className="dv-cartuchos-tracejado" />
        <path d={`M${w / 2 - 6.5} ${h / 2 - 21}h13v14.5h14.5v13h-14.5v14.5h-13v-14.5h-14.5v-13h14.5Z`} fill="var(--dv-folha)" />
      </>
      : <>
        <Chapa p={chanfrar(face, 2.5, 0)} className="dv-cartuchos-face" />
        <Chapa p={encolher(fora, 19)} cor="none" className="dv-cartuchos-filete dv-cartuchos-filete-escolhido" />
        <Rebite x={25} y={h * .46} r={6.5} />
        <Rebite x={w - 25} y={h * .46} r={6.5} />
      </>}
    <Contatos h={h} w={w} />
  </svg>
}

/** Os pinos e os soquetes ficam parados no encaixe; o cartucho sobe e os descobre. */
export const Pinos = ({ h, w }: { h: number; w: number }) =>
  <svg viewBox={`0 0 ${w} ${h + CONTATO}`} className="dv-cartuchos-desenho dv-cartuchos-pinos" aria-hidden focusable="false">
    {[-21, 21].map(d => {
      const x = w / 2 + d
      return <g key={d}>
        <rect x={x - 14} y={h + 2} width="28" height="13" rx="2" fill="var(--dv-tinta)" />
        <path d={`M${x - 10.5} ${h + 10}h21v2.5h-21Z`} fill="var(--dv-trilho)" />
        <path d={`M${x - 10} ${h - 40}h20v${48}h-20Z`} fill="var(--dv-tinta)" />
        <path d={`M${x - 6.5} ${h - 38}h13v44h-13Z`} fill="var(--dv-metal)" />
        <path d={`M${x - 6.5} ${h - 38}h4.5v44h-4.5Z`} fill="var(--dv-metal-luz)" />
        <path d={`M${x + 2.5} ${h - 38}h4v44h-4Z`} fill="var(--dv-metal-sombra)" />
      </g>
    })}
  </svg>

/** Berço: viewBox 40 mais largo que o cartucho, que encaixa a 20 da esquerda e 8 do alto. */
export function Berco({ h, w }: { h: number; w: number }) {
  const s = 176 - h, b = w + 40, d = berco(b, s)
  return <svg viewBox={`0 0 ${b} ${h + 52}`} className="dv-cartuchos-berco" aria-hidden focusable="false">
    <g strokeLinejoin="round">
      <path d={d.fora} transform="translate(0 4)" fill="var(--dv-tinta)" stroke="var(--dv-tinta)" strokeWidth="4" />
      <path d={d.fora} fill="var(--dv-metal)" />
      <path d={d.lados} fill="var(--dv-metal-sombra)" />
      <path d={d.sombra} fill="var(--dv-metal-sombra)" />
      <path d={d.luz} fill="none" stroke="var(--dv-metal-luz)" strokeWidth="3.5" />
      <path d={d.fundo} fill="var(--dv-tinta)" stroke="var(--dv-tinta)" strokeWidth="3" />
      <path d={d.boca} fill="none" stroke="var(--dv-tinta)" strokeWidth="3" />
      <path d={d.fora} fill="none" stroke="var(--dv-tinta)" strokeWidth="4.5" />
    </g>
    <Rebite x={15} y={198 - s} r={8} /><Rebite x={b - 15} y={198 - s} r={8} />
  </svg>
}
