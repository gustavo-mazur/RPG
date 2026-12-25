'use client'
import { useState } from 'react'
import { Botao, CaixaDeDinheiro, Janela } from '@rpg/ui/src/dossie'
import { useDinheiro } from './useDinheiro'

export const dinheiro = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

/** O saldo sempre à vista no alto. A caixa e o extrato abrem em popup. */
export function Dinheiro() {
  const [aberto, abrir] = useState(false)
  const { saldo, rascunho, escrever, confirmar, lancamentos, falhou, tentar } = useDinheiro(aberto)
  return <>
    <Botao onClick={() => abrir(true)}>{`Dinheiro: ${dinheiro(saldo)}`}</Botao>
    <Janela aberta={aberto} titulo="Dinheiro e extrato" largura="grande" aoFechar={() => abrir(false)}>
      <div className="mochila-dinheiro">
        <CaixaDeDinheiro saldo={saldo} rascunho={rascunho} aoMudar={escrever} aoConfirmar={m => void confirmar(m)} recibo={lancamentos.slice(0, 1)} />
        <section className="mochila-extrato" aria-label="Extrato">
          <h3>Extrato</h3>
          {falhou && <p role="alert">Não foi possível abrir o extrato. <Botao tipo="pequeno" onClick={tentar}>Tentar de novo</Botao></p>}
          {lancamentos.length > 0 && <ul>{lancamentos.map(l => <li key={l.id}>
            <span>{l.motivo}</span>
            <b data-saida={l.valor < 0 || undefined}>{(l.valor < 0 ? '−' : '+') + dinheiro(Math.abs(l.valor))}</b>
            {l.antes !== undefined && <small>Saldo {dinheiro(l.antes + l.valor)}</small>}
          </li>)}</ul>}
          {!falhou && !lancamentos.length && <p>Nenhuma movimentação.</p>}
        </section>
      </div>
    </Janela>
  </>
}
