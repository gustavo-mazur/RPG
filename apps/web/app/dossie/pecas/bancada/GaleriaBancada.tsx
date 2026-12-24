'use client'

import { useState } from 'react'
import '@rpg/ui/src/dossie'
import { BancadaDeManifestacao, type PropsBancada, type Tecnica } from '@rpg/ui/src/dossie/bancada'
import '@rpg/ui/src/dossie/bancada/bancada.css'
import '@rpg/ui/src/dossie/cartuchos/cartuchos.css'
import '@rpg/ui/src/dossie/conjuracao/conjuracao.css'
import { SINAIS } from '../../exemplosConjuracao'
import { ABSORVER, BOCEJO, calcular, DOZE, LONGO } from './exemplos'
import './bancada.css'

function Viva({ inicial, mais, ...resto }: { inicial: Tecnica; mais?: boolean } & Partial<PropsBancada>) {
  const [t, setT] = useState<Tecnica | null>(inicial)
  const [aviso, setAviso] = useState('')
  if (!t) return <p className="gal-bancada-aviso">Manifestação excluída. <button type="button" onClick={() => setT(inicial)}>Trazer de volta</button></p>
  const conta = calcular(t)
  // Só no teste de espaço: o livro permite dois adicionais (p. 46).
  const efeitos = mais ? t.efeitos.map((_, i) => conta.efeitos[i]) : conta.efeitos
  return <div>
    <BancadaDeManifestacao {...conta} efeitos={efeitos} tecnica={t} sinal={SINAIS.absorver} aoMudar={m => { setT({ ...t, ...m }); setAviso('') }}
      aoUsar={() => setAviso(`${t.nome} foi para Jogar.`)} aoExcluir={() => setT(null)} {...resto} />
    <p className="gal-bancada-aviso" role="status">{aviso}</p>
  </div>
}

const Caso = ({ id, legenda, children }: { id: string; legenda: string; children: React.ReactNode }) =>
  <figure className="gal-mostra gal-bancada-caso" id={id}>{children}<figcaption>{legenda}</figcaption></figure>

export function GaleriaBancada() {
  return <>
    <h1>Bancada de manifestação</h1>
    <section className="gal-bloco" id="vivo"><Viva inicial={ABSORVER} /></section>
    <section className="gal-bloco" id="estados">
      <h2>Estados</h2>
      <div className="gal-bancada-estados">
        <Caso id="falta" legenda="Falta o efeito"><Viva inicial={{ ...ABSORVER, efeitos: [null, 'acumulo', null] }} /></Caso>
        <Caso id="mudou" legenda="Mudou o custo: toque em + ao lado de Efeitos"><Viva inicial={ABSORVER} /></Caso>
        <Caso id="pronta" legenda="Pronta"><Viva inicial={{ ...ABSORVER, efeitos: ['protecao', 'acumulo', null], subtotal: 3 }} /></Caso>
        <Caso id="vazia" legenda="Vazia"><Viva inicial={{ ...ABSORVER, nome: '', descricao: '', forma: null, efeitos: [null, null, null], subtotal: null }} /></Caso>
        <Caso id="desligada" legenda="Desligada"><Viva inicial={ABSORVER} disabled /></Caso>
        <Caso id="excluindo" legenda="Confirmando a exclusão"><Viva inicial={ABSORVER} confirmando /></Caso>
      </div>
    </section>
    <section className="gal-bloco" id="extremos">
      <h2>Casos extremos</h2>
      <Caso id="um" legenda="Um efeito, custo 1"><Viva inicial={BOCEJO} /></Caso>
      <Caso id="doze" legenda="Custo 12: efeitos 7, ação livre +2, extremo +3, DT 22"><Viva inicial={DOZE} /></Caso>
      <Caso id="longo" legenda="Texto longo"><Viva inicial={LONGO} /></Caso>
      <Caso id="muitos" legenda="Só para testar o espaço: o livro permite dois efeitos adicionais">
        <Viva mais inicial={{ ...DOZE, efeitos: ['construcao', 'protecao', 'protecao', 'fortificacao', 'duracao', 'espaco'] }} />
      </Caso>
    </section>
  </>
}
