'use client'

import { useState } from 'react'
import '@rpg/ui/src/dossie'
import { CartaoDoPersonagem, ListaDeJogadores, type JogadorDaCampanha } from '@rpg/ui/src/dossie'
import { FOTOS } from '../../exemplosIdentidade'
import '../../galeria.css'

const nada = () => {}
const r = (valor: number, maximo: number) => ({ valor, maximo })
const JOGADORES: JogadorDaCampanha[] = [
  { id: 'duda', nome: 'Duda', fichas: 1 }, { id: 'lia', nome: 'Lia', fichas: 2 }, { id: 'rafa', nome: 'Rafa', fichas: 0 },
  { id: 'longo', nome: 'Maria Eduarda de Albuquerque Montenegro', fichas: 1 },
]
const grade = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 440px), 1fr))', gap: 20, alignItems: 'start' }

export function GaleriaMesa() {
  const [jogadores, setJogadores] = useState(JOGADORES)
  return <>
    <h1>Mesa do mestre</h1>
    <section className="gal-bloco"><h2>Cartões</h2><div id="mestre-cartoes" style={grade}>
      <CartaoDoPersonagem nome="Nivaldo Epaminondas" jogador="Duda" foto={FOTOS.comum} defesa={16} pv={r(17, 17)} pe={r(5, 6)} sobrecarga={r(0, 3)} aoAbrir={nada} />
      <CartaoDoPersonagem situacao="em-criacao" nome="Irene Salgado" jogador="Lia" foto={FOTOS.clara} aoAbrir={nada} />
      <CartaoDoPersonagem situacao="em-criacao" nome="" jogador="Rafa" />
      <CartaoDoPersonagem situacao="em-criacao" nome="Maximiliana Vasconcelos de Albuquerque" jogador="Maria Eduarda de Albuquerque Montenegro" aoAbrir={nada} />
      <CartaoDoPersonagem situacao="sem-ficha" jogador="Rafa" />
      <CartaoDoPersonagem situacao="sem-ficha" jogador="Maria Eduarda de Albuquerque Montenegro" />
    </div></section>
    <section className="gal-bloco"><h2>Jogadores ({jogadores.length})</h2><div id="mestre-jogadores">
      <ListaDeJogadores jogadores={jogadores} aoRemover={id => setJogadores(l => l.filter(j => j.id !== id))} />
    </div></section>
    <section className="gal-bloco"><h2>Só leitura e vazia</h2><div id="mestre-vazia">
      <ListaDeJogadores jogadores={JOGADORES.slice(0, 2)} /><br /><ListaDeJogadores jogadores={[]} />
    </div></section>
  </>
}
