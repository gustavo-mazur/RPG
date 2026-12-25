'use client'
import { useState } from 'react'
import { PastaDeCampanha } from '@rpg/ui/src/dossie'
import { useIr } from '../../app/_rotas/Ir'
import { criarCampanha } from '../../rede/campanhas'
import { useAcao } from '../moldura'

/** Pasta em branco. Criada, ela ganha o nome na capa enquanto a campanha abre com o código do convite. */
export function NovaCampanha() {
  const ir = useIr()
  const { erro, ocupado, fazer } = useAcao()
  const [criada, guardar] = useState<{ id: string; name: string }>()
  return <div id="nova-campanha">{criada
    ? <PastaDeCampanha key="nova" tipo="mestre" titulo={criada.name} personagens={[]} aoAbrir={() => ir({ tela: 'campanha', id: criada.id })} />
    : <PastaDeCampanha key="nova" tipo="nova" criando={!!ocupado} erro={erro || undefined} aoCriar={nome => void fazer('Criando…', async () => {
      const nova = await criarCampanha(nome)
      guardar(nova)
      return { tela: 'campanha', id: nova.id }
    })} />}</div>
}
