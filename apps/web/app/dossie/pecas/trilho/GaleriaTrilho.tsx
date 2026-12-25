'use client'

import '@rpg/ui/src/dossie'
import { Prensa, TrilhoDeEtapas, type Etapa, type SituacaoDaEtapa } from '@rpg/ui/src/dossie/trilho'
import { useState } from 'react'
import '../../galeria.css'
import './trilho.css'

const NOMES = ['Perfil', 'Atributos e aspectos', 'Perícias', 'Habilidades', 'Essência e cartas', 'Equipamentos', 'Revisão']
const etapas = (s: (SituacaoDaEtapa | number)[]): Etapa[] => NOMES.map((nome, i) => {
  const v = s[i] ?? 'a-fazer'
  return { id: nome, nome, situacao: typeof v === 'number' ? 'falta' : v, faltam: typeof v === 'number' ? v : undefined }
})
const FOLHA: (SituacaoDaEtapa | number)[] = ['completa', 'completa', 'a-fazer', 1]
const TUDO: SituacaoDaEtapa[] = NOMES.map(() => 'completa')

function Viva({ id, inicial = FOLHA, em = 2 }: { id: string; inicial?: (SituacaoDaEtapa | number)[]; em?: number }) {
  const [lista, setLista] = useState(() => etapas(inicial))
  const [atual, setAtual] = useState(NOMES[em])
  const [concluida, setConcluida] = useState(false)
  const muda = (todas: boolean, situacao: SituacaoDaEtapa) => {
    setLista(l => l.map(e => todas || e.id === atual ? { id: e.id, nome: e.nome, situacao } : e))
    if (situacao !== 'completa') setConcluida(false)
  }
  return <div id={`trilho-${id}`}>
    <TrilhoDeEtapas etapas={lista} atual={atual} aoIr={setAtual} concluida={concluida}
      podeConcluir={lista.every(e => e.situacao === 'completa')} aoConcluir={() => setConcluida(true)} />
    <p className="gal-trilho33-acoes">
      <button type="button" data-acao="completar" onClick={() => muda(false, 'completa')}>Completar a etapa atual</button>
      <button type="button" data-acao="desfazer" onClick={() => muda(false, 'a-fazer')}>Desfazer a etapa atual</button>
      <button type="button" data-acao="tudo" onClick={() => muda(true, 'completa')}>Completar tudo</button>
      <button type="button" data-acao="recomecar" onClick={() => { setLista(etapas(inicial)); setAtual(NOMES[em]); setConcluida(false) }}>Recomeçar</button>
    </p>
  </div>
}

function Uma({ id, legenda, situacao, atual, estado }: { id: string; legenda: string; situacao: SituacaoDaEtapa; atual?: boolean; estado?: 'cima' | 'foco' }) {
  const etapa: Etapa = { id: 'p', numero: 3, nome: 'Perícias', situacao, faltam: situacao === 'falta' ? 1 : undefined, 'data-estado': estado }
  return <figure id={`trilho-${id}`} className="gal-mostra gal-trilho33-uma">
    <TrilhoDeEtapas etapas={[etapa]} atual={atual ? 'p' : ''} aoIr={() => {}} />
    <figcaption>{legenda}</figcaption>
  </figure>
}

export function GaleriaTrilho() {
  return <main className="dv gal">
    <h1>Trilho de etapas</h1>
    <section className="gal-bloco"><Viva id="viva" /></section>
    <section className="gal-bloco">
      <h2>Estados da folha</h2>
      <div className="gal-trilho33-fila">
        <Uma id="afazer" legenda="A fazer" situacao="a-fazer" />
        <Uma id="cima" legenda="Mouse em cima" situacao="a-fazer" estado="cima" />
        <Uma id="atual" legenda="Atual" situacao="a-fazer" atual />
        <Uma id="completa" legenda="Completa" situacao="completa" />
        <Uma id="falta" legenda="Falta 1" situacao="falta" />
        <Uma id="foco" legenda="Foco" situacao="a-fazer" estado="foco" />
      </div>
      <div className="gal-trilho33-fila">
        <figure id="travada" className="gal-mostra"><Prensa podeConcluir={false} motivo="Falta 1 habilidade." aoConcluir={() => {}} /><figcaption>Travada</figcaption></figure>
        <figure id="solta" className="gal-mostra"><Prensa podeConcluir motivo="" aoConcluir={() => {}} /><figcaption>Destravada</figcaption></figure>
        <figure id="carimbando" className="gal-mostra"><Prensa podeConcluir concluida data-estado="carimbando" motivo="" aoConcluir={() => {}} /><figcaption>Carimbando</figcaption></figure>
        <figure id="carimbada" className="gal-mostra"><Prensa podeConcluir concluida motivo="" aoConcluir={() => {}} /><figcaption>Concluída</figcaption></figure>
      </div>
    </section>
    <section className="gal-bloco">
      <h2>Casos extremos</h2>
      <h3>Tudo por fazer</h3><Viva id="nada" inicial={[]} em={0} />
      <h3>Tudo completo</h3><Viva id="cheio" inicial={TUDO} em={6} />
      <h3>Falta 12</h3><Viva id="doze" inicial={[1, 12, 12, 3, 12, 2, 1]} em={3} />
      <h3>Nenhuma etapa clicável</h3>
      <div id="parado"><TrilhoDeEtapas etapas={etapas(FOLHA)} atual="Perícias" aoConcluir={() => {}} /></div>
    </section>
  </main>
}
