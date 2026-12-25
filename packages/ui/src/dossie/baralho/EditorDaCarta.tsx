'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Botao, BotaoMetal } from '../botoes/Botao'
import { Segmentos } from '../botoes/Segmentos'
import type { NomeNaipe } from '../conjuracao/naipes'
import { Moldura } from '../moldura/Moldura'
import { CAMPO, EDITOR, FOCO } from './formas'
import { COMPARTIMENTOS, mudarCusto, nomeDoNaipe, type CartaDoBaralho } from './logica'

export type MudancaDeCarta = Partial<Omit<CartaDoBaralho, 'id'>>

const Caixa = ({ children }: { children: React.ReactNode }) =>
  <span className="dv-baralho-campo"><Moldura desenho={FOCO} className="dv-foco" /><Moldura desenho={CAMPO} />{children}</span>

/** Janela de edição. Cada mudança é avisada na hora, como no resto da ficha. */
export function EditorDaCarta({ carta, dominados, aoMudar, aoExcluir, aoFechar }: {
  carta: CartaDoBaralho
  dominados: readonly NomeNaipe[]
  aoMudar: (mudanca: MudancaDeCarta) => void
  aoExcluir?: () => void
  aoFechar: () => void
}) {
  const janela = useRef<HTMLDialogElement>(null)
  const titulo = useId()
  const [certo, setCerto] = useState(false)
  useEffect(() => { if (!janela.current?.open) janela.current?.showModal() }, [])

  return <dialog ref={janela} className="dv-baralho-editor" aria-labelledby={titulo} onClose={aoFechar}>
    <Moldura desenho={EDITOR} />
    <h2 id={titulo}>Editar carta</h2>
    <div className="dv-baralho-linha">
      <label className="dv-baralho-nome">Nome
        <Caixa><input className="dv-nativo" maxLength={120} placeholder="Nome da carta" value={carta.nome} onChange={e => aoMudar({ nome: e.target.value })} /></Caixa>
      </label>
      <div className="dv-baralho-custo">
        <BotaoMetal sinal="menos" rotulo="Diminuir o custo" disabled={!carta.custo} onClick={() => aoMudar({ custo: mudarCusto(carta.custo, -1) })} />
        <output aria-live="polite">{carta.custo ?? '?'} <small>PE</small></output>
        <BotaoMetal sinal="mais" rotulo="Aumentar o custo" onClick={() => aoMudar({ custo: mudarCusto(carta.custo, 1) })} />
      </div>
    </div>
    {carta.custo === null && <p className="dv-baralho-alerta">Sem custo. A carta não pode ser usada até você preencher.</p>}
    <Segmentos rotulo="Naipe da carta" opcoes={COMPARTIMENTOS} valor={carta.naipe} aoMudar={naipe => aoMudar({ naipe })} />
    <label>Texto da carta
      <Caixa><textarea className="dv-nativo" rows={4} maxLength={1000} placeholder="O que esta carta muda?" value={carta.texto ?? ''} onChange={e => aoMudar({ texto: e.target.value })} /></Caixa>
    </label>
    {!dominados.includes(carta.naipe) && <p className="dv-baralho-alerta">Você não domina {nomeDoNaipe(carta.naipe)}. A carta fica atrás da persiana.</p>}
    <div className="dv-baralho-linha">
      <Segmentos rotulo="Conhecimento" opcoes={[{ id: 'sim', nome: 'Conheço' }, { id: 'nao', nome: 'Não conheço' }]}
        valor={carta.conhecida === false ? 'nao' : 'sim'} aoMudar={v => aoMudar({ conhecida: v === 'sim' })} />
      <Segmentos rotulo="Onde está" opcoes={[{ id: 'mao', nome: 'Na mão' }, { id: 'fora', nome: 'Guardada' }]}
        valor={carta.naMao ? 'mao' : 'fora'} aoMudar={v => aoMudar({ naMao: v === 'mao' })} />
    </div>
    <div className="dv-baralho-linha dv-baralho-fim">
      {aoExcluir && <Botao tipo="pequeno" onClick={() => certo ? aoExcluir() : setCerto(true)}>{certo ? 'Confirmar exclusão' : 'Excluir'}</Botao>}
      <Botao onClick={() => janela.current?.close()}>Pronto</Botao>
    </div>
  </dialog>
}
