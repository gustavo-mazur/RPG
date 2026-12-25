import { Moldura } from '../moldura/Moldura'
import { Ilho, Seta } from './Ferragens'
import { TIRA } from './formas'
import type { Pendencia } from './texto'

/** O que está impresso na tira. A tira viva e o pedaço que cai desenham o mesmo papel. */
export function Papel({ p, ilho = true }: { p: Pendencia; ilho?: boolean }) {
  return <>
    <Moldura desenho={TIRA} />
    {ilho && <Ilho />}
    <span className="dv-pendencias-numero" aria-hidden>{p.etapa}</span>
    <span className="dv-pendencias-risco" aria-hidden />
    <span className="dv-pendencias-frase"><span>{p.texto}</span></span>
    <Seta />
  </>
}

/** Borda rasgada, em % da altura. O x é a distância em px da esquerda da tira. */
const DENTES = [[56, 0], [43, 13], [58, 24], [45, 37], [54, 46], [40, 60], [58, 71], [44, 85], [51, 100]] as const
const linha = DENTES.map(([x, y]) => `${x}px ${y}%`)
const CORPO = `polygon(${linha.join(',')},100% 100%,100% 0)`
const TOCO = `polygon(0 0,${linha.join(',')},0 100%)`
const TRACADO = DENTES.map(([x, y]) => `${x - 39},${y}`).join(' ')

/** Um dos dois pedaços do papel rasgado no ilhó, com o contorno da borda. */
export function Pedaco({ p, lado }: { p: Pendencia; lado: 'corpo' | 'toco' }) {
  return <span className="dv-pendencias-pedaco" data-lado={lado} aria-hidden>
    <span className="dv-pendencias-tira" style={{ clipPath: lado === 'corpo' ? CORPO : TOCO }}>
      <Papel p={p} ilho={lado === 'toco'} />
      <span className="dv-pendencias-fios" />
    </span>
    <svg className="dv-pendencias-rasgo" viewBox="0 0 24 100" preserveAspectRatio="none">
      <polyline points={TRACADO} />
    </svg>
  </span>
}
