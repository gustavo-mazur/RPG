'use client'

import { Segmentos } from '../botoes/Segmentos'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { CAMPO, PLACA } from './formas'
import type { AoMudar, Tecnica } from './tipos'

/** O que a folha não desenhou: descrição, resolução, dano e técnica complexa. */
export function Ficha({ tecnica, resolucoes, nota, disabled, aoMudar }: {
  tecnica: Tecnica
  resolucoes: readonly { id: string; nome: string }[]
  /** Como o teste é resolvido, já escrito. */
  nota?: string
  disabled: boolean
  aoMudar: AoMudar
}) {
  const placa = <><Moldura desenho={PLACA} /><ParafusoForte tipo="liso" tamanho={14} /><ParafusoForte tipo="liso" tamanho={14} /></>
  return <fieldset className="dv-nativo dv-bancada-ficha" disabled={disabled}>
    <legend className="dv-oculto">Descrição e resolução</legend>
    <label className="dv-bancada-campo dv-bancada-descricao">
      {placa}
      <span>Descrição</span>
      <span className="dv-bancada-rasgo"><Moldura desenho={CAMPO} />
        <textarea rows={2} maxLength={1000} value={tecnica.descricao} placeholder="O que acontece quando você usa?" onChange={e => aoMudar({ descricao: e.target.value })} />
      </span>
    </label>
    <div className="dv-bancada-campo dv-bancada-resolucao">
      {placa}
      <span aria-hidden>Resolução</span>
      <Segmentos rotulo="Resolução" opcoes={resolucoes} valor={tecnica.resolucao} disabled={disabled} aoMudar={resolucao => aoMudar({ resolucao })} />
      {nota && <p>{nota}</p>}
    </div>
    <div className="dv-bancada-campo dv-bancada-dano">
      {placa}
      <label><span>Dano</span><span className="dv-bancada-rasgo"><Moldura desenho={CAMPO} /><input type="text" maxLength={120} value={tecnica.dano} placeholder="Nenhum" onChange={e => aoMudar({ dano: e.target.value })} /></span></label>
      <label className="dv-bancada-marca"><input type="checkbox" checked={tecnica.complexa} onChange={e => aoMudar({ complexa: e.target.checked })} /><span>Técnica complexa</span></label>
    </div>
  </fieldset>
}
