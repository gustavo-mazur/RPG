'use client'
import { useState } from 'react'
import { Botao, EstojoDeCarga } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { carga } from '../../traducao/mochila'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Dinheiro } from './Dinheiro'
import { Edicoes } from './Edicoes'
import { EmUso } from './EmUso'
import { Implantes } from './Implantes'
import { Itens } from './Itens'
import { Proficiencias } from './Proficiencias'
import { SobreOItem } from './SobreOItem'
import { useEdicao } from './useEdicao'
import './mochila.css'

/** A Mochila: a carga, os itens, o que está em uso, os implantes e as proficiências. O dinheiro abre em popup. */
export function Mochila() {
  const { estado } = useFichaAberta()
  const edicao = useEdicao()
  const [vendo, ver] = useState<string | null>(null)
  const ficha = estado.ficha!, { itens, limite } = carga(ficha)
  return <MesaDaFicha titulo="Mochila" acoes={estado.situacao !== 'conflito' && <>
    <Dinheiro />
    <Botao onClick={edicao.editarCapacidade}>{`Capacidade: ${limite === null ? 'pendente' : limite.toLocaleString('pt-BR')}`}</Botao>
    <Botao onClick={edicao.editarAjustes}>{`Ajustes da mesa (${ficha.adjustments.length + (ficha.defenseModifier ? 1 : 0)})`}</Botao>
  </>}>
    <div className="mochila">
      <div className="mochila-lado">
        <EstojoDeCarga itens={itens} limite={limite} escolhido={vendo} aoEscolher={ver} />
        <Proficiencias ficha={ficha} aoEditar={edicao.editarProficiencias} />
      </div>
      <Itens ficha={ficha} vendo={vendo} aoVer={ver} aoCriar={preparado => edicao.novoItem({ prepared: preparado })} />
      <Implantes ficha={ficha} edicao={edicao} />
      <EmUso ficha={ficha} aoCriar={edicao.novoItem} />
    </div>
    <SobreOItem ficha={ficha} id={vendo} aoFechar={() => ver(null)} aoEditar={id => { ver(null); edicao.editarItem(id) }} />
    <Edicoes ficha={ficha} edicao={edicao} />
  </MesaDaFicha>
}
