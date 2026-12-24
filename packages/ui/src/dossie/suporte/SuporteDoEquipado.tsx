'use client'

import { Defesa } from '../identidade/Defesa'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Bracos, Presilha } from './Ferragens'
import { CHASSI, RODAPE } from './formas'
import { Lugar, type AcoesDoLugar } from './Lugar'
import { textoDasMaos, type LugarEquipado } from './texto'

export type PropsSuporte = AcoesDoLugar & {
  /** Na ordem da grade, dois por linha. Quantos houver: a lista rola dentro da peça. */
  lugares: readonly LugarEquipado[]
  defesa?: number
  /** Aparece na chapa de baixo. A tela calcula; a peça só escreve. */
  maos?: { ocupadas: number; total: number }
  rotulo?: string
}

/** O que está em uso, pendurado em ganchos. Folha 27. Precisa de itens.css e suporte.css. */
export function SuporteDoEquipado({ lugares, defesa, maos, rotulo = 'Em uso', ...acoes }: PropsSuporte) {
  const linha = (lugar: LugarEquipado) => <Lugar key={lugar.id} lugar={lugar} {...acoes} />
  return <section className="dv-suporte" aria-label={rotulo} data-defesa={defesa !== undefined || undefined}>
    <Moldura desenho={CHASSI} />
    <Presilha />
    {lugares.length ? <ul className="dv-suporte-grade">
      {lugares.slice(0, 2).map(linha)}
      {defesa !== undefined && <li className="dv-suporte-banda"><Bracos /><Defesa valor={defesa} /></li>}
      {lugares.slice(2).map(linha)}
    </ul> : <p className="dv-suporte-nada">Nenhum lugar de equipamento.</p>}
    <span className="dv-suporte-rodape">
      <Moldura desenho={RODAPE} />
      <ParafusoForte tipo="liso" tamanho={14} />
      <b>{maos && textoDasMaos(maos)}</b>
      <ParafusoForte tipo="liso" tamanho={14} />
    </span>
  </section>
}
