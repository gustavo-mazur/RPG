'use client'
import { useState } from 'react'
import type { DiceColor } from '@rpg/schemas'
import { Botao, CaixaDaCampanha, ContextoDoConjunto, EscolhaDoConjunto, RolagensDoDia, type Conjunto, type LinhaDoDia, type PessoaNaCaixa } from '@rpg/ui/src/dossie'

type Grupo = LinhaDoDia['grupos'][number]
const d = (faces: number, valor: number, mantido = true) => ({ faces, valor, mantido })
const TESTE = [d(20, 14), d(20, 7, false), d(6, 5), d(6, 2, false)]
const DEZ = [d(20, 20), d(20, 18), d(12, 12), d(12, 3), d(10, 10), d(10, 4), d(8, 8), d(6, 6), d(6, 1, false), d(4, 4)]
const SEIS: Grupo[] = Array.from({ length: 6 }, (_, i) => ({ dados: DEZ, total: 85 + i * 9 }))
const LONGO = 'Maximiliana Vasconcelos de Albuquerque Montenegro e Silva', TESTE_LONGO = 'Conjuração de Prisão de Fios Entrelaçados do Crepúsculo · Resistência contra efeito'
const linha = (id: string, nome: string, teste: string, cor: DiceColor, mais: Partial<LinhaDoDia> = {}): LinhaDoDia =>
  ({ id, nome, teste, cor, hora: '21:43', conjunto: 'circuito', oculta: false, grupos: [{ dados: TESTE, total: 19 }], ...mais })
const CHEIA: LinhaDoDia[] = [
  linha('1', 'Mestre', 'Guarda · Ataque', 'roxo', { oculta: true, podeRevelar: true, grupos: [{ dados: [d(20, 17)], total: 22 }] }),
  linha('2', 'Ana', 'Luta', 'azul'),
  linha('3', 'Brasa', 'Furtividade', 'vermelho', { oculta: true, hora: '21:40' }),
  linha('4', 'Mestre', 'Presságio', 'roxo', { revelada: true, conjunto: 'astrolabio', hora: '21:38', grupos: [{ dados: [d(12, 9), d(12, 11)], total: 20 }] }),
  linha('5', 'Nivaldo', 'Dano da machadinha', 'verde', { hora: '21:31', grupos: [{ dados: [d(8, 6), d(4, 2), d(6, 6)], total: null }] }),
  ...Array.from({ length: 12 }, (_, i) => linha('m' + i, ['Lia', 'Rafa', 'Duda'][i % 3], ['Reflexos', 'Percepção', 'Rolagem livre'][i % 3], (['ciano', 'rosa', 'branco'] as const)[i % 3], { hora: `20:${50 - i}` })),
]
const LISTAS: [string, LinhaDoDia[]][] = [
  ['cheia', CHEIA], ['vazia', []], ['seis grupos', [linha('s', 'Mestre', 'Corvos da torre', 'amarelo', { oculta: true, podeRevelar: true, grupos: SEIS }), CHEIA[1]]],
  ['longa', [linha('l', LONGO, TESTE_LONGO, 'rosa', { oculta: true, podeRevelar: true, grupos: [{ dados: DEZ, total: 1086 }] }),
    linha('p', 'Pneumoultramicroscopicossilicovulcanoconiose', 'Semespaconenhumnestetestequenaoterminanuncadeverdade', 'branco', { revelada: true }), CHEIA[1]]],
]

const NOMES = ['Ana', 'Brasa', 'Mestre', 'Nivaldo Epaminondas', 'Lia', 'Rafa', 'Duda'], CORES = ['azul', 'vermelho', 'roxo', 'verde', 'ciano', 'rosa', 'amarelo'] as const
const gente = (n: number): PessoaNaCaixa[] => NOMES.slice(0, n).map((nome, i) => ({
  id: nome, nome, vez: 1, parado: true, teste: ['Luta', 'Furtividade', 'Guarda · Ataque'][i % 3], conjunto: i % 3 === 2 ? 'astrolabio' : 'circuito', cor: CORES[i], total: 12 + i, oculta: i % 3 !== 0,
  dados: TESTE.map(x => ({ ...x, faces: x.faces as 20 })),
}))
const FRASE = 'O mestre rolou em segredo...'
const CASOS: [string, PessoaNaCaixa[], string?][] = [
  ['vazia', []], ['aviso', [], FRASE], ['um', gente(1), FRASE], ['quatro', gente(4)], ['quatro e aviso', gente(4), FRASE], ['sete e aviso', gente(7), FRASE],
  ['aviso longo', [], 'O mestre rolou em segredo, olhou para cada pessoa da mesa e fechou o livro bem devagar...'], ['longo com dados', gente(2), 'O mestre rolou em segredo, olhou para cada pessoa da mesa e fechou o livro bem devagar...'],
]

/** Peças da tela do mestre: a lista do dia, a caixa com aviso e a escolha dos dados fora do painel. */
export function GaleriaDaCampanha() {
  const [caso, trocar] = useState(1), [ocupado, ocupar] = useState<string | null>(null)
  const [conjunto, aoTrocar] = useState<Conjunto>('circuito'), [cor, aoPintar] = useState<DiceColor>('roxo')
  const [, pessoas, aviso] = CASOS[caso]
  return <>
    <h1>Rolagens da campanha</h1>
    {/* Uma caixa só, com os casos em botões: cada uma é uma cena 3D. */}
    <section className="gal-bloco"><h2>Caixa</h2>
      <div className="gal-pecas" style={{ marginBottom: 20 }}>{CASOS.map(([nome], i) => <Botao key={nome} tipo="pequeno" aria-pressed={i === caso} onClick={() => trocar(i)}>{nome}</Botao>)}</div>
      <div id="campanha-caixa" style={{ width: 'min(545px, 100%)', height: 262 }}><CaixaDaCampanha pessoas={pessoas} aviso={aviso} /></div>
    </section>
    <section className="gal-bloco"><h2>Escolha dos dados</h2>
      <div id="campanha-escolha" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <ContextoDoConjunto value={{ conjunto, cor, aoTrocar, aoPintar, usadas: ['azul', 'vermelho'] }}><EscolhaDoConjunto /></ContextoDoConjunto>
      </div>
    </section>
    <section className="gal-bloco"><h2>Rolagens do dia</h2><div className="gal-pecas" style={{ alignItems: 'start' }}>
      {[300, 380, 460].flatMap(largura => LISTAS.map(([nome, itens]) => <figure key={nome + largura} className="gal-mostra" style={{ width: largura, maxWidth: '100%', gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div data-lista={`${nome}-${largura}`} style={{ width: '100%', height: 620 }}>
          <RolagensDoDia itens={itens} ocupado={ocupado} aoRevelar={id => { ocupar(id); setTimeout(() => ocupar(null), 1500) }} vazio="Ninguém rolou dados nas últimas 12 horas" />
        </div><figcaption>{nome}, {largura} px</figcaption>
      </figure>))}
    </div></section>
  </>
}
