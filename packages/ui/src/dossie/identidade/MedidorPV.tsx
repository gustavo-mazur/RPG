'use client'

import { useRef, type CSSProperties } from 'react'
import { cheio } from '../moldura/contorno'
import { Moldura } from '../moldura/Moldura'
import { CaixaMedidor, Escala, useNivel, type PropsMedidor } from './CaixaMedidor'
import { parte } from './escala'
import { ENCAIXE, ESMALTE } from './formas'

const Gota = () => <svg viewBox="0 0 17 28" width="19" height="31" fill="currentColor" aria-hidden>
  <path d="M8.5 0C10.6 6.4 17 13 17 19.4C17 24.2 13.4 28 8.5 28S0 24.2 0 19.4C0 13 6.4 6.4 8.5 0Z" />
</svg>

/** Rachadura da folha 04: abre na borda de baixo da caixa e sobe até a barra. */
const Rachadura = () => <svg className="dv-rachadura" viewBox="0 0 410 206" preserveAspectRatio="none" aria-hidden>
  <path fill="var(--dv-folha-luz)" d="M14 202L47 168L85 158L115 128L140 96L205 96L257 76L307 73L337 53L357 28L404 0L377 28L362 50L327 86L257 96L219 118L250 120L217 134L202 173L215 176L192 200L172 206Z" />
  <path fill="var(--dv-tinta)" d="M0 206L15 202L67 185L85 160L132 148L155 116L217 112L219 128L192 146L192 168L172 206Z" />
</svg>
/** PV baixo: só um fio de trinca, no mesmo caminho da rachadura. */
const Trinca = () => <svg className="dv-rachadura" viewBox="0 0 410 206" preserveAspectRatio="none" aria-hidden>
  <path fill="var(--dv-tinta)" d="M150 206L168 170L160 158L188 128L182 118L214 92L194 118L200 128L172 158L180 170L170 206Z" />
</svg>

/** Pontos de vida, folha 04. A barra é contínua; as marcas são só escala. */
export function MedidorPV({ baixo = false, ...p }: PropsMedidor & { /** A tela decide o que é PV baixo. */ baixo?: boolean }) {
  const raiz = useRef<HTMLDivElement>(null)
  useNivel(raiz, '.dv-nivel', p.valor, p.maximo)
  const zerado = p.valor <= 0
  return <CaixaMedidor {...p} tipo="pv" nome="PV" icone={<Gota />} detalhe={!zerado && baixo ? 'baixo' : undefined}
    porCima={zerado ? <Rachadura /> : baixo && <Trinca />}>
    <div ref={raiz} className="dv-esmalte" data-baixo={baixo || undefined}>
      <Moldura desenho={ENCAIXE} />
      <span className="dv-canal" style={{ clipPath: cheio(ESMALTE), '--parte': parte(p.valor, p.maximo) } as CSSProperties}>
        <i className="dv-nivel" /><Escala maximo={p.maximo} cabem={20} />
      </span>
    </div>
  </CaixaMedidor>
}
