'use client'

import '@rpg/ui/src/dossie'
import { CaixaDeDinheiro, type LancamentoDeDinheiro, type PropsCaixaDeDinheiro, type RascunhoDeMovimento } from '@rpg/ui/src/dossie/dinheiro'
import { useState } from 'react'
import '../../galeria.css'
import './dinheiro.css'

const RECIBO: LancamentoDeDinheiro[] = [{ id: 'a', motivo: 'Munição', valor: -25 }, { id: 'b', motivo: 'Pagamento', valor: 60 }]
const PARADO: RascunhoDeMovimento = { tipo: 'saida', valor: '25', motivo: 'Munição' }

function Viva({ id, inicial, rascunho = PARADO, recibo = RECIBO, ...resto }: { id?: string; inicial: number; rascunho?: RascunhoDeMovimento; recibo?: LancamentoDeDinheiro[] } & Partial<Pick<PropsCaixaDeDinheiro, 'desligado' | 'motivoDesligado' | 'data-estado'>>) {
  const [saldo, setSaldo] = useState(inicial)
  const [linhas, setLinhas] = useState(recibo)
  const [form, setForm] = useState(rascunho)
  return <div id={id} className="gal-din">
    <CaixaDeDinheiro {...resto} saldo={saldo} recibo={linhas} rascunho={form} aoMudar={setForm}
      aoConfirmar={m => {
        setLinhas(l => [{ id: String(l.length + 1), motivo: m.motivo, valor: m.tipo === 'saida' ? -m.valor : m.valor, antes: saldo }, ...l])
        setSaldo(m.saldo)
        setForm({ tipo: m.tipo, valor: '', motivo: '' })
      }} />
  </div>
}

const Mostra = ({ legenda, ...p }: { legenda: string } & Parameters<typeof Viva>[0]) =>
  <figure className="gal-mostra"><Viva {...p} /><figcaption>{legenda}</figcaption></figure>

export function GaleriaDinheiro() {
  return <main className="dv gal">
    <h1>Dinheiro</h1>
    <section className="gal-bloco"><Viva id="viva" inicial={140} /></section>
    <section className="gal-bloco">
      <h2>Estados da folha</h2>
      <div className="gal-din-grade">
        <Mostra id="parado" legenda="Parado" inicial={140} />
        <Mostra id="cima" legenda="Mouse em cima da alavanca" inicial={140} data-estado="cima" />
        <Mostra id="puxando" legenda="Puxando" inicial={140} data-estado="puxando" />
        <Mostra id="saiu" legenda="Saiu" inicial={115} data-estado="saiu" />
        <Mostra id="falta" legenda="Não dá" inicial={140} rascunho={{ ...PARADO, valor: '150' }} />
        <Mostra id="foco" legenda="Foco" inicial={140} data-estado="foco" />
        <Mostra id="vazio" legenda="Vazio" inicial={0} rascunho={{ tipo: 'entrada', valor: '', motivo: '' }} recibo={[]} />
        <Mostra id="desligado" legenda="Desligado" inicial={140} desligado motivoDesligado="Ficha só para leitura" />
      </div>
    </section>
    <section className="gal-bloco">
      <h2>Casos extremos</h2>
      <div className="gal-din-grade">
        <Mostra id="seis" legenda="Seis algarismos" inicial={987654} rascunho={{ tipo: 'entrada', valor: '9999', motivo: 'Recompensa do contrato no porto velho' }}
          recibo={[{ id: 'x', motivo: 'Recompensa do contrato no porto velho, dividida com o esquadrão', valor: 9999, antes: 977655 }]} />
        <Mostra id="quebrado" legenda="Centavos e falta grande" inicial={1234.5} rascunho={{ tipo: 'saida', valor: '999999', motivo: '' }} />
        <figure className="gal-mostra"><div className="gal-din-estreita"><Viva inicial={123456} /></div><figcaption>Em 300 de largura</figcaption></figure>
      </div>
    </section>
  </main>
}
