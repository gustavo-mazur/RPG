'use client'

import '@rpg/ui/src/dossie'
import { PastaDeCampanha, type Pessoa, type PropsPasta } from '@rpg/ui/src/dossie/campanha'
import '@rpg/ui/src/dossie/campanha/campanha.css'
import { useState } from 'react'
import { FOTOS } from '../../exemplosIdentidade'
import './campanha.css'

const p = (id: string, nome: string, foto: Pessoa['foto'] = FOTOS.comum, jogador?: string): Pessoa => ({ id, nome, foto, jogador })
const TRES = [p('celia', 'Célia do Arquivo', FOTOS.comum, 'Téo'), p('zeca', 'Zeca Fontes', FOTOS.clara, 'Mara'), p('irene', 'Irene Salgado', FOTOS.ilustracao, 'Lia')]
const NIVALDO = p('nivaldo', 'Nivaldo Epaminondas', FOTOS.comum, 'Duda')
const gente = (n: number) => Array.from({ length: n }, (_, i) => ({ ...TRES[i % 3], id: `g${i}` }))
const LONGO = 'A longa vigília de quem espera o último ônibus da linha 42 depois do fim de tudo'
const nada = () => {}

type Quem = 'ficha' | 'vaga' | 'fora'
/** Peças vivas: abrir, convidar, levar ficha, sair e criar, com o estado guardado aqui. */
function Viva() {
  const [aviso, setAviso] = useState('')
  const [quem, setQuem] = useState<Quem>('ficha')
  const [some, setSome] = useState(false)
  const [nova, setNova] = useState<{ criando: boolean; erro?: string; titulo?: string; falhar: boolean }>({ criando: false, falhar: false })
  const [mesa, setMesa] = useState(TRES)
  const [volta, setVolta] = useState(0)
  const criar = (titulo: string) => {
    setNova(n => ({ ...n, criando: true, erro: undefined }))
    setTimeout(() => setNova(n => n.falhar ? { criando: false, falhar: false, erro: 'Sem conexão com o servidor.' } : { criando: false, falhar: false, titulo }), 600)
  }
  return <>
    <div className="gal-campanha-grade" key={volta}>
      <PastaDeCampanha tipo="mestre" titulo="Turno da madrugada" personagens={mesa} aoAbrir={() => setAviso('Abriu Turno da madrugada')}
        aoConvidar={() => { setAviso('Convite pedido'); setMesa(m => [...m, ...gente(1).map(g => ({ ...g, id: `novo${m.length}` }))]) }} />
      {nova.titulo === undefined
        ? <PastaDeCampanha key="nova" tipo="nova" aoCriar={criar} criando={nova.criando} erro={nova.erro} />
        : <PastaDeCampanha key="nova" tipo="mestre" titulo={nova.titulo} personagens={[]} aoAbrir={() => setAviso(`Abriu ${nova.titulo}`)} aoConvidar={() => setAviso('Convite pedido')} />}
      {quem === 'fora' && some ? <p className="gal-campanha-fora">Você saiu da campanha.</p>
        : <PastaDeCampanha tipo="jogador" titulo="O andar que não existe" mestre="Helena" colegas={TRES} eu={quem === 'ficha' ? NIVALDO : null}
          aoAbrir={() => setAviso('Abriu O andar que não existe')} aoLevarFicha={() => { setQuem('ficha'); setAviso('Ficha na campanha') }}
          aoSair={() => { setQuem(some ? 'fora' : 'vaga'); setAviso('Saiu da campanha') }} depoisDeSair={some ? 'some' : 'vaga'} />}
    </div>
    <p className="gal-campanha-controles">
      <button type="button" data-testid="recomecar" onClick={() => { setVolta(v => v + 1); setQuem('ficha'); setMesa(TRES); setNova({ criando: false, falhar: false }); setAviso('') }}>Recomeçar</button>
      <label><input type="checkbox" checked={some} onChange={e => setSome(e.target.checked)} data-testid="some" />A pasta sai da lista</label>
      <label><input type="checkbox" checked={nova.falhar} onChange={e => setNova(n => ({ ...n, falhar: e.target.checked }))} data-testid="falhar" />Falhar ao criar</label>
    </p>
    <p role="status">{aviso}</p>
  </>
}

const Caso = ({ nome, ...props }: PropsPasta & { nome: string }) =>
  <figure className="gal-mostra gal-campanha-caso" data-caso={nome}><PastaDeCampanha {...props} /><figcaption>{nome}</figcaption></figure>

const jogador = { tipo: 'jogador', titulo: 'O andar que não existe', mestre: 'Helena', colegas: TRES, aoAbrir: nada, aoLevarFicha: nada, aoSair: nada } as const
const mestre = { tipo: 'mestre', titulo: 'Turno da madrugada', aoAbrir: nada, aoConvidar: nada } as const

export function GaleriaCampanha() {
  return <>
    <h1>Pasta de campanha</h1>
    <section id="campanha-viva" className="gal-bloco"><Viva /></section>
    <section className="gal-bloco"><h2>Lista com seis pastas</h2>
      <div id="campanha-lista" className="gal-campanha-grade">
        <PastaDeCampanha {...mestre} personagens={TRES} />
        <PastaDeCampanha {...jogador} eu={NIVALDO} />
        <PastaDeCampanha tipo="nova" aoCriar={nada} />
        <PastaDeCampanha {...jogador} titulo="Elevador de serviço" mestre="Mara" eu={null} colegas={gente(1)} />
        <PastaDeCampanha {...mestre} titulo="Arquivo morto" personagens={[]} />
        <PastaDeCampanha {...mestre} titulo="Maré de dentro" personagens={gente(8)} />
      </div>
    </section>
    <section className="gal-bloco"><h2>Estados</h2>
      <div className="gal-campanha-grade">
        <Caso nome="Normal" {...jogador} eu={NIVALDO} />
        <Caso nome="Mouse em cima" {...jogador} eu={NIVALDO} data-estado="cima" />
        <Caso nome="Sem ficha" {...jogador} eu={null} />
        <Caso nome="Você saiu" {...jogador} saiu />
        <Caso nome="Criando" tipo="nova" aoCriar={nada} criando />
        <Caso nome="Erro ao criar" tipo="nova" aoCriar={nada} erro="Sem conexão com o servidor." />
      </div>
    </section>
    <section className="gal-bloco"><h2>Casos extremos</h2>
      <div id="campanha-extremos" className="gal-campanha-grade">
        <Caso nome="Título de 80 letras, mestre" {...mestre} titulo={LONGO} personagens={[p('m', 'Maximiliana Vasconcelos de Albuquerque', null), ...gente(2)]} />
        <Caso nome="Título de 80 letras, jogador" {...jogador} titulo={LONGO} mestre="Maria Eduarda de Albuquerque Montenegro" eu={p('m', 'Maximiliana Vasconcelos de Albuquerque', null)} colegas={gente(8)} />
        <Caso nome="Nenhum personagem" {...mestre} personagens={[]} />
        <Caso nome="Um personagem" {...mestre} personagens={gente(1)} />
        <Caso nome="Oito personagens" {...mestre} personagens={gente(8)} />
        <Caso nome="Quatorze personagens" {...mestre} personagens={gente(14)} />
        <Caso nome="Sem foto" {...jogador} eu={p('n', 'Nivaldo Epaminondas', null)} colegas={TRES.map(t => ({ ...t, foto: null }))} />
        <Caso nome="Ninguém mais" {...jogador} eu={NIVALDO} colegas={[]} />
      </div>
    </section>
  </>
}
