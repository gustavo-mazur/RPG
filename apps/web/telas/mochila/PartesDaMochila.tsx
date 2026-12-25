'use client'
import { useState, type ReactNode } from 'react'
import type { Sheet } from '@rpg/schemas'
import { EstojoDeCarga } from '@rpg/ui/src/dossie'
import { carga } from '../../traducao/mochila'
import { Edicoes } from './Edicoes'
import { EmUso } from './EmUso'
import { Implantes } from './Implantes'
import { Itens } from './Itens'
import { Proficiencias } from './Proficiencias'
import { SobreOItem } from './SobreOItem'
import type { EmEdicao } from './useEdicao'
import './mochila.css'

/** A carga, os itens, o que está em uso, os implantes e as proficiências, com os popups. Serve à aba e à etapa da criação. */
export function PartesDaMochila({ ficha, edicao, children }: { ficha: Sheet; edicao: EmEdicao; /** Fica embaixo da carga. */ children?: ReactNode }) {
  const [vendo, ver] = useState<string | null>(null)
  const { itens, limite } = carga(ficha)
  return <>
    <div className="mochila">
      <div className="mochila-lado">
        <EstojoDeCarga itens={itens} limite={limite} escolhido={vendo} aoEscolher={ver} />
        {children}
        <Proficiencias ficha={ficha} aoEditar={edicao.editarProficiencias} />
      </div>
      <Itens ficha={ficha} vendo={vendo} aoVer={ver} aoCriar={preparado => edicao.novoItem({ prepared: preparado })} />
      <Implantes ficha={ficha} edicao={edicao} />
      <EmUso ficha={ficha} aoCriar={edicao.novoItem} aoVer={ver} />
    </div>
    <SobreOItem ficha={ficha} id={vendo} aoFechar={() => ver(null)} aoEditar={id => { ver(null); edicao.editarItem(id) }} />
    <Edicoes ficha={ficha} edicao={edicao} />
  </>
}
