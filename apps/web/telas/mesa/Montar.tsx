'use client'
import {
  AlvoDaRolagem, Botao, BotaoPlaca, CampoDeTexto, ContadorDeDado, EscolhaDoConjunto, FormulaDaRolagem, GrupoDaRolagem, Painel, Seletor,
} from '@rpg/ui/src/dossie'
import { comDados, FACES, LIMITE, quantosDados, SOMA_MAXIMA } from '../rolagem/livre'
import { contaDaMontagem, limpa, NOME_MAXIMO, VAZIA, VEZES, type Montagem } from './montagem'

type Props = { montagem: Montagem; mudar: (m: Montagem) => void; rolando: boolean; aoRolar: (emSegredo: boolean) => void }

/** A rolagem livre do mestre. Fica à vista e livre para mexer mesmo com dados na bandeja: a próxima se monta enquanto a anterior cai. */
export function Montar({ montagem, mudar, rolando, aoRolar }: Props) {
  const { escolha, nome, repetir } = montagem, quantos = quantosDados(escolha), cheia = quantos >= LIMITE
  return <Painel titulo="Montar rolagem" className="mesa-montar">
    <div className="mesa-escolhas dv-rola">
      <div className="mesa-dados">{FACES.map(f =>
        <ContadorDeDado key={f} faces={f} quantos={escolha.quantos[f]} podeMais={!cheia} aoMudar={n => mudar({ ...montagem, escolha: comDados(escolha, f, n) })} />)}</div>
      <CampoDeTexto compacto rotulo="Nome (opcional)" placeholder="Guarda · Ataque" maxLength={NOME_MAXIMO} value={nome} onChange={e => mudar({ ...montagem, nome: e.target.value })} />
      <div className="mesa-par">
        <AlvoDaRolagem titulo="Somar ao total" sinal valor={escolha.soma} minimo={-SOMA_MAXIMA} maximo={SOMA_MAXIMA} partida={0} aoMudar={soma => mudar({ ...montagem, escolha: { ...escolha, soma: soma ?? 0 } })} />
        <GrupoDaRolagem titulo="Quantas vezes">
          <Seletor compacto rotulo="Quantas vezes rolar" valor={String(repetir)} aoMudar={v => mudar({ ...montagem, repetir: Number(v) })} opcoes={VEZES.map(v => ({ id: v as string, nome: v }))} />
        </GrupoDaRolagem>
      </div>
      <div className="mesa-conjunto"><EscolhaDoConjunto /></div>
    </div>
    <div className="mesa-acoes">
      <div className="mesa-conta">
        <FormulaDaRolagem>{contaDaMontagem(montagem)}</FormulaDaRolagem>
        <Botao tipo="pequeno" disabled={limpa(montagem)} onClick={() => mudar(VAZIA)}>Limpar</Botao>
      </div>
      <p>{cheia ? `Cada rolagem aguenta ${LIMITE} dados.` : quantos ? '' : 'Escolha os dados para rolar.'}</p>
      <BotaoPlaca tom="escuro" disabled={!quantos || rolando} onClick={() => aoRolar(true)}>Rolar em segredo</BotaoPlaca>
      <BotaoPlaca disabled={!quantos || rolando} onClick={() => aoRolar(false)}>Rolar para todos</BotaoPlaca>
    </div>
  </Painel>
}
