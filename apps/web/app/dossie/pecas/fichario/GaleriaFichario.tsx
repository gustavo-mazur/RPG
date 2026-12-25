'use client'

import '@rpg/ui/src/dossie'
import { useState } from 'react'
import { Fichario, PlacaDeNota, notasVisiveis, type AreaDoFichario, type NotaDoFichario } from '@rpg/ui/src/dossie/fichario'
import { AREAS, DOZE, LONGA, MUITAS, NOTAS } from './exemplos'
import '../../galeria.css'
import './fichario.css'

const nada = () => {}

function Viva({ id, areas: aInicio = AREAS, notas: nInicio = NOTAS, area: area0 = null, leitura, motivo }:
  { id: string; areas?: AreaDoFichario[]; notas?: NotaDoFichario[]; area?: string | null; leitura?: boolean; motivo?: string }) {
  const [areas, setAreas] = useState(aInicio)
  const [notas, setNotas] = useState(nInicio)
  const [area, setArea] = useState<string | null>(area0)
  const [nota, setNota] = useState<string | null>(notasVisiveis(nInicio, area0)[0]?.id ?? null)
  const [vez, setVez] = useState(0)
  return <div id={`fichario-${id}`}>
    <Fichario areas={areas} notas={notas} area={area} nota={nota} somenteLeitura={leitura} motivoSemNova={motivo} situacao="Texto salvo"
      aoEscolherArea={a => { setArea(a); setNota(notasVisiveis(notas, a)[0]?.id ?? null) }} aoEscolherNota={setNota}
      aoCriarArea={nome => { setAreas(l => [...l, { id: `nova${vez}`, nome }]); setVez(vez + 1); setArea(`nova${vez}`); setNota(null) }}
      aoRenomearArea={(i, nome) => setAreas(l => l.map(a => a.id === i ? { ...a, nome } : a))}
      aoExcluirArea={i => { setAreas(l => l.filter(a => a.id !== i)); setNotas(l => l.map(n => n.areaId === i ? { ...n, areaId: null } : n)); setArea(null) }}
      aoCriarNota={a => { setNotas(l => [{ id: `nota${vez}`, areaId: a, titulo: '', texto: '', quando: '24/12, 09:00' }, ...l]); setNota(`nota${vez}`); setVez(vez + 1) }}
      aoMudarNota={(i, m) => setNotas(l => l.map(n => n.id === i ? { ...n, ...m } : n))}
      aoFixar={(i, fixada) => setNotas(l => l.map(n => n.id === i ? { ...n, fixada } : n))}
      aoExcluir={i => { const resto = notas.filter(n => n.id !== i); setNotas(resto); setNota(notasVisiveis(resto, area)[0]?.id ?? null) }} />
  </div>
}

const sessao = { id: 'e', titulo: 'Sessão 3', texto: '' }

export function GaleriaFichario() {
  const [volta, setVolta] = useState(0)
  return <main className="dv gal gal-fichario">
    <h1>Fichário</h1>
    <section className="gal-bloco">
      <p><button type="button" className="dv-nativo gal-fichario-recomecar" onClick={() => setVolta(volta + 1)}>Recomeçar</button></p>
      <Viva key={volta} id="viva" />
    </section>
    <section className="gal-bloco"><h2>Estados da folha</h2>
      <div id="fichario-estados" className="gal-fichario-estados">
        {([['Normal', {}], ['Mouse em cima', { estado: 'cima' }], ['Escolhida', { escolhida: true }], ['Fixada', { escolhida: true, fixada: true }], ['Foco', { estado: 'foco' }], ['Excluída', { estado: 'rasgada' }]] as const).map(([nome, e]) =>
          <figure key={nome}><ul><PlacaDeNota nota={{ ...sessao, fixada: 'fixada' in e }} escolhida={'escolhida' in e} estado={'estado' in e ? e.estado : undefined} aoEscolher={nada} /></ul><figcaption>{nome}</figcaption></figure>)}
      </div>
      <p>A nota excluída rasga nos furos: exclua uma no fichário de cima.</p>
    </section>
    <section className="gal-bloco"><h2>Sem nenhuma nota</h2><Viva id="vazia" notas={[]} /></section>
    <section className="gal-bloco"><h2>40 notas</h2><Viva id="muitas" notas={MUITAS} motivo="Exemplo de aviso: limite de notas atingido." /></section>
    <section className="gal-bloco"><h2>Título longo e texto de várias páginas</h2><Viva id="longa" notas={[LONGA, ...NOTAS]} /></section>
    <section className="gal-bloco"><h2>12 áreas</h2><Viva id="doze" areas={DOZE} area="x6" notas={NOTAS} /></section>
    <section className="gal-bloco"><h2>Somente leitura</h2><Viva id="leitura" leitura area="sessoes" /></section>
  </main>
}
