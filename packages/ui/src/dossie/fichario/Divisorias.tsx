'use client'

import { useEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Desenho } from './Ferragens'
import { ABA, ABA_ESCURA, ABA_FOCO, CONTAGEM } from './formas'
import { contar, type AreaDoFichario, type NotaDoFichario } from './logica'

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

export function Divisorias({ areas, notas, escolhida, aoEscolher, aoCriar }: {
  areas: readonly AreaDoFichario[]
  notas: readonly NotaDoFichario[]
  escolhida: string | null
  aoEscolher: (id: string | null) => void
  /** Sem ela, não há como criar área. */
  aoCriar?: (nome: string) => void
}) {
  const [criando, setCriando] = useState(false)
  const [nome, setNome] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const voltar = useRef(false)
  const nova = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (criando) campo.current?.focus({ preventScroll: true })
    else if (voltar.current) { voltar.current = false; nova.current?.focus({ preventScroll: true }) }
  }, [criando])
  // Com muitas áreas a coluna rola: a escolhida por um gesto entra à vista.
  const { vez } = useMudou(escolhida)
  const coluna = useRef<HTMLElement>(null)
  useEffect(() => {
    if (vez) coluna.current?.querySelector('[data-escolhida]')?.scrollIntoView({ block: 'nearest' })
  }, [vez])
  const fechar = () => { voltar.current = true; setCriando(false); setNome('') }

  return <nav ref={coluna} className="dv-fichario-areas dv-fichario-rola" aria-label="Áreas de anotação">
    <ul>
      <Aba nome="Todas" icone="pasta" total={contar(notas, null)} escolhida={escolhida === null} aoEscolher={() => aoEscolher(null)} />
      {areas.map(a => <Aba key={a.id} nome={a.nome} icone={a.icone} total={contar(notas, a.id)} escolhida={escolhida === a.id} aoEscolher={() => aoEscolher(a.id)} />)}
      {aoCriar && <li className="dv-fichario-aba dv-fichario-nova">
        {criando
          ? <form onSubmit={e => { e.preventDefault(); if (nome.trim()) aoCriar(nome.trim()); fechar() }}
              onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setCriando(false); setNome('') } }}
              onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); fechar() } }}>
              <span className="dv-fichario-face" aria-hidden><Moldura desenho={ABA} /></span>
              <input ref={campo} className="dv-nativo" aria-label="Nome da área" placeholder="Nome da área" maxLength={30} value={nome} onChange={e => setNome(e.target.value)} />
              <button type="submit" className="dv-nativo dv-fichario-ok" aria-label="Criar área"><Desenho nome="pendencias" tamanho={22} /></button>
            </form>
          : <button ref={nova} type="button" className="dv-nativo" onClick={() => setCriando(true)}>
              <span className="dv-fichario-face" aria-hidden><Moldura desenho={ABA_FOCO} className="dv-foco" /><Moldura desenho={ABA} /></span>
              <Desenho nome="mais" />
              <span className="dv-fichario-barra" aria-hidden />
              <span className="dv-fichario-nome">Nova área</span>
            </button>}
      </li>}
    </ul>
  </nav>
}
