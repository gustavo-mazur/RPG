'use client'
import { useState } from 'react'
import { grade } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { BotaoPlaca, Busca, GrupoDaRolagem, Janela, OpcoesDaRolagem, ProntosDaRolagem, Seletor } from '@rpg/ui/src/dossie'
import type { RolagemEmConjunto } from '../../rede/rolagens'
import { nomeDaPericia, type PedidoDeRolagem } from '../rolagem/pedido'
import { aVista, gruposDoChamado, LUGARES, type GrupoDoChamado } from './opcoes'

export const chamados = (c: RolagemEmConjunto) => c.characters.map(p => ({ id: p.characterId, nome: p.name, cor: p.color, pronto: p.ready }))

type Props = { s: Sheet; conjunto: RolagemEmConjunto | null; aberta: boolean; aoPreparar: (pedido: PedidoDeRolagem) => void; aoFechar: () => void }

/** O mestre chamou: quem vai rolar e o que preparar. Fechar não recusa; a faixa traz de volta. */
export function JanelaDoChamado({ s, conjunto, aberta, aoPreparar, aoFechar }: Props) {
  const [escolha, escolher] = useState<{ grupo: GrupoDoChamado['id']; item: string | null; busca: string }>({ grupo: 'pericias', item: null, busca: '' })
  const grupos = gruposDoChamado(s), grupo = grupos.find(g => g.id === escolha.grupo) ?? grupos[0], livre = grupo.id === 'livre'
  const { itens, sobram } = aVista(grupo, escolha.busca)
  const pericia = conjunto?.skill, escolhido = livre ? itens[0] : itens.find(i => i.id === escolha.item)
  const pedido: PedidoDeRolagem | undefined = pericia ? { tipo: 'pericia', id: pericia } : escolhido?.pedido
  return <Janela aberta={aberta && !!conjunto} titulo="O mestre chamou uma rolagem em conjunto" aoFechar={aoFechar} acoes={<>
    <BotaoPlaca tom="escuro" disabled={!pedido} onClick={() => pedido && aoPreparar(pedido)}>Preparar</BotaoPlaca>
    <BotaoPlaca onClick={aoFechar}>Agora não</BotaoPlaca>
  </>}>
    {conjunto && <div className="conjunto-chamado">
      {pericia ? <p className="conjunto-pericia"><b>{nomeDaPericia(pericia)}</b><span>{grade(s, pericia) ? 'Grau ' + grade(s, pericia) : 'Sem treino'}</span></p>
        : <GrupoDaRolagem titulo="Escolha o seu teste">
          <Seletor compacto rotulo="O que rolar" valor={grupo.id} opcoes={grupos.map(({ id, nome }) => ({ id, nome }))} aoMudar={id => escolher({ grupo: id, item: null, busca: '' })} />
          {livre ? <p>Você escolhe os dados no painel.</p> : <>
            {grupo.itens.length > LUGARES && <Busca rotulo={'Buscar em ' + grupo.nome.toLowerCase()} valor={escolha.busca} aoMudar={busca => escolher(e => ({ ...e, busca }))} />}
            <OpcoesDaRolagem rotulo={grupo.nome} opcoes={itens} valor={escolhido?.id ?? null} aoMudar={item => escolher(e => ({ ...e, item }))} />
            <p role="status">{!itens.length ? 'Nada com esse nome.' : sobram ? `Mais ${sobram} pela busca.` : ''}</p>
          </>}
        </GrupoDaRolagem>}
      <GrupoDaRolagem titulo="Quem foi chamado"><ProntosDaRolagem pessoas={chamados(conjunto)} /></GrupoDaRolagem>
    </div>}
  </Janela>
}
