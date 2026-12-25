'use client'
import { useState } from 'react'
import type { Item, Sheet } from '@rpg/schemas'
import { JanelaDeEscolha, SuporteDoEquipado } from '@rpg/ui/src/dossie'
import { equipado, opcoesDoLugar, trocarNoLugar } from '../../traducao/mochila'
import { TIPOS_DE_ITEM } from '../../traducao/vocabulario'
import { useTelaDaFicha } from '../ficha/contexto'
import { useAgir } from './useAgir'

/** O que está pendurado, com a Defesa e o dano de cada arma. O lugar vago abre os itens que cabem nele. */
export function EmUso({ ficha, aoCriar }: { ficha: Sheet; aoCriar: (partida: Partial<Item>) => void }) {
  const agir = useAgir()
  const { avisar } = useTelaDaFicha()
  const [escolhido, escolher] = useState<string>()
  const [trocando, trocar] = useState<string | null>(null)
  const { lugares, defesa } = equipado(ficha)
  const nomeDo = (id: string | undefined) => ficha.items.find(x => x.id === id)?.name.trim() || 'Sem nome'
  const lugar = lugares.find(l => l.id === trocando)
  const pedirTroca = (id: string) => {
    const este = lugares.find(l => l.id === id)!
    if (opcoesDoLugar(ficha, id).length) return trocar(id)
    // Nada guardado serve: o vago leva à criação, já em uso.
    if (!este.item) return aoCriar({ kind: TIPOS_DE_ITEM.de(este.tipo), prepared: true, equipped: true })
    avisar('Nenhum outro item guardado cabe neste lugar.')
  }
  return <div className="mochila-uso">
    <SuporteDoEquipado lugares={lugares} defesa={defesa} escolhido={escolhido} aoEscolher={escolher} aoTrocar={pedirTroca}
      aoGuardar={id => { escolher(undefined); void agir('Guardar ' + nomeDo(lugares.find(l => l.id === id)?.item?.id), s => trocarNoLugar(s, id)) }} />
    <JanelaDeEscolha aberta={!!lugar} titulo={lugar ? 'Pôr em uso: ' + lugar.rotulo.toLowerCase() : ''} rotuloBusca="Buscar item"
      opcoes={trocando ? opcoesDoLugar(ficha, trocando) : []} aoFechar={() => trocar(null)}
      aoEscolher={novo => { const id = trocando!; escolher(undefined); void agir('Equipar ' + nomeDo(novo), s => trocarNoLugar(s, id, novo)) }} />
  </div>
}
