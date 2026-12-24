'use client'

import { useState } from 'react'
import { effects, forms } from '@rpg/catalog'
import '@rpg/ui/src/dossie'
import { Cartucho, EstojoDeCartuchos, IconeEssencia, VagaDeCartucho, type NomeIconeEssencia } from '@rpg/ui/src/dossie/cartuchos'
import '@rpg/ui/src/dossie/cartuchos/cartuchos.css'
import './galeriaCartuchos.css'

const FRASES: Record<NomeIconeEssencia, string> = {
  emanacao: 'sai do corpo.', 'fortificacao-revestimento': 'reforça corpo ou arma.', conjuracao: 'cria algo à parte.', manipulacao: 'controla o que existe.', transformacao: 'muda a forma.',
  dano: 'fere um alvo.', recuperacao: 'restaura PV ou PE.', protecao: 'reduz ou impede ataques.', condicao: 'prejudica o alvo.', movimentacao: 'desloca alvos.', construcao: 'cria estruturas.',
  fortificacao: 'reforça o que existe.', transmutacao: 'modifica o que existe.', percepcao: 'revela informações.', aceleracao: 'encurta o preparo.', duracao: 'faz durar mais.', espaco: 'alcança vários alvos.',
  aprimoramento: 'melhora testes.', acumulo: 'guarda para depois.', conversao: 'troca um recurso por outro.', transferencia: 'passa de um alvo a outro.', interrupcao: 'interrompe uma ação.',
}
const TODOS = [...forms.map(i => ({ ...i, tipo: 'forma' as const })), ...effects.map(i => ({ ...i, tipo: 'efeito' as const }))]
  .map(i => ({ tipo: i.tipo, nome: i.name, icone: i.id as NomeIconeEssencia, frase: FRASES[i.id as NomeIconeEssencia] }))
const item = (id: NomeIconeEssencia) => TODOS.find(i => i.icone === id)!
const nada = () => {}
const DANO = item('dano')

function Vivo() {
  const [formas, setFormas] = useState<NomeIconeEssencia[]>(['emanacao', 'fortificacao-revestimento'])
  const [efeitos, setEfeitos] = useState<NomeIconeEssencia[]>(['dano', 'protecao', 'condicao', 'movimentacao', 'acumulo'])
  const [escolhido, setEscolhido] = useState<NomeIconeEssencia | null>(null)
  const [novo, setNovo] = useState<NomeIconeEssencia | null>(null)
  const adicionar = (lista: NomeIconeEssencia[], mudar: typeof setFormas, tipo: 'forma' | 'efeito') => () => {
    const proximo = TODOS.find(i => i.tipo === tipo && !lista.includes(i.icone))!.icone
    setNovo(proximo); mudar([...lista, proximo])
  }
  const cartucho = (id: NomeIconeEssencia) => <Cartucho key={id} {...item(id)} nome={id === 'fortificacao-revestimento' ? 'Fortificação' : item(id).nome}
    escolhido={escolhido === id} entrando={novo === id} aoEscolher={() => setEscolhido(escolhido === id ? null : id)} />
  return <div className="gal-cartuchos-mesa">
    <EstojoDeCartuchos titulo="Formas">
      {formas.map(cartucho)}
      {formas.length < 3 && <VagaDeCartucho key="vaga" tipo="forma" aoEscolher={adicionar(formas, setFormas, 'forma')} />}
    </EstojoDeCartuchos>
    <EstojoDeCartuchos titulo={`Efeitos ${efeitos.length} de 7`}>
      {efeitos.map(cartucho)}
      {Array.from({ length: 7 - efeitos.length }, (_, i) => <VagaDeCartucho key={`vaga${i}`} aoEscolher={adicionar(efeitos, setEfeitos, 'efeito')} />)}
    </EstojoDeCartuchos>
  </div>
}

const Mostra = ({ legenda, children }: { legenda: string; children: React.ReactNode }) =>
  <figure className="gal-mostra">{children}<figcaption>{legenda}</figcaption></figure>

/** Entra de novo a cada clique, para ver o cartucho assentando. */
function Encaixando({ p }: { p: typeof DANO }) {
  const [vez, setVez] = useState(0)
  return <Mostra legenda="Encaixando (toque)"><Cartucho key={vez} {...p} berco entrando={vez > 0} aoEscolher={() => setVez(vez + 1)} rotulo="Encaixar de novo" /></Mostra>
}

export function GaleriaCartuchos() {
  return <>
    <h1>Cartuchos de forma e efeito</h1>
    <section className="gal-bloco" id="vivo"><Vivo /></section>
    <section className="gal-bloco" id="estados">
      <h2>Estados</h2>
      {(['efeito', 'forma'] as const).map(tipo => {
        const p = tipo === 'forma' ? item('emanacao') : DANO
        return <div className="gal-cartuchos-fila" key={tipo} id={`estados-${tipo}`}>
          <Mostra legenda="Normal"><Cartucho {...p} berco aoEscolher={nada} /></Mostra>
          <Mostra legenda="Mouse em cima"><Cartucho {...p} berco aoEscolher={nada} data-estado="cima" /></Mostra>
          <Mostra legenda="Escolhido"><Cartucho {...p} berco escolhido aoEscolher={nada} /></Mostra>
          <Mostra legenda="Vaga"><VagaDeCartucho tipo={tipo} berco aoEscolher={nada} /></Mostra>
          <Encaixando p={p} />
          <Mostra legenda="Apertado"><Cartucho {...p} berco aoEscolher={nada} data-estado="apertado" /></Mostra>
          <Mostra legenda="Foco"><Cartucho {...p} berco aoEscolher={nada} data-estado="foco" /></Mostra>
          <Mostra legenda="Desligado"><Cartucho {...p} berco aoEscolher={nada} disabled /></Mostra>
        </div>
      })}
    </section>
    <section className="gal-bloco" id="compactos">
      <h2>Compactos e casos extremos</h2>
      <div className="gal-cartuchos-fila">
        {(['dano', 'aprimoramento', 'transferencia', 'fortificacao-revestimento'] as const).map(id => <Cartucho key={id} {...item(id)} compacta aoEscolher={nada} />)}
        <Cartucho {...item('transformacao')} compacta escolhido aoEscolher={nada} />
        <VagaDeCartucho compacta tipo="forma" aoEscolher={nada} />
        <Cartucho {...DANO} compacta berco aoEscolher={nada} />
      </div>
      <div className="gal-cartuchos-fila">
        <Cartucho {...item('fortificacao-revestimento')} aoEscolher={nada} />
        <Cartucho {...item('aprimoramento')} frase="modifica capacidades, características ou resultados de testes." aoEscolher={nada} />
        <Cartucho {...item('conversao')} />
        <VagaDeCartucho />
        <VagaDeCartucho disabled aoEscolher={nada} />
      </div>
    </section>
    <section className="gal-bloco" id="todos">
      <h2>Todos os cartuchos</h2>
      <EstojoDeCartuchos titulo="Catálogo do livro">{TODOS.map(p => <Cartucho key={p.icone} {...p} aoEscolher={nada} />)}</EstojoDeCartuchos>
    </section>
    <section className="gal-bloco" id="icones">
      <h2>Ícones em 72, 24 e 16</h2>
      {['', 'gal-cartuchos-escuro'].map(c => <ul key={c} className={`gal-cartuchos-icones ${c}`}>
        {TODOS.map(p => <li key={p.icone}><div>{[72, 24, 16].map(t => <IconeEssencia key={t} nome={p.icone} tamanho={t} />)}</div>{p.nome}</li>)}
      </ul>)}
    </section>
  </>
}
