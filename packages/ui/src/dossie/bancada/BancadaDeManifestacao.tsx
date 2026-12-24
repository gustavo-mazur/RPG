'use client'

import { useRef, useState } from 'react'
import { Selo } from '../conjuracao/Selo'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Cabos } from './Cabos'
import { Circuito, type Alvo } from './Circuito'
import { Cursor } from './Cursor'
import { Escolha } from './Escolha'
import { Alca, Garra, PresilhaDoNome } from './Ferragens'
import { Ficha } from './Ficha'
import { CHASSI, NOME, PLACA } from './formas'
import { Recibo, type PropsRecibo } from './Recibo'
import type { AoMudar, Dente, PecaDaBancada, Tecnica } from './tipos'

export type PropsBancada = Omit<PropsRecibo, 'nome' | 'subtotal' | 'aoMudarSubtotal'> & {
  tecnica: Tecnica
  /** Formas que o personagem conhece. */
  formas: readonly PecaDaBancada[]
  /** Efeitos que cabem em cada encaixe, na mesma ordem de `tecnica.efeitos`. */
  efeitos: readonly (readonly PecaDaBancada[])[]
  tempos: readonly Dente[]
  alcances: readonly Dente[]
  resolucoes: readonly { id: string; nome: string }[]
  nota?: string
  aoMudar: AoMudar
}

/** Bancada de manifestação, folha 23. Tudo chega calculado; ela só desenha e avisa. */
export function BancadaDeManifestacao({ tecnica, formas, efeitos, tempos, alcances, resolucoes, nota, aoMudar, disabled = false, ...recibo }: PropsBancada) {
  const [aberto, setAberto] = useState<Alvo | null>(null)
  const [novo, setNovo] = useState<Alvo | null>(null)
  const [desligar, setDesligar] = useState(!!recibo.confirmando)
  const raiz = useRef<HTMLElement>(null)
  const grade = useRef<HTMLDivElement>(null)
  const achar = (lista: readonly PecaDaBancada[] = [], id: string | null) => lista.find(p => p.id === id)

  const encaixes = [
    { alvo: 'forma' as Alvo, titulo: 'Forma', peca: achar(formas, tecnica.forma) },
    ...tecnica.efeitos.map((id, i) => ({ alvo: i as Alvo, titulo: i ? 'Adicional' : 'Principal', peca: achar(efeitos[i], id) })),
  ]
  const fechar = () => {
    const alvo = aberto
    setAberto(null)
    requestAnimationFrame(() => raiz.current?.querySelector<HTMLButtonElement>(`[data-alvo="${alvo}"] button`)?.focus())
  }
  const escolher = (id: string | null) => {
    setNovo(aberto)
    aoMudar(aberto === 'forma' ? { forma: id } : { efeitos: tecnica.efeitos.map((v, i) => i === aberto ? id : v) })
    fechar()
  }

  return <section ref={raiz} className="dv-bancada" aria-label="Bancada de manifestação">
    <div ref={grade} className="dv-bancada-grade" data-desligar={desligar || undefined}>
      <span className="dv-bancada-chassi"><Moldura desenho={CHASSI} /></span>
      <Alca />
      <Garra />
      {['a', 'b', 'c', 'd'].map((c, i) => <ParafusoForte key={c} tamanho={28} giro={[-12, 18, 25, -20][i]} className={`dv-bancada-canto-${c}`} />)}
      <header className="dv-bancada-titulo">
        <Moldura desenho={NOME} />
        <PresilhaDoNome lado="e" /><PresilhaDoNome lado="d" />
        <ParafusoForte tipo="fenda" giro={-35} tamanho={18} />
        <Selo custo={recibo.custo ?? 1} motivo={recibo.sinal} tamanho={92} className="dv-bancada-sinal" />
        <span className="dv-bancada-nome">
          <input type="text" data-longo={tecnica.nome.length > 30 ? 'muito' : tecnica.nome.length > 18 || undefined} aria-label="Nome da manifestação" placeholder="Nome da manifestação" maxLength={120} disabled={disabled} value={tecnica.nome} onChange={e => aoMudar({ nome: e.target.value })} />
        </span>
        <ParafusoForte tipo="fenda" giro={30} tamanho={18} />
      </header>
      <Circuito encaixes={encaixes} novo={novo} disabled={disabled} aoAbrir={setAberto} />
      <span className="dv-bancada-tronco" data-ligado={encaixes.some(e => e.peca) || undefined} aria-hidden />
      <div className="dv-bancada-cursores">
        <Cursor rotulo="Tempo" dentes={tempos} valor={tecnica.tempo} disabled={disabled} aoMudar={tempo => aoMudar({ tempo })} />
        <Cursor rotulo="Alcance" dentes={alcances} valor={tecnica.alcance} disabled={disabled} aoMudar={alcance => aoMudar({ alcance })} />
        {aberto !== null && <Escolha
          titulo={aberto === 'forma' ? 'Escolher a forma' : aberto ? 'Escolher um efeito adicional' : 'Escolher o efeito principal'}
          tipo={aberto === 'forma' ? 'forma' : 'efeito'} pecas={aberto === 'forma' ? formas : efeitos[aberto] ?? []}
          atual={aberto === 'forma' ? tecnica.forma : tecnica.efeitos[aberto]} aoEscolher={escolher} aoFechar={fechar} />}
      </div>
      <Ficha tecnica={tecnica} resolucoes={resolucoes} nota={nota} disabled={disabled} aoMudar={aoMudar} />
      <Recibo {...recibo} aoPerguntar={setDesligar} disabled={disabled} nome={tecnica.nome} subtotal={tecnica.subtotal} aoMudarSubtotal={subtotal => aoMudar({ subtotal })} />
      <Cabos grade={grade} />
    </div>
  </section>
}
