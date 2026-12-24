'use client'

import { useId, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Alavanca } from './Alavanca'
import { Boca, Quina } from './Artes'
import { Chave } from './Chave'
import { fazerConta, numero, type Lancamento, type Movimento, type Rascunho } from './conta'
import { CAIXA, FAIXA, FOCO_CAMPO, ORELHA } from './formas'
import { Mostrador } from './Mostrador'
import { Recibo } from './Recibo'
import { useAlavanca } from './useAlavanca'

export type PropsCaixaDeDinheiro = {
  saldo: number
  /** O que está escrito na caixa. Quem guarda é a tela. */
  rascunho: Rascunho
  aoMudar: (rascunho: Rascunho) => void
  aoConfirmar: (movimento: Movimento) => void
  /** Movimentações, da mais nova para a mais velha. */
  recibo?: readonly Lancamento[]
  desligado?: boolean
  /** Por que está desligada. Fica escrito na caixa. */
  motivoDesligado?: string
  /** Só para a vitrine: congela a alavanca ou o foco. */
  'data-estado'?: 'cima' | 'puxando' | 'foco' | 'saiu'
}

export function CaixaDeDinheiro({ saldo, rascunho, aoMudar, aoConfirmar, recibo = [], desligado = false, motivoDesligado, 'data-estado': estado }: PropsCaixaDeDinheiro) {
  const titulo = useId()
  const raiz = useRef<HTMLElement>(null)
  const campoValor = useRef<HTMLInputElement>(null)
  const { valor, novo, falta, invalido, vazio } = fazerConta(saldo, rascunho)
  const mudar = (parte: Partial<Rascunho>) => aoMudar({ ...rascunho, ...parte })

  // Uma linha nova no recibo é a confirmação aceita: a alavanca desce. Recusada, ela trava no meio.
  const { vez } = useMudou(recibo[0]?.id)
  const [tentativa, setTentativa] = useState(0)
  useAlavanca(raiz, vez, tentativa)

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (desligado) return
    if (falta || invalido) return setTentativa(n => n + 1)
    if (vazio) return campoValor.current?.focus()
    aoConfirmar({ tipo: rascunho.tipo, valor, motivo: rascunho.motivo.trim(), saldo: novo })
  }
  const aviso = desligado ? motivoDesligado : invalido ? 'Confira o valor' : falta ? `${falta === 1 ? 'Falta' : 'Faltam'} ${numero(falta)}` : ''

  return <section ref={raiz} className={`dv-dinheiro ${desligado ? 'dv-desligada' : ''}`} aria-labelledby={titulo}>
    <form className="dv-dinheiro-caixa" onSubmit={enviar} noValidate>
      <Moldura desenho={CAIXA} />
      {[0, 1, 2, 3].map(i => <Quina key={i} />)}
      {['esquerda', 'direita'].map(lado => <span key={lado} className="dv-dinheiro-orelha" data-lado={lado} aria-hidden>
        <Moldura desenho={ORELHA} /><ParafusoForte tipo="liso" tamanho={11} /><ParafusoForte tipo="liso" tamanho={11} />
      </span>)}
      {[-40, -35, 40, 8].map((giro, i) => <ParafusoForte key={i} tipo="fenda" giro={giro} tamanho={15} className={`dv-dinheiro-canto dv-dinheiro-canto-${i}`} />)}

      <div className="dv-dinheiro-frente">
        <div className="dv-dinheiro-topo">
          <h2 id={titulo}>Dinheiro</h2>
          <Mostrador saldo={saldo} />
        </div>
        <div className="dv-dinheiro-controles">
          <Chave valor={rascunho.tipo} aoMudar={tipo => mudar({ tipo })} disabled={desligado} />
          <label className="dv-dinheiro-campo">
            <Moldura desenho={FOCO_CAMPO} className="dv-foco" />
            <span>Valor</span>
            <input ref={campoValor} inputMode="decimal" autoComplete="off" placeholder="0" maxLength={12} disabled={desligado}
              value={rascunho.valor} style={{ '--letras': rascunho.valor.length || 1 } as CSSProperties} aria-invalid={invalido || falta > 0 || undefined}
              onChange={e => { if (/^[\d.,]*$/.test(e.target.value)) mudar({ valor: e.target.value }) }} />
          </label>
          <label className="dv-dinheiro-campo" data-campo="motivo">
            <Moldura desenho={FOCO_CAMPO} className="dv-foco" />
            <span>Motivo</span>
            <input autoComplete="off" placeholder="Opcional" maxLength={120} disabled={desligado}
              value={rascunho.motivo} title={rascunho.motivo || undefined} onChange={e => mudar({ motivo: e.target.value })} />
          </label>
        </div>
      </div>

      <Alavanca travada={falta > 0 || invalido} disabled={desligado} estado={estado}
        nome={aviso || (vazio ? 'Informe o valor' : `Confirmar saldo de ${numero(novo)}`)} />

      <div className="dv-dinheiro-base">
        {aviso ? <p className="dv-dinheiro-aviso" data-tom={desligado ? 'neutro' : 'alerta'} role="alert">
          <Moldura desenho={FAIXA} /><ParafusoForte tipo="liso" tamanho={12} /><strong>{aviso}</strong><ParafusoForte tipo="liso" tamanho={12} />
        </p> : <div className="dv-dinheiro-boca" aria-hidden><Boca /><ParafusoForte tipo="liso" tamanho={14} /><ParafusoForte tipo="liso" tamanho={14} /></div>}
      </div>
    </form>
    <Recibo linhas={recibo} saiu={vez > 0 || estado === 'saiu'} />
    <p className="dv-oculto" role="status">Saldo {numero(saldo)}</p>
  </section>
}
