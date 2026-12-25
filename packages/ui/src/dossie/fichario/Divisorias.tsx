'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { BotaoPlaca } from '../campos/BotaoPlaca'
import { Janela } from '../janela/Janela'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Desenho } from './Ferragens'
import { ABA, ABA_ESCURA, ABA_FOCO, CONTAGEM } from './formas'
import { contar, textoDaExclusao, type AreaDoFichario, type NotaDoFichario } from './logica'

function Aba({ nome, icone, total, escolhida, aoEscolher }:
  { nome: string; icone: AreaDoFichario['icone']; total: number; escolhida: boolean; aoEscolher: () => void }) {
  return <li className="dv-fichario-aba" data-escolhida={escolhida || undefined}>
    <button type="button" className="dv-nativo" aria-pressed={escolhida} onClick={aoEscolher} title={nome}>
      <span className="dv-fichario-face" aria-hidden><Moldura desenho={ABA_FOCO} className="dv-foco" /><Moldura desenho={ABA} /></span>
      <span className="dv-fichario-escura" aria-hidden><Moldura desenho={ABA_ESCURA} /><ParafusoForte tipo="cruz" tamanho={15} giro={15} /></span>
      <Desenho nome={icone ?? 'pasta'} />
      <span className="dv-fichario-barra" aria-hidden />
      <span className="dv-fichario-nome">{nome}</span>
      <span className="dv-fichario-total"><Moldura desenho={CONTAGEM} /><span>{total}</span><span className="dv-oculto"> notas</span></span>
    </button>
  </li>
}

/** A divisória virando campo, para criar ou renomear. Sair do campo ou Esc desiste. */
function FormDaArea({ inicio = '', acao, aoSalvar, aoDesistir }: { inicio?: string; acao: string; aoSalvar: (nome: string) => void; aoDesistir: (comFoco: boolean) => void }) {
  const [nome, setNome] = useState(inicio)
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => { campo.current?.focus({ preventScroll: true }); campo.current?.select() }, [])
  return <form onSubmit={e => { e.preventDefault(); const n = nome.trim(); if (n && n !== inicio) aoSalvar(n); aoDesistir(true) }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) aoDesistir(false) }}
    onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); aoDesistir(true) } }}>
    <span className="dv-fichario-face" aria-hidden><Moldura desenho={ABA} /></span>
    <input ref={campo} className="dv-nativo" aria-label="Nome da área" placeholder="Nome da área" maxLength={30} value={nome} onChange={e => setNome(e.target.value)} />
    <button type="submit" className="dv-nativo dv-fichario-ok" aria-label={acao}><Desenho nome="pendencias" tamanho={22} /></button>
  </form>
}

export function Divisorias({ areas, notas, escolhida, aoEscolher, aoCriar, aoRenomear, aoExcluir }: {
  areas: readonly AreaDoFichario[]
  notas: readonly NotaDoFichario[]
  escolhida: string | null
  aoEscolher: (id: string | null) => void
  /** Sem ela, não há como criar área. */
  aoCriar?: (nome: string) => void
  /** Sem elas, as ações da área escolhida não aparecem. */
  aoRenomear?: (id: string, nome: string) => void
  aoExcluir?: (id: string) => void
}) {
  /** Onde está o campo: na aba nova (`true`) ou na área que muda de nome. */
  const [escrevendo, setEscrevendo] = useState<true | string | null>(null)
  const [excluindo, setExcluindo] = useState<string | null>(null)
  const voltar = useRef<string | null>(null)
  useEffect(() => {
    if (escrevendo !== null || voltar.current === null) return
    coluna.current?.querySelector<HTMLElement>(voltar.current)?.focus({ preventScroll: true })
    voltar.current = null
  }, [escrevendo])
  const desistir = (seletor: string) => (comFoco: boolean) => { if (comFoco) voltar.current = seletor; setEscrevendo(null) }
  // Com muitas áreas a coluna rola: a escolhida por um gesto entra à vista.
  const { vez } = useMudou(escolhida)
  const coluna = useRef<HTMLElement>(null)
  useEffect(() => {
    if (vez) coluna.current?.querySelector('[data-escolhida]')?.scrollIntoView({ block: 'nearest' })
  }, [vez])
  const alvo = areas.find(a => a.id === excluindo)
  const excluir = () => { setExcluindo(null); aoExcluir!(excluindo!) }

  return <nav ref={coluna} className="dv-fichario-areas dv-fichario-rola" aria-label="Áreas de anotação">
    <ul>
      <Aba nome="Todas" icone="pasta" total={contar(notas, null)} escolhida={escolhida === null} aoEscolher={() => aoEscolher(null)} />
      {areas.map(a => escrevendo === a.id
        ? <li key={a.id} className="dv-fichario-aba">
          <FormDaArea inicio={a.nome} acao="Salvar o nome" aoSalvar={nome => aoRenomear!(a.id, nome)} aoDesistir={desistir('.dv-fichario-renomear')} />
        </li>
        : <Fragment key={a.id}>
          <Aba nome={a.nome} icone={a.icone} total={contar(notas, a.id)} escolhida={escolhida === a.id} aoEscolher={() => aoEscolher(a.id)} />
          {escolhida === a.id && (aoRenomear || aoExcluir) && <li className="dv-fichario-acoes-da-area">
            {aoRenomear && <button type="button" className="dv-nativo dv-fichario-renomear" aria-label={`Renomear a área ${a.nome}`} onClick={() => setEscrevendo(a.id)}>Renomear</button>}
            {aoExcluir && <button type="button" className="dv-nativo" aria-label={`Excluir a área ${a.nome}`} onClick={() => setExcluindo(a.id)}>Excluir área</button>}
          </li>}
        </Fragment>)}
      {aoCriar && <li className="dv-fichario-aba dv-fichario-nova">
        {escrevendo === true
          ? <FormDaArea acao="Criar área" aoSalvar={aoCriar} aoDesistir={desistir('.dv-fichario-nova > button')} />
          : <button type="button" className="dv-nativo" onClick={() => setEscrevendo(true)}>
              <span className="dv-fichario-face" aria-hidden><Moldura desenho={ABA_FOCO} className="dv-foco" /><Moldura desenho={ABA} /></span>
              <Desenho nome="mais" />
              <span className="dv-fichario-barra" aria-hidden />
              <span className="dv-fichario-nome">Nova área</span>
            </button>}
      </li>}
    </ul>
    {aoExcluir && <Janela aberta={!!alvo} titulo="Excluir área?" largura="pequena" aoFechar={() => setExcluindo(null)}
      seQuemAbriuSumiu={() => coluna.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })} acoes={<>
      <BotaoPlaca tom="vermelho" onClick={excluir}>Excluir</BotaoPlaca>
      <BotaoPlaca onClick={() => setExcluindo(null)}>Cancelar</BotaoPlaca>
    </>}>
      <p>{alvo && textoDaExclusao(alvo.nome, contar(notas, alvo.id))}</p>
    </Janela>}
  </nav>
}
