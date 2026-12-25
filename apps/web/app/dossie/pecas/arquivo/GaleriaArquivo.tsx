'use client'

import '@rpg/ui/src/dossie'
import { useState } from 'react'
import { CrachaDoArquivo, GavetaDePersonagens, type PersonagemDoArquivo, type PropsCrachaDoArquivo, type RascunhoDoArquivo } from '@rpg/ui/src/dossie/arquivo'
import { ENORME, ETAPAS, MUITOS, PERSONAGENS, RASCUNHOS } from './exemplos'
import '../../galeria.css'
import './arquivo.css'

const nada = () => {}

function Viva({ id, personagens: inicio, rascunhos: rInicio = [], ocupado }:
  { id: string; personagens: PersonagemDoArquivo[]; rascunhos?: RascunhoDoArquivo[]; ocupado?: string }) {
  const [personagens, setPersonagens] = useState(inicio)
  const [rascunhos, setRascunhos] = useState(rInicio)
  const [abrindo, setAbrindo] = useState<string>()
  const [copias, setCopias] = useState(0)
  return <div id={id} className="gal-arquivo-tela">
    <GavetaDePersonagens personagens={personagens} rascunhos={rascunhos} etapas={ETAPAS} ocupado={ocupado} abrindo={abrindo}
      aoCriar={() => { setRascunhos(l => [...l, { id: `novo${copias}`, nome: '', etapa: 1 }]); setCopias(c => c + 1) }}
      aoAbrir={i => { setAbrindo(i); setTimeout(() => setAbrindo(undefined), 1200) }} aoContinuar={nada}
      aoDuplicar={i => {
        const p = personagens.find(x => x.id === i), r = rascunhos.find(x => x.id === i)
        if (p) setPersonagens(l => [...l, { ...p, id: `copia${copias}` }])
        if (r) setRascunhos(l => [...l, { ...r, id: `copia${copias}` }])
        setCopias(c => c + 1)
      }}
      aoExcluir={i => { setPersonagens(l => l.filter(x => x.id !== i)); setRascunhos(l => l.filter(x => x.id !== i)) }} />
  </div>
}

const um: Omit<PropsCrachaDoArquivo, 'aoAbrir' | 'aoDuplicar' | 'aoExcluir'> = (({ id: _, ...p }) => p)(PERSONAGENS[0])
const ESTADOS: [string, Partial<PropsCrachaDoArquivo>][] = [
  ['Normal', {}], ['Mouse em cima', { estado: 'cima' }], ['Abrindo', { abrindo: true }], ['Excluindo', { triturando: true }],
  ['Confirmando', { estado: 'confirmando' }], ['Ação em andamento', { desligado: true, estado: 'cima' }],
  ['Sem foto', { foto: null }], ['Nome enorme, nível 10', (({ id: _, ...p }) => p)(ENORME)],
]

export function GaleriaArquivo() {
  return <main className="dv gal gal-arquivo">
    <h1>Arquivo de personagens</h1>
    <section className="gal-bloco"><h2>Para mexer: 4 em jogo e 2 rascunhos</h2><Viva id="viva" personagens={PERSONAGENS} rascunhos={RASCUNHOS} /></section>
    <section className="gal-bloco" id="estados"><h2>Estados da folha</h2>
      <div className="gal-arquivo-estados">{ESTADOS.map(([nome, extra], i) => <figure key={nome} id={`estado${i}`}>
        <div><CrachaDoArquivo {...um} {...extra} aoAbrir={nada} aoDuplicar={nada} aoExcluir={nada} /></div><figcaption>{nome}</figcaption>
      </figure>)}</div>
    </section>
    <section className="gal-bloco"><h2>Gaveta vazia</h2><Viva id="vazia" personagens={[]} /></section>
    <section className="gal-bloco"><h2>Um personagem</h2><Viva id="uma" personagens={PERSONAGENS.slice(0, 1)} /></section>
    <section className="gal-bloco"><h2>12 personagens e rascunhos</h2><Viva id="muitas" personagens={MUITOS} rascunhos={[...RASCUNHOS, { id: 'r3', nome: 'Joaquim Ferreira dos Anjos Nascimento Sobrinho', etapa: 6 }, { id: 'r4', nome: 'Ruth', etapa: 7 }]} /></section>
    <section className="gal-bloco"><h2>Duplicando</h2><Viva id="ocupada" personagens={PERSONAGENS.slice(0, 2)} rascunhos={RASCUNHOS} ocupado="Duplicando a ficha…" /></section>
  </main>
}
