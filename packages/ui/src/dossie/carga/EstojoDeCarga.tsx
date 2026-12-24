'use client'

import { useRef, useState, type CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { usePresenca } from '../movimento/usePresenca'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Divisoria } from '../pecas/Papel'
import { Bloco, naGrade, type PropsBloco } from './Bloco'
import { arrumar, cegos, espacos, frase, numero, type ItemCarregado } from './carga'
import { Alca, Escora } from './Ferragens'
import { Fivela } from './Fivela'
import { AVISO, BANDEJA, CEGO, ENCAIXE, ESTOJO, VAGA } from './formas'
import { Tampa } from './Tampa'
import { useBlocos, useTampa } from './useAnimacoes'

export type PropsEstojoDeCarga = {
  itens: readonly ItemCarregado[]
  /** Nulo quando a capacidade ainda não foi definida: nada salta para fora. */
  limite: number | null
  /** Item marcado pela tela. */
  escolhido?: string | null
  aoEscolher?: (id: string) => void
  desligado?: boolean
}

/** Estojo de carga, folha 25. Acima do limite a tampa arqueia, a fivela arrebenta e o que sobra salta para fora. */
export function EstojoDeCarga({ itens, limite, escolhido = null, aoEscolher, desligado = false }: PropsEstojoDeCarga) {
  const a = arrumar(itens, limite)
  const [apontado, apontar] = useState<string | null>(null)
  const nomeado = itens.find(i => i.id === (apontado ?? escolhido) && i.espacos)
  const raiz = useRef<HTMLElement>(null)
  const acima = a.excesso > 0

  // Quem saiu fica na tela até terminar de sair.
  const dentro = usePresenca(a.blocos.map(b => ({ ...b, id: b.item.id })))
  const fora = usePresenca(a.fora)
  const saiu = dentro.saindo.filter(s => !a.blocos.some(b => b.item.id === s.id))
  const mergulha = fora.saindo.filter(s => !a.fora.some(i => i.id === s.id))
  useBlocos(raiz, a.blocos.map(b => `${b.item.id}:${b.lugar.linha}.${b.lugar.coluna}`).join('|'), dentro.concluir, saiu.map(s => s.id))
  useTampa(raiz, acima, a.fora.map(i => i.id).join('|'), fora.concluir, mergulha.map(s => s.id))

  const bloco = (item: ItemCarregado): PropsBloco => ({
    item, desligado, escolhido: item.id === escolhido, aoApontar: apontar,
    // No toque o botão nem sempre recebe foco: apertar também mostra o nome.
    aoEscolher: id => { apontar(id); aoEscolher?.(id) },
  })
  const nomesFora = a.fora.map(i => i.nome).join(', ')
  const linhas = 1 + Math.max(-1, ...a.blocos.map(b => b.lugar.linha), ...a.vagas.map(v => v.linha))
  const ocupados = [...a.blocos.map(b => b.lugar), ...a.vagas]
  const coluna = (i: ItemCarregado) => ({ flexGrow: i.espacos!, maxWidth: `${i.espacos! / a.colunas * 88}%` })

  return <section ref={raiz} className={`dv-carga${desligado ? ' dv-desligada' : ''}`} aria-label="Estojo de carga"
    data-acima={acima || undefined} data-cheia={a.cheia || undefined} style={{ '--colunas': a.colunas } as CSSProperties}>
    <p role="status" className="dv-oculto">{frase(a, limite)}</p>
    <ul className="dv-carga-fora" aria-label="Fora do estojo">
      {a.fora.map(item => <li key={item.id} data-id={item.id} style={coluna(item)}><Bloco {...bloco(item)} fora /></li>)}
      {mergulha.map(item => <li key={`saiu-${item.id}`} data-saindo={item.id} style={coluna(item)} aria-hidden inert><Bloco {...bloco(item)} fora /></li>)}
    </ul>
    <div className="dv-carga-estojo">
      <span className="dv-carga-corpo" aria-hidden><Moldura desenho={ESTOJO} /></span>
      {[0, 1].map(i => <span key={i} className="dv-carga-escora" aria-hidden><Escora /></span>)}
      {[0, 1].map(i => <span key={i} className="dv-carga-alcalado" aria-hidden><Alca /></span>)}
      <Tampa total={a.total} limite={limite} />
      <div className="dv-carga-bandeja">
        <Moldura desenho={BANDEJA} />
        <ul className="dv-carga-grade" aria-label="Itens no estojo" data-rola={linhas > 3 || undefined}>
          {a.vagas.map(v => <li key={`${v.linha}-${v.coluna}`} className="dv-carga-vaga" style={naGrade(v)} aria-hidden><Moldura desenho={VAGA} /></li>)}
          {cegos(ocupados, a.colunas).map(c => <li key={`cego-${c.linha}`} className="dv-carga-vaga" style={naGrade(c)} aria-hidden><Moldura desenho={CEGO} /></li>)}
          {a.blocos.map(({ item, lugar }, i) => <li key={item.id} data-id={item.id} style={naGrade(lugar)}>
            <Moldura desenho={ENCAIXE} /><Bloco {...bloco(item)} rasgado={acima && i === a.blocos.length - 1} />
          </li>)}
          {saiu.map(({ item, lugar }) => <li key={`saiu-${item.id}`} data-saindo={item.id} style={naGrade(lugar)} aria-hidden inert>
            <Bloco {...bloco(item)} />
          </li>)}
        </ul>
      </div>
      <div className="dv-carga-pe" aria-hidden>
        <ParafusoForte tipo="liso" tamanho={14} />
        {nomeado
          ? <p className="dv-carga-nome"><span>{nomeado.nome}</span><b>{espacos(nomeado.espacos!)}</b></p>
          : <p className="dv-carga-contas">
            <span>Preparados <b>{numero(a.preparados)}</b></span><Divisoria />
            <span>Carregados <b>{numero(a.carregados)}</b></span>
            {a.livres !== null && <><Divisoria /><span>Livres <b>{numero(a.livres)}</b></span></>}
          </p>}
        <ParafusoForte tipo="liso" tamanho={14} />
      </div>
      <Fivela /><Fivela fecha solta={acima} />
    </div>
    <div className="dv-carga-avisos" aria-hidden>
      {(acima || a.semBloco.length > 0) && <div className="dv-carga-aviso" data-acima={acima || undefined}>
        <Moldura desenho={AVISO} /><ParafusoForte tipo="liso" tamanho={14} />
        <div className="dv-carga-recado" tabIndex={-1}>
          {acima && <p><strong>Acima do limite em {espacos(a.excesso)}.</strong> Fora do estojo: {nomesFora}.</p>}
          {a.semBloco.length > 0 && <p>Sem ocupar bloco: {a.semBloco.map(i => i.espacos === null ? `${i.nome} (espaços não informados)` : i.nome).join(', ')}.</p>}
        </div>
        <ParafusoForte tipo="liso" tamanho={14} />
      </div>}
    </div>
  </section>
}
