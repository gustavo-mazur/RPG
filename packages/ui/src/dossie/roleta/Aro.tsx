import { memo } from 'react'
import { DENTES, FACE_DOS_DENTES } from './formas'

const TINTA = { stroke: 'var(--dv-tinta)', strokeLinejoin: 'round' } as const

/** Parafuso das ferragens: cabeça em três tons e fenda. */
const parafuso = (x: number, y: number, giro: number) => <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
  <circle r="16" fill="var(--dv-metal-sombra)" {...TINTA} strokeWidth="7" />
  <circle cy="-2.5" r="9.5" fill="var(--dv-metal)" />
  <path d="M-9 -4A10 10 0 0 1 3 -11" fill="none" stroke="var(--dv-metal-luz)" strokeWidth="5" />
  <path d="M-11 0H11" stroke="var(--dv-tinta)" strokeWidth="5" transform={`rotate(${giro})`} />
</g>

/** Sulco no mostrador: borda de tinta, violeta no fundo, sombra em cima e luz no lábio de baixo. */
const sulco = (d: string, cor = 'var(--dv-magia)') => <g key={d} fill="none">
  <path d={d} stroke="var(--dv-chassi-aresta)" strokeWidth="21" transform="translate(0 3)" />
  <path d={d} stroke="var(--dv-tinta)" strokeWidth="21" />
  <path d={d} stroke={cor} strokeWidth="12" />
  <path d={d} stroke="var(--dv-tinta)" strokeWidth="3" transform="translate(0 -5)" />
</g>
const anel = (r: number) => `M${500 - r} 500A${r} ${r} 0 1 1 ${500 + r} 500A${r} ${r} 0 1 1 ${500 - r} 500`
/** Arco de cima à esquerda (luz) ou de baixo à direita (sombra). */
const arco = (r: number, de: number, ate: number) => {
  const p = (g: number) => `${(500 + r * Math.sin(g * Math.PI / 180)).toFixed(1)} ${(500 - r * Math.cos(g * Math.PI / 180)).toFixed(1)}`
  return `M${p(de)}A${r} ${r} 0 0 1 ${p(ate)}`
}

/** Carcaça dentada com espessura, aro de metal em planos e mostrador com sulcos. */
export const Carcaca = memo(function Carcaca() {
  return <svg className="dv-roleta-desenho" viewBox="0 0 1000 1000" aria-hidden>
    {/* Luz de cima: o chanfro clareia no alto e a face nunca escurece embaixo. Faixas de borda dura. */}
    <defs>{[['dv-roleta-chanfro', 'luz', 'sombra'], ['dv-roleta-face', 'luz', '']].map(([id, alto, baixo]) =>
      <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="986">
        <stop offset=".3" stopColor={`var(--dv-metal-${alto})`} />
        <stop offset=".3" stopColor="var(--dv-metal)" /><stop offset=".7" stopColor="var(--dv-metal)" />
        <stop offset=".7" stopColor={baixo ? `var(--dv-metal-${baixo})` : 'var(--dv-metal)'} />
      </linearGradient>)}</defs>
    <path d={DENTES} fill="var(--dv-tinta)" {...TINTA} strokeWidth="8" transform="translate(0 8)" />
    <path d={DENTES} fill="url(#dv-roleta-chanfro)" {...TINTA} strokeWidth="8" />
    <path d={FACE_DOS_DENTES} fill="url(#dv-roleta-face)" />
    <circle cx="500" cy="500" r="446" fill="var(--dv-metal-sombra)" {...TINTA} strokeWidth="4" />
    <circle cx="500" cy="503" r="436" fill="var(--dv-metal)" />
    <circle cx="500" cy="500" r="422" fill="var(--dv-chassi-fundo)" {...TINTA} strokeWidth="10" />
    <circle cx="500" cy="507" r="410" fill="var(--dv-chassi)" />
    {sulco(anel(384))}
    {sulco(anel(312))}
    {sulco('M330 330L394 394M670 330L606 394M330 670L394 606M670 670L606 606M92 500H264M736 500H908')}
    {sulco(anel(236), 'var(--dv-magia-claro)')}
    {sulco(anel(162))}
  </svg>
})

/** Presilhas dos lados e a garra de baixo, que segura a placa. */
export const Ferragens = memo(function Ferragens() {
  return <svg className="dv-roleta-desenho dv-roleta-ferragens" viewBox="0 0 1000 1000" aria-hidden>
    {[[0, 1], [1000, -1]].map(([x, s]) => <g key={x} transform={`translate(${x} 0) scale(${s} 1)`}>
      <path d="M18 424H62L78 440V576L62 592H18L6 578V438Z" fill="var(--dv-tinta)" transform="translate(0 8)" />
      <path d="M18 424H62L78 440V576L62 592H18L6 578V438Z" fill="var(--dv-metal)" {...TINTA} strokeWidth="10" />
      <path d="M13 439L21 431H59L70 442" fill="none" stroke="var(--dv-metal-luz)" strokeWidth="9" />
      <path d="M11 567L21 585H59L73 571V560L58 574H22Z" fill="var(--dv-metal-sombra)" {...TINTA} strokeWidth="3" />
      {parafuso(40, 468, -40 * s)}{parafuso(40, 540, 35 * s)}
    </g>)}
    <path d="M404 940H596L614 956V988L598 1002H402L386 988V956Z" fill="var(--dv-tinta)" transform="translate(0 8)" />
    <path d="M404 940H596L614 956V988L598 1002H402L386 988V956Z" fill="var(--dv-metal)" {...TINTA} strokeWidth="10" />
    <path d="M394 958L408 948H592L606 958" fill="none" stroke="var(--dv-metal-luz)" strokeWidth="9" />
    <path d="M393 984L405 995H595L607 984V978L592 986H408L393 978Z" fill="var(--dv-metal-sombra)" {...TINTA} strokeWidth="3" />
    {parafuso(424, 970, 30)}{parafuso(576, 970, -55)}
  </svg>
})

const GIROS = [0, 60, 120, 180, 240, 300]

/** Engaste do sinal no meio. Aberto mostra o sinal da Essência; fechado cobre tudo com as lâminas. */
export function Iris({ motivo }: { motivo?: string }) {
  const furo = motivo ? 58 : 14
  return <svg className="dv-roleta-desenho" viewBox="0 0 1000 1000" aria-hidden>
    <g transform="translate(500 500)" {...TINTA}>
      <circle cy="7" r="86" fill="var(--dv-tinta)" strokeWidth="8" />
      <circle r="86" fill="var(--dv-metal)" strokeWidth="8" />
      {GIROS.map(a => <path key={a} transform={`rotate(${a})`} strokeWidth="4" fill={`var(--dv-metal${a % 120 ? '-sombra' : '-luz'})`}
        d={motivo ? 'M0 -58L50 -29L72 -34A80 80 0 0 0 28 -75Z' : 'M0 -14L12 -7L72 -34A80 80 0 0 0 28 -75Z'} />)}
      <circle r={furo} fill="var(--dv-chassi-fundo)" strokeWidth="7" />
      {motivo && <>
        <circle cy="4" r={furo - 7} fill="var(--dv-chassi)" stroke="none" />
        <path d={motivo} transform="scale(4.4) translate(-12 -12)" fill="none" stroke="var(--dv-magia-claro)" strokeWidth="2.3" strokeLinecap="round" />
      </>}
    </g>
  </svg>
}
