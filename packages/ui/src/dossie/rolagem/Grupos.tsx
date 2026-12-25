'use client'

import { useId, type ReactNode } from 'react'
import { BotaoMetal } from '../botoes/Botao'
import { Icone, IconeDado } from '../icones/Icone'
import type { Faces } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import { ETIQUETA, LINHA, MOSTRADOR, OPCAO, OPCAO_FOCO, TOTAL } from './formas'

/** Um assunto da folha: título, uma nota curta e o controle. `custo` vai na etiqueta amarela. */
export const GrupoDaRolagem = ({ titulo, nota, custo, children }: { titulo?: string; nota?: ReactNode; custo?: string; children?: ReactNode }) =>
  <div className="dv-rolagem-grupo">
    {(titulo || custo) && <header>{titulo && <h3>{titulo}</h3>}{custo && <EtiquetaDeCusto>{custo}</EtiquetaDeCusto>}</header>}
    {nota && <p>{nota}</p>}
    {children}
  </div>
const EtiquetaDeCusto = ({ children }: { children: string }) => <span className="dv-rolagem-etiqueta"><Moldura desenho={ETIQUETA} />{children}</span>

/** Escolha de uma entre várias opções de nome comprido. São rádios nativos. */
export function OpcoesDaRolagem<T extends string>({ rotulo, opcoes, valor, aoMudar, disabled }: {
  rotulo: string
  opcoes: readonly { id: T; nome: string }[]
  valor: T | null
  aoMudar: (id: T) => void
  disabled?: boolean
}) {
  const nome = useId()
  return <fieldset className="dv-nativo dv-rolagem-lista" disabled={disabled}><legend className="dv-oculto">{rotulo}</legend>
    {opcoes.map(o => <label key={o.id} className="dv-rolagem-opcao" data-escolhida={o.id === valor || undefined}>
      <Moldura desenho={OPCAO_FOCO} className="dv-foco" /><Moldura desenho={OPCAO} />
      <input type="radio" className="dv-oculto" name={nome} checked={o.id === valor} onChange={() => aoMudar(o.id)} />
      <span>{o.nome}</span>
    </label>)}
  </fieldset>
}

/** Número com menos e mais, ou só o número quando ele é calculado. Nulo mostra "?". */
export function AlvoDaRolagem({ titulo, valor, nota, aoMudar, minimo = 0, maximo = 99, partida = 10, sinal = false, disabled = false }: {
  titulo: string
  valor: number | null
  nota?: string
  /** Sem ação, o valor é calculado e não muda. */
  aoMudar?: (valor: number | null) => void
  minimo?: number
  maximo?: number
  /** De onde a primeira tecla parte quando não há valor. */
  partida?: number
  /** Escreve "+2". */
  sinal?: boolean
  disabled?: boolean
}) {
  const passo = (n: number) => aoMudar!(valor === null ? partida : Math.min(maximo, Math.max(minimo, valor + n)))
  const escrito = valor === null ? '' : (sinal && valor > 0 ? '+' : '') + String(valor).replace('-', '−')
  return <div className="dv-rolagem-grupo dv-rolagem-alvo">
    <header><h3>{titulo}</h3></header>
    <div>
      {aoMudar && <BotaoMetal sinal="menos" rotulo={`Diminuir: ${titulo}`} disabled={disabled || valor !== null && valor <= minimo} onClick={() => passo(-1)} />}
      <span className="dv-rolagem-mostrador"><Moldura desenho={MOSTRADOR} />
        {aoMudar ? <input className="dv-nativo" inputMode={minimo < 0 ? 'text' : 'numeric'} autoComplete="off" maxLength={3} aria-label={titulo} placeholder="?" value={escrito} disabled={disabled}
          onChange={e => {
            const n = parseInt(e.target.value.replace('−', '-').replace(/[^\d-]/g, ''), 10)
            aoMudar(Number.isNaN(n) ? null : Math.min(maximo, Math.max(minimo, n)))
          }} /> : <b>{valor ?? '?'}</b>}
      </span>
      {aoMudar && <BotaoMetal sinal="mais" rotulo={`Aumentar: ${titulo}`} disabled={disabled || valor !== null && valor >= maximo} onClick={() => passo(1)} />}
    </div>
    <p>{nota}</p>
  </div>
}

export type PropsCustoDaRolagem = {
  /** PE que serão gastos. Nulo mostra "?". */
  total: number | null
  parcelas?: readonly { nome: string; valor: number }[]
  pe: { antes: number; depois: number | null }
  sobrecarga: { antes: number; depois: number; /** Passou do limite. */ excesso?: number }
  /** Por que não dá para seguir. O lugar da frase existe sempre. */
  falta?: string
}
/** A conta escrita, como "1d20 + 2d6 + 2". */
export const FormulaDaRolagem = ({ children }: { children: string }) =>
  <div className="dv-rolagem-grupo"><p className="dv-rolagem-formula"><Moldura desenho={LINHA} />{children}</p></div>

/** O que a ação gasta, antes de gastar. */
export function CustoDaRolagem({ total, parcelas = [], pe, sobrecarga, falta }: PropsCustoDaRolagem) {
  return <div className="dv-rolagem-grupo dv-rolagem-custo">
    <header><h3>Custo</h3></header>
    {parcelas.length > 1 && <ul>{parcelas.map((p, i) => <li key={i}><Moldura desenho={LINHA} /><span>{p.nome}</span><b>{p.valor}</b></li>)}</ul>}
    <strong data-sem={total === 0 || undefined}><Moldura desenho={TOTAL} /><span>{total === 0 ? 'Sem PE' : `${total ?? '?'} PE`}</span></strong>
    <dl>
      <div data-tipo="pe"><Moldura desenho={LINHA} /><Icone nome="pe" tamanho={22} /><dt>PE</dt><dd>{pe.antes} <Seta /> {pe.depois ?? '?'}</dd></div>
      <div data-tipo="sobrecarga"><Moldura desenho={LINHA} /><Icone nome="sobrecarga" tamanho={22} /><dt>Sobrecarga</dt><dd>{sobrecarga.antes} <Seta /> {sobrecarga.depois}</dd></div>
    </dl>
    <p role="alert" className="dv-rolagem-falta">{falta ?? (sobrecarga.excesso ? `Sobrecarga ${sobrecarga.excesso} acima do limite` : '')}</p>
  </div>
}
const Seta = () => <><svg viewBox="0 0 24 16" width="22" height="15" aria-hidden><path d="M1 6H14V1L23 8L14 15V10H1Z" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg><span className="dv-oculto">vai para</span></>

/** Quantos dados de um tipo a pessoa joga, na rolagem livre. */
export function ContadorDeDado({ faces, quantos, aoMudar, podeMais, disabled = false }: { faces: Faces; quantos: number; aoMudar: (n: number) => void; podeMais: boolean; disabled?: boolean }) {
  return <div className="dv-rolagem-contador" role="group" aria-label={`d${faces}`}>
    <Moldura desenho={LINHA} />
    <span className="dv-rolagem-icone-dado"><IconeDado faces={faces} tamanho={40} /></span>
    <b>d{faces}</b>
    <BotaoMetal sinal="menos" rotulo={`Tirar um d${faces}`} disabled={disabled || quantos <= 0} onClick={() => aoMudar(quantos - 1)} />
    <output aria-label={`Quantos d${faces}`}>{quantos}</output>
    <BotaoMetal sinal="mais" rotulo={`Pôr um d${faces}`} disabled={disabled || !podeMais} onClick={() => aoMudar(quantos + 1)} />
  </div>
}

/** As rolagens anteriores, da mais nova para a mais antiga. As linhas vazias guardam o lugar. */
export function UltimasRolagens({ itens, linhas = 3 }: { itens: readonly { id: string | number; formula: string; total: number }[]; linhas?: number }) {
  return <div className="dv-rolagem-ultimas">
    <h3>Últimas rolagens</h3>
    <ol>{Array.from({ length: linhas }, (_, i) => itens[i]
      ? <li key={itens[i].id}><Moldura desenho={LINHA} /><span title={itens[i].formula}>{itens[i].formula}</span><b>{itens[i].total}</b></li>
      : <li key={'v' + i} aria-hidden data-vazia />)}</ol>
  </div>
}
