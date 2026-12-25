'use client'
import { useState } from 'react'
import type { Condition } from '@rpg/schemas'
import { Botao, BotaoPlaca, CampoDeEscolha, CampoDeTexto, CampoLongo, Janela, JanelaDeEscolha, Seletor } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { removerCondicao } from '../../traducao/combate'
import { comSinal, trocar } from '../../traducao/texto'
import { ALVOS, DURACOES } from '../../traducao/vocabulario'
import { alvoDaOpcao, falta, OPCOES_DE_ALVO, paraEditar, paraSalvar, VAZIO, type Rascunho } from './condicao'
import { useJogo } from './contexto'

const PRAZOS = [{ id: 'round', nome: 'Rodadas' }, { id: 'scene', nome: 'Cenas' }, { id: 'manual', nome: 'Sem prazo' }] as const

/** Todas as condições, com o efeito inteiro, e o formulário de criar e editar. */
export function JanelaDeCondicoes({ modo, aoFechar }: { modo: 'lista' | 'nova' | null; aoFechar: () => void }) {
  const { s, fazer } = useJogo()
  const lendo = useSoLeitura()
  const [rascunho, mudar] = useState<Rascunho | null>(null)
  // Cada abertura começa do pedido: a lista, ou uma condição nova.
  const [antes, lembrar] = useState(modo)
  if (antes !== modo) { lembrar(modo); if (modo) mudar(modo === 'nova' ? VAZIO : null) }

  const salvar = () => {
    if (!rascunho || falta(rascunho)) return
    const c = paraSalvar(rascunho, () => crypto.randomUUID())
    fazer((rascunho.id ? 'Editar ' : 'Condição: ') + c.name, f => ({ ...f, conditions: rascunho.id ? trocar(f.conditions, c.id, c) : [...f.conditions, c] }))
    if (modo === 'nova') aoFechar(); else mudar(null)
  }
  const voltar = () => modo === 'nova' ? aoFechar() : mudar(null)
  return <Janela aberta={!!modo} titulo={!rascunho ? 'Condições' : rascunho.id ? 'Editar condição' : 'Nova condição'} aoFechar={aoFechar} fecharNoFundo={!rascunho}
    acoes={rascunho ? <><BotaoPlaca tom="escuro" disabled={!!falta(rascunho)} onClick={salvar}>{rascunho.id ? 'Salvar' : 'Adicionar'}</BotaoPlaca><BotaoPlaca onClick={voltar}>Cancelar</BotaoPlaca></>
      : <>{!lendo && <BotaoPlaca tom="escuro" onClick={() => mudar(VAZIO)}>Nova condição</BotaoPlaca>}<BotaoPlaca onClick={aoFechar}>Fechar</BotaoPlaca></>}>
    {rascunho ? <Formulario r={rascunho} mudar={m => mudar({ ...rascunho, ...m })} />
      : s.conditions.length ? <ul className="jogar-lista">{s.conditions.map(c => <Linha key={c.id} c={c} {...!lendo && {
        aoEditar: () => mudar(paraEditar(c)), aoRemover: () => fazer('Remover ' + (c.name || 'condição'), f => ({ ...f, ...removerCondicao(f, c.id) })),
      }} />)}</ul>
        : <p>Nenhuma condição.</p>}
  </Janela>
}

function Linha({ c, aoEditar, aoRemover }: { c: Condition; aoEditar?: () => void; aoRemover?: () => void }) {
  const nome = c.name.trim() || 'Sem nome', acabou = c.duration !== 'manual' && !c.remaining
  return <li>
    <div><b>{nome}</b>
      <span>{[c.target && ALVOS[c.target] + ' ' + comSinal(c.value), acabou ? 'Encerrada' : DURACOES[c.duration](c.remaining), c.origin.trim() && 'De: ' + c.origin.trim()].filter(Boolean).join(' · ')}</span>
      {c.description.trim() && <p>{c.description}</p>}</div>
    {aoEditar && <Botao tipo="pequeno" aria-label={`Editar ${nome}`} onClick={aoEditar}>Editar</Botao>}
    {aoRemover && <Botao tipo="pequeno" aria-label={`Remover ${nome}`} onClick={aoRemover}>Remover</Botao>}
  </li>
}

function Formulario({ r, mudar }: { r: Rascunho; mudar: (m: Partial<Rascunho>) => void }) {
  const [escolhendo, escolher] = useState(false)
  return <div className="jogar-formulario">
    <CampoDeTexto compacto rotulo="Nome" maxLength={60} value={r.name} data-foco-inicial onChange={e => mudar({ name: e.target.value })} />
    <CampoDeTexto compacto rotulo="Origem" maxLength={60} value={r.origin} onChange={e => mudar({ origin: e.target.value })} />
    <CampoDeEscolha compacto rotulo="O que ela muda" valor={ALVOS[r.target] || 'Só descrição'} onClick={() => escolher(true)} />
    <CampoDeTexto compacto rotulo="Quanto" type="number" min={-99} max={99} value={r.value} disabled={!r.target} motivo="Só com algo a mudar" onChange={e => mudar({ value: e.target.value })} />
    <div><Seletor compacto rotulo="Quanto dura" opcoes={PRAZOS} valor={r.duration} aoMudar={duration => mudar({ duration })} /></div>
    {r.duration !== 'manual' ? <CampoDeTexto compacto rotulo={r.duration === 'round' ? 'Quantas rodadas' : 'Quantas cenas'} type="number" min={1} max={999} value={r.remaining} onChange={e => mudar({ remaining: e.target.value })} /> : <span />}
    <CampoLongo compacto rotulo="Descrição" maxLength={600} value={r.description} onChange={e => mudar({ description: e.target.value })} />
    <JanelaDeEscolha aberta={escolhendo} titulo="O que ela muda" opcoes={OPCOES_DE_ALVO} valor={r.target || 'nada'} rotuloBusca="Buscar"
      aoEscolher={id => mudar({ target: alvoDaOpcao(id) })} aoFechar={() => escolher(false)} />
  </div>
}
