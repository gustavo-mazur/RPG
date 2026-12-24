'use client'

import { useState } from 'react'
import '@rpg/ui/src/dossie'
import { ArteBraco, ArteOlho, BaiaDeImplantes, ModuloDeImplante, type Implante } from '@rpg/ui/src/dossie/implantes'
import '@rpg/ui/src/dossie/implantes/implantes.css'
import './implantes-galeria.css'

// Exemplos. Cada implante instalado tira 2 do limite (p. 23), ou 1 com Implantes Adaptados (p. 33).
const olho: Implante = { id: 'olho', nome: 'Olho de vigia', detalhe: 'Fora do corpo, cibernético', custo: 2, instalado: false, arte: <ArteOlho /> }
const braco: Implante = { id: 'braco', nome: 'Braço de reforço', detalhe: 'Instalado há 12 dias, cibernético', custo: 1, arte: <ArteBraco /> }
const placa: Implante = { id: 'placa', nome: 'Placa subdérmica', detalhe: 'Instalado há 3 dias', custo: 2 }
const muitos: Implante[] = Array.from({ length: 7 }, (_, i) => ({ id: `m${i}`, nome: i === 2 ? 'Regulador de Essência da coluna vertebral' : `Implante ${i + 1}`, detalhe: 'Instalado há 30 dias, cibernético', custo: 1 }))
const nada = () => {}

function Viva() {
  const [lista, setLista] = useState<Implante[]>([{ ...olho, instalado: true, detalhe: 'Instalado há 2 dias, cibernético' }, braco])
  const [removendo, setRemovendo] = useState<string>()
  const [usada, setUsada] = useState(2)
  const [n, setN] = useState(0)
  const limite = 8 - lista.reduce((s, i) => s + (i.instalado === false ? 0 : i.custo), 0)
  return <>
    <BaiaDeImplantes implantes={lista} limite={Math.max(0, limite)} usada={usada} removendo={removendo}
      semEspaco={limite < 2 ? 'O limite não comporta outro implante' : undefined}
      aoAdicionar={() => { setLista(l => [...l, { ...placa, id: `p${n}` }]); setN(n + 1) }}
      aoAbrir={id => setLista(l => l.map(i => i.id === id ? { ...i, instalado: i.instalado === false, detalhe: i.instalado === false ? 'Instalado há 0 dias' : 'Fora do corpo' } : i))}
      aoPedirRemocao={setRemovendo} aoCancelar={() => setRemovendo(undefined)}
      aoRemover={id => { setLista(l => l.filter(i => i.id !== id)); setRemovendo(undefined) }} aoExplicarLimite={nada} />
    <p className="gal-acao">Sobrecarga atual: <button type="button" onClick={() => setUsada(u => Math.max(0, u - 1))}>menos</button> {usada} <button type="button" onClick={() => setUsada(u => u + 1)}>mais</button>. Tocar no módulo o põe dentro ou fora do corpo.</p>
  </>
}

function Muitos() {
  const [lista, setLista] = useState(muitos)
  const [removendo, setRemovendo] = useState<string>()
  return <div className="gal-implantes-baixa"><BaiaDeImplantes implantes={lista} limite={20 - lista.length} usada={9} removendo={removendo}
    aoPedirRemocao={setRemovendo} aoCancelar={() => setRemovendo(undefined)}
    aoRemover={id => { setLista(l => l.filter(i => i.id !== id)); setRemovendo(undefined) }} /></div>
}

const Estado = ({ nome, children }: { nome: string; children: React.ReactNode }) => <figure className="gal-mostra">{children}<figcaption>{nome}</figcaption></figure>

export function GaleriaImplantes() {
  return <main className="dv gal gal-implantes">
    <h1>Implantes</h1>
    <section className="gal-bloco" id="viva"><h2>Para mexer</h2><Viva /></section>
    <section className="gal-bloco" id="folha"><h2>Como na folha</h2>
      <BaiaDeImplantes implantes={[{ ...olho }, braco]} limite={3} usada={3} aoPedirRemocao={nada} />
    </section>
    <section className="gal-bloco" id="estados"><h2>Estados</h2>
      <div className="gal-implantes-estados">
        <Estado nome="Vaga"><ModuloDeImplante solta /></Estado>
        <Estado nome="Mouse em cima"><ModuloDeImplante solta data-estado="cima" /></Estado>
        <Estado nome="Encaixado"><ModuloDeImplante solta implante={{ ...olho, instalado: true, detalhe: 'Instalado, cibernético' }} aoPedirRemocao={nada} /></Estado>
        <Estado nome="Removendo"><ModuloDeImplante solta removendo implante={{ ...olho, instalado: true, detalhe: 'Instalado, cibernético' }} /></Estado>
        <Estado nome="Fora do corpo"><ModuloDeImplante solta implante={olho} aoPedirRemocao={nada} /></Estado>
        <Estado nome="Foco"><ModuloDeImplante solta data-estado="foco" implante={braco} aoPedirRemocao={nada} /></Estado>
        <Estado nome="Sem espaço"><ModuloDeImplante solta semEspaco="O limite não comporta outro implante" /></Estado>
        <Estado nome="Desligado"><ModuloDeImplante solta disabled implante={braco} aoPedirRemocao={nada} /></Estado>
      </div>
    </section>
    <section className="gal-bloco" id="pequeno"><h2>Limite 0, sem implantes e desligada</h2>
      <BaiaDeImplantes implantes={[]} limite={0} usada={0} disabled motivo="Ficha só para leitura: quem edita é quem joga com ela." />
    </section>
    <section className="gal-bloco" id="excesso"><h2>Limite 1, acima do limite</h2>
      <BaiaDeImplantes implantes={[placa]} limite={1} usada={3} semEspaco="O limite não comporta outro implante" aoPedirRemocao={nada} />
    </section>
    <section className="gal-bloco" id="muitos"><h2>Nível 10, muitos implantes</h2>
      <Muitos />
    </section>
  </main>
}
