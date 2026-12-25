'use client'

import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Gancho } from './Ferragens'
import { CARTAO } from './formas'
import { Pedaco } from './Papel'
import type { Pendencia } from './texto'
import { Tira } from './Tira'

const nada = () => {}

/** Os estados de uma tira, parados, como nas amostras da folha 34. Para a vitrine. */
export function AmostraDaTira({ p, estado }: { p: Pendencia; estado: 'pendente' | 'cima' | 'foco' | 'resolvida' }) {
  return <div className="dv-pendencias-amostra" data-amostra={estado}>
    <Moldura desenho={CARTAO} />
    {['se', 'sd', 'ie', 'id'].map(c => <ParafusoForte key={c} className={`dv-pendencias-canto-${c}`} tipo="liso" tamanho={14} />)}
    {estado === 'resolvida'
      ? <div className="dv-pendencias-caida"><Gancho solto /><Pedaco p={p} lado="corpo" /></div>
      : <ul className="dv-pendencias-solta">
        <Tira linha={{ p, estado: 'viva', atraso: 0 }} recolhe={false} aoEscolher={nada} aoFim={nada} estado={estado === 'pendente' ? undefined : estado} />
      </ul>}
  </div>
}
