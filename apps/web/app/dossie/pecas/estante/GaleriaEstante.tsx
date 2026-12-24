'use client'

import { useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { EstanteDeHabilidades, PastaDeHabilidade, type PropsPastaDeHabilidade } from '@rpg/ui/src/dossie/estante'
import '@rpg/ui/src/dossie/estante/estante.css'
import { DEFESA, MANIPULACAO, type Exemplo } from './exemplos'
import './estanteGaleria.css'

/** A regra fica aqui, na vitrine: a peça só recebe o que mostrar. */
function Viva({ exemplos, valorInicial }: { exemplos: Exemplo[]; valorInicial: number }) {
  const [valor, setValor] = useState(valorInicial)
  const [aprendidas, setAprendidas] = useState<string[]>(['Guardião'])
  return <>
    <p className="gal-par">
      <Botao tipo="pequeno" disabled={valor <= 1} onClick={() => setValor(valor - 1)}>Menos um ponto</Botao>
      <Botao tipo="pequeno" disabled={valor >= 3} onClick={() => setValor(valor + 1)}>Mais um ponto</Botao>
    </p>
    <EstanteDeHabilidades aspecto="defesa" valor={valor}>
      {exemplos.map(e => {
        const sabe = aprendidas.includes(e.nome)
        const falta = e.nivel > valor && !sabe ? e.nivel - valor : 0
        return <PastaDeHabilidade key={e.nome} {...e} faltam={falta} falta={falta ? `Falta Defesa ${e.nivel}. Você tem ${valor}.` : undefined}
          estado={sabe ? 'aprendida' : falta ? 'bloqueada' : 'disponivel'} aoAprender={() => setAprendidas([...aprendidas, e.nome])} />
      })}
    </EstanteDeHabilidades>
  </>
}

const guardiao = DEFESA[3]
const ESTADOS: [string, Partial<PropsPastaDeHabilidade>][] = [
  ['Disponível', {}],
  ['Mouse em cima', { 'data-estado': 'cima' }],
  ['Foco', { 'data-estado': 'foco' }],
  ['Aprendida', { estado: 'aprendida' }],
  ['Bloqueada', { estado: 'bloqueada', faltam: 1, falta: 'Falta Defesa 2. Você tem 1.' }],
  ['Bloqueada por pré-requisito', { ...DEFESA[0], estado: 'bloqueada', falta: 'Falta ser treinado em Medicina e um kit de primeiros socorros.' }],
  ['Destravando', { 'data-estado': 'destravando' }],
  ['Desligada', { disabled: true }],
]

export function GaleriaEstante() {
  return <main className="dv gal">
    <h1>Estante de habilidades</h1>
    <section className="gal-bloco">
      <div className="gal-estante">
        <div id="viva"><Viva exemplos={DEFESA} valorInicial={2} /></div>
        <div id="estados">{ESTADOS.map(([legenda, p]) => <figure key={legenda} className="gal-solta">
          <EstanteDeHabilidades aspecto="defesa" valor={2} semPlaca><PastaDeHabilidade {...guardiao} {...p} /></EstanteDeHabilidades>
          <figcaption>{legenda}</figcaption>
        </figure>)}</div>
      </div>
    </section>
    <section className="gal-bloco" id="extremos">
      <h2>Casos extremos</h2>
      <div className="gal-estante">
        <div className="gal-estante-alta" id="rola">
          <EstanteDeHabilidades aspecto="manipulacao" valor={3}>
            {MANIPULACAO.map((e, i) => <PastaDeHabilidade key={e.nome} {...e} abertaDeInicio={i === 5} />)}
          </EstanteDeHabilidades>
        </div>
        <div id="longa"><EstanteDeHabilidades aspecto="manipulacao" valor={10}>
          <PastaDeHabilidade {...MANIPULACAO[5]} estado="aprendida" abertaDeInicio />
          <PastaDeHabilidade nome="Acuidade com Armas Brancas" nivel={10} estado="bloqueada" faltam={9} falta="Falta Combate 10. Você tem 1." texto="No ataque corpo a corpo com arma, rerrola um dado de perícia à escolha e fica com o novo resultado." />
          <PastaDeHabilidade nome="Acuidade com Armas Brancas" nivel={1} estado="aprendida" texto="No ataque corpo a corpo com arma, rerrola um dado de perícia à escolha e fica com o novo resultado." />
        </EstanteDeHabilidades></div>
        <div><EstanteDeHabilidades aspecto="introspeccao" valor={0} /></div>
      </div>
    </section>
  </main>
}
