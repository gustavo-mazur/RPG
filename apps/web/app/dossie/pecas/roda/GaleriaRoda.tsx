'use client'

import { useState } from 'react'
import '@rpg/ui/src/dossie'
import { RodaDeAspectos, RodaPequena, type Aspecto, type ValoresDosAspectos } from '@rpg/ui/src/dossie/roda'
import './galeriaRoda.css'

const FOLHA: ValoresDosAspectos = { combate: 1, defesa: 2, criacao: 0, introspeccao: 2, manipulacao: 0, adaptacao: 0 }
const ZERO: ValoresDosAspectos = { combate: 0, defesa: 0, criacao: 0, introspeccao: 0, manipulacao: 0, adaptacao: 0 }

function Viva({ inicio = FOLHA, limite = 2, aberto = null, editavel = true, total }:
  { inicio?: ValoresDosAspectos; limite?: number; aberto?: Aspecto | null; editavel?: boolean; total?: number }) {
  const [valores, setValores] = useState(inicio)
  const [escolhido, setEscolhido] = useState(aberto)
  const sobra = total === undefined ? undefined : total - Object.values(valores).reduce((a, b) => a + b, 0)
  return <RodaDeAspectos valores={valores} limite={limite} escolhido={escolhido} aoEscolher={setEscolhido}
    editavel={editavel} podeAumentar={sobra === undefined || sobra > 0}
    motivo={sobra === 0 ? 'Não há pontos para distribuir.' : undefined}
    aoMudar={(a, v) => setValores(x => ({ ...x, [a]: v }))} />
}

export const GaleriaRoda = () => <main className="dv gal">
  <h1>Roda de aspectos</h1>
  <section id="viva" className="gal-bloco"><Viva /></section>
  <section id="estados" className="gal-bloco">
    <h2>Estados da folha</h2>
    <div className="gal-roda-estados">
      <figure id="normal" className="gal-mostra"><Viva /><figcaption>Normal</figcaption></figure>
      <figure id="escolhido" className="gal-mostra"><Viva aberto="defesa" limite={3} /><figcaption>Escolhido, limite 3, como na folha</figcaption></figure>
      <figure id="leitura" className="gal-mostra"><Viva aberto="introspeccao" editavel={false} /><figcaption>Só leitura, sem botões</figcaption></figure>
      <figure id="semponto" className="gal-mostra"><Viva aberto="criacao" total={5} /><figcaption>Sem pontos para gastar</figcaption></figure>
    </div>
  </section>
  <section id="extremos" className="gal-bloco">
    <h2>Casos extremos</h2>
    <div className="gal-roda-estados">
      <figure className="gal-mostra"><Viva inicio={ZERO} aberto="manipulacao" /><figcaption>Vazia</figcaption></figure>
      <figure className="gal-mostra"><Viva inicio={{ combate: 6, defesa: 5, criacao: 4, introspeccao: 3, manipulacao: 2, adaptacao: 1 }} limite={6} aberto="introspeccao" /><figcaption>Limite 6</figcaption></figure>
    </div>
  </section>
  <section id="pequenas" className="gal-bloco">
    <h2>Roda pequena</h2>
    <div className="gal-pecas">
      {[64, 96, 120].map(t => <RodaPequena key={t} valores={FOLHA} tamanho={t} />)}
      <RodaPequena valores={ZERO} tamanho={96} />
      <RodaPequena valores={{ combate: 4, defesa: 3, criacao: 2, introspeccao: 1, manipulacao: 4, adaptacao: 0 }} limite={4} tamanho={120} />
    </div>
  </section>
</main>
