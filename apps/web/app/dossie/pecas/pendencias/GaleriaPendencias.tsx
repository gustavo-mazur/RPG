'use client'

import '@rpg/ui/src/dossie'
import { AmostraDaTira, QuadroDePendencias, type Pendencia } from '@rpg/ui/src/dossie/pendencias'
import '@rpg/ui/src/dossie/pendencias/pendencias.css'
import { useState } from 'react'
import './pendencias-galeria.css'

// Frases da folha 34.
const FOLHA: Pendencia[] = [
  { id: 'graus', etapa: 3, texto: 'Eleve duas perícias ao grau 2.' },
  { id: 'habilidades', etapa: 4, texto: 'Escolha três habilidades.' },
  { id: 'manifestacao', etapa: 5, texto: 'Dê um nome à manifestação.' },
  { id: 'proficiencias', etapa: 6, texto: 'Escolha exatamente 2 proficiências.' },
  { id: 'ajustes', etapa: 6, texto: 'Informe o motivo de cada ajuste da mesa.' },
]
const MUITAS: Pendencia[] = [
  { id: 'longa', etapa: 2, texto: 'Distribua os pontos de atributo e de aspecto que ainda sobram e escolha qual atributo vale para a Sobrecarga antes de continuar a criação.' },
  { id: 'nome', etapa: 1, texto: 'Dê um nome ao personagem.' },
  ...Array.from({ length: 12 }, (_, i) => ({ ...FOLHA[i % 5]!, id: `m${i}` })),
]
const nada = () => {}

function Vivo() {
  const [lista, setLista] = useState(FOLHA)
  const [ida, setIda] = useState('')
  return <div className="gal-pendencias-vivo">
    <div className="gal-pendencias-acoes">
      <button type="button" data-acao="resolver" onClick={() => setLista(l => l.slice(1))}>Resolver a primeira</button>
      <button type="button" data-acao="meio" onClick={() => setLista(l => l.filter((_, i) => i !== 1))}>Resolver a segunda</button>
      <button type="button" data-acao="tres" onClick={() => setLista(l => l.slice(3))}>Resolver três</button>
      <button type="button" data-acao="todas" onClick={() => setLista([])}>Resolver todas</button>
      <button type="button" data-acao="surgir" onClick={() => setLista(l => [...l, FOLHA.find(p => !l.some(x => x.id === p.id)) ?? l[0]!].filter((p, i, t) => t.indexOf(p) === i))}>Surgir pendência</button>
      <button type="button" data-acao="recomecar" onClick={() => { setLista(FOLHA); setIda('') }}>Recomeçar</button>
    </div>
    <QuadroDePendencias pendencias={lista} aoEscolher={p => setIda(`Ir para a etapa ${p.etapa}.`)} />
    <p role="status">{ida}</p>
  </div>
}

const Mostra = ({ legenda, id, children }: { legenda: string; id: string; children: React.ReactNode }) =>
  <figure id={`gal-pendencias-${id}`}>{children}<figcaption>{legenda}</figcaption></figure>

export function GaleriaPendencias() {
  return <>
    <section className="gal-bloco" id="pendencias-vivo"><h2>Falta preencher</h2><Vivo /></section>
    <section className="gal-bloco" id="pendencias-estados">
      <h2>Estados</h2>
      <div className="gal-pendencias-estados">
        <Mostra id="pendente" legenda="Pendente"><AmostraDaTira p={FOLHA[0]!} estado="pendente" /></Mostra>
        <Mostra id="cima" legenda="Mouse em cima"><AmostraDaTira p={FOLHA[0]!} estado="cima" /></Mostra>
        <Mostra id="foco" legenda="Foco no teclado"><AmostraDaTira p={FOLHA[0]!} estado="foco" /></Mostra>
        <Mostra id="resolvida" legenda="Resolvida"><AmostraDaTira p={FOLHA[0]!} estado="resolvida" /></Mostra>
        <Mostra id="nada" legenda="Nada pendente"><QuadroDePendencias pendencias={[]} aoEscolher={nada} rotulo="Nada pendente" /></Mostra>
      </div>
    </section>
    <section className="gal-bloco" id="pendencias-extremos">
      <h2>Casos extremos</h2>
      <div className="gal-pendencias-estados">
        <Mostra id="uma" legenda="Uma pendência"><QuadroDePendencias pendencias={FOLHA.slice(0, 1)} aoEscolher={nada} rotulo="Uma pendência" /></Mostra>
        <Mostra id="muitas" legenda="Catorze, com frase longa"><QuadroDePendencias pendencias={MUITAS} aoEscolher={nada} rotulo="Catorze pendências" /></Mostra>
      </div>
    </section>
  </>
}
