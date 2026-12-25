'use client'

import { useRef, useState } from 'react'
import '@rpg/ui/src/dossie'
import { CaixaDoBaralho, Compartimento, type CartaDoBaralho, type PropsCompartimento } from '@rpg/ui/src/dossie/baralho'
import './baralhoGaleria.css'

const MOTIVO = 'M5 8Q12 3 19 8M5 16Q12 21 19 16'
const TEXTO = 'Texto da carta escrito pelo jogador.'
const carta = (id: string, nome: string, naipe: CartaDoBaralho['naipe'], mais: Partial<CartaDoBaralho> = {}): CartaDoBaralho =>
  ({ id, nome, naipe, custo: 1, texto: TEXTO, naMao: true, ...mais })
const FOLHA = [carta('s', 'Superação', 'espadas'), carta('i', 'Intensificar', 'espadas'), carta('e', 'Erosão', 'paus'), carta('a', 'Aceleração', 'ouros')]
const MUITAS = [
  ...Array.from({ length: 12 }, (_, i) => carta(`m${i}`, `Carta de exemplo ${i + 1}`, 'espadas', { naMao: i % 4 === 0 })),
  carta('l', 'Reconfiguração permanente', 'copas', { custo: 10, texto: `${TEXTO} `.repeat(6), conhecida: false, naMao: false }),
]

type Naipes = CartaDoBaralho['naipe'][]
function Viva({ inicio, dominios, conhece, leva }: { inicio: CartaDoBaralho[]; dominios: Naipes; conhece?: number; leva?: number }) {
  const [cartas, setCartas] = useState(inicio)
  const [dominados, setDominados] = useState<Naipes>(dominios)
  const n = useRef(0)
  return <CaixaDoBaralho cartas={cartas} dominados={dominados} motivo={MOTIVO} conhece={conhece} leva={leva}
    aoCriar={naipe => { const id = `nova${++n.current}`; setCartas(c => [...c, { id, nome: '', naipe, custo: null, naMao: true }]); return id }}
    aoMudar={(id, m) => setCartas(c => c.map(x => x.id === id ? { ...x, ...m } : x))}
    aoExcluir={id => setCartas(c => c.filter(x => x.id !== id))}
    aoDominar={(naipe, d) => setDominados(l => d ? [...l, naipe] : l.filter(x => x !== naipe))} />
}

const uma = [FOLHA[0]]
const nada = () => {}
const ESTADOS: [string, Partial<PropsCompartimento>][] = [
  ['Guardada', { cartas: [{ ...FOLHA[0], naMao: false }] }],
  ['Mouse em cima', { cartas: [{ ...FOLHA[0], naMao: false }], forcar: { id: 's', estado: 'cima' } }],
  ['Na mão', { cartas: uma }],
  ['Foco', { cartas: uma, forcar: { id: 's', estado: 'foco' } }],
  ['Escolhida', { cartas: uma, escolhida: 's' }],
  ['Sem custo', { cartas: [{ ...FOLHA[0], custo: null }] }],
  ['Não conhecida', { cartas: [{ ...FOLHA[0], naMao: false, conhecida: false }] }],
  ['Vaga', { cartas: [] }],
  ['Naipe fechado', { naipe: 'copas', cartas: [], dominado: false }],
  ['Persiana abrindo', { naipe: 'copas', cartas: [], abrindo: true }],
  ['Naipe dominado', { naipe: 'copas', cartas: [] }],
]

export function GaleriaBaralho() {
  return <main className="dv gal">
    <h1>Caixa do baralho</h1>
    <section className="gal-bloco" id="baralho-viva"><Viva inicio={FOLHA} dominios={['espadas', 'paus', 'ouros']} conhece={4} leva={4} /></section>
    <section className="gal-bloco" id="estados">
      <h2>Estados</h2>
      <div className="gal-baralho">
        {ESTADOS.map(([legenda, p]) => <figure key={legenda}>
          <div className="dv-baralho"><ul className="dv-baralho-naipes gal-um-naipe">
            <Compartimento naipe="espadas" cartas={[]} dominado motivo={MOTIVO} aoCriar={nada} aoDominar={nada} {...p} />
          </ul></div>
          <figcaption>{legenda}</figcaption>
        </figure>)}
      </div>
    </section>
    <section className="gal-bloco" id="nenhum"><h2>Nenhum naipe</h2><Viva inicio={[]} dominios={[]} /></section>
    <section className="gal-bloco" id="um"><h2>Um naipe</h2><Viva inicio={uma} dominios={['espadas']} /></section>
    <section className="gal-bloco" id="extremos"><h2>Quatro naipes, muitas cartas</h2><div className="gal-baixa"><Viva inicio={MUITAS} dominios={['espadas', 'copas', 'paus', 'ouros']} conhece={4} leva={2} /></div></section>
  </main>
}
