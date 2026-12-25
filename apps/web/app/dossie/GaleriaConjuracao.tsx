'use client'

import { Botao, Carta, FichaDeConjuracao, Manifestacao, Manifestacoes, MaoDeCartas, Selo, type Desfecho, type LaudoDeTeste, type PropsFichaDeConjuracao } from '@rpg/ui/src/dossie'
import { CaixaDeDados, type LanceSorteado } from '@rpg/ui/src/caixa-dados/CaixaDeDados'
import { useState, type ReactNode } from 'react'
import { CARTAS, LAUDO, LONGA, SINAIS, TECNICAS, TEXTO_LONGO, TEXTO_MEDIO } from './exemplosConjuracao'
import './conjuracao.css'

const nada = () => {}
const Mostra = ({ nome, children }: { nome: string; children: ReactNode }) => <figure className="gal-mostra">{children}<figcaption>{nome}</figcaption></figure>
const absorver = { ...TECNICAS[0], aoEscolher: nada }
const carta = { nome: 'Superação', naipe: 'espadas', custo: 1, texto: 'Texto da carta escrito pelo jogador.', motivo: SINAIS.absorver } as const
const NAIPES = [['Superação', 'espadas', 'Espadas, Ataque'], ['Controle', 'copas', 'Copas, Controle'], ['Erosão', 'paus', 'Paus, Efeitos'], ['Aceleração', 'ouros', 'Ouros, Utilidade']] as const
const ficha: PropsFichaDeConjuracao = {
  nome: 'Absorver', dt: 12, parcelas: [{ nome: 'Técnica', valor: 2 }], total: 2, desfecho: 'sucesso', aoMudarDesfecho: nada,
  pe: { antes: 5, depois: 3 }, aoRolar: nada, aoConjurar: nada, aoVoltar: nada, nivel: 4,
}
const comCarta = { ...ficha, dt: 13, parcelas: [...ficha.parcelas, { nome: 'Superação', valor: 1 }], total: 3, pe: { antes: 5, depois: 2 } }
const muitas = { ...ficha, nome: LONGA.nome, dt: 34, total: 24, pe: { antes: 38, depois: 14 }, parcelas: [{ nome: 'Técnica', valor: 12 }, ...CARTAS.slice(3).map(c => ({ nome: c.nome, valor: c.custo }))] }

export function GaleriaConjuracao() {
  return <>
    <Faixa />
    <SemCusto />
    <section id="conj-manifestacao" className="gal-bloco">
      <h2>Manifestações</h2>
      <div className="gal-bilhetes">
        {TECNICAS.map(t => <Mostra key={t.nome} nome="Normal"><Manifestacao {...t} aoEscolher={nada} /></Mostra>)}
        <Mostra nome="Mouse em cima"><Manifestacao {...absorver} data-estado="cima" /></Mostra>
        <Mostra nome="Foco"><Manifestacao {...absorver} data-estado="foco" /></Mostra>
        <Mostra nome="Selecionada"><Manifestacao {...absorver} escolhida /></Mostra>
        <Mostra nome="Usada"><Manifestacao {...absorver} usada /></Mostra>
        <Mostra nome="PE insuficiente"><Manifestacao {...absorver} falta="Faltam 2 PE" /></Mostra>
        <Mostra nome="PE insuficiente, selecionada"><Manifestacao {...absorver} escolhida falta="Faltam 2 PE" /></Mostra>
        <Mostra nome="Desligada"><Manifestacao {...absorver} disabled /></Mostra>
        <Mostra nome="Texto longo, 12 PE"><Manifestacao {...LONGA} aoEscolher={nada} /></Mostra>
        <Mostra nome="Sem nome, sem frase"><Manifestacao nome="" motivo={SINAIS.peso} custo={4} aoEscolher={nada} /></Mostra>
      </div>
      <Compactas />
      <h3>Selo de 1 a 12 PE</h3>
      <div className="gal-selos">{Array.from({ length: 12 }, (_, i) => <Mostra key={i} nome={`${i + 1} PE`}><Selo custo={i + 1} motivo={Object.values(SINAIS)[i % 3]} tamanho={84} titulo={`Selo de ${i + 1} PE`} /></Mostra>)}</div>
      <div className="gal-selos gal-escuro">{[1, 2, 3, 5, 8, 12].map(n => <Selo key={n} custo={n} motivo={SINAIS.absorver} tamanho={64} />)}<Selo custo={3} motivo={SINAIS.peso} tamanho={34} /><Selo custo={12} motivo={SINAIS.peso} tamanho={34} /></div>
    </section>
    <section id="conj-carta" className="gal-bloco">
      <h2>Cartas</h2>
      <div className="gal-cartas" id="conj-naipes">{NAIPES.map(([nome, naipe, rotulo]) => <Mostra key={naipe} nome={rotulo}><Carta {...carta} nome={nome} naipe={naipe} /></Mostra>)}</div>
      <h3>Estados</h3>
      <div className="gal-cartas" id="conj-carta-estados">
        <Mostra nome="Normal"><Carta {...carta} /></Mostra>
        <Mostra nome="Levantada"><Carta {...carta} data-estado="cima" /></Mostra>
        <Mostra nome="Foco"><Carta {...carta} data-estado="foco" /></Mostra>
        <Mostra nome="Selecionada"><Carta {...carta} escolhida /></Mostra>
        <Mostra nome="Usada"><Carta {...carta} usada /></Mostra>
        <Mostra nome="Não conhecida"><Carta {...carta} conhecida={false} /></Mostra>
      </div>
      <h3>Textos longos</h3>
      <div className="gal-cartas" id="conj-carta-longa">
        <Mostra nome="Texto médio"><Carta {...carta} nome="Laço" naipe="copas" texto={TEXTO_MEDIO} /></Mostra>
        <Mostra nome="Texto longo, rola"><Carta {...carta} nome="Fortificação corporal" naipe="ouros" custo={12} texto={TEXTO_LONGO} /></Mostra>
        <Mostra nome="Nome longo, selecionada"><Carta {...carta} nome="Desmaterialização" naipe="paus" texto={TEXTO_MEDIO} escolhida /></Mostra>
        <Mostra nome="Vazia"><Carta {...carta} nome="" texto="" /></Mostra>
      </div>
      <Gestos />
    </section>
    <section id="conj-mao" className="gal-bloco">
      <h2>Mão de cartas</h2>
      <div className="gal-maos">{[0, 1, 4, 9].map(n => <Mostra key={n} nome={n === 1 ? '1 carta' : `${n} cartas`}><Mao n={n} /></Mostra>)}</div>
    </section>
    <section id="conj-ficha" className="gal-bloco">
      <h2>Ficha de conjuração</h2>
      <div className="gal-fichas">
        <Mostra nome="Pronta"><FichaDeConjuracao {...ficha} /></Mostra>
        <Mostra nome="Com carta"><FichaDeConjuracao {...comCarta} /></Mostra>
        <Mostra nome="Sucesso"><FichaDeConjuracao {...ficha} carimbo="sucesso" /></Mostra>
        <Mostra nome="Falha, com carta"><FichaDeConjuracao {...comCarta} desfecho="falha" carimbo="falha" /></Mostra>
        <Mostra nome="Interrupção"><FichaDeConjuracao {...ficha} desfecho="interrupcao" total={1} pe={{ antes: 5, depois: 4 }} carimbo="interrupcao" /></Mostra>
        <Mostra nome="PE insuficiente"><FichaDeConjuracao {...ficha} pe={{ antes: 0, depois: null }} falta="Faltam 2 PE" /></Mostra>
        <Mostra nome="Laudo"><FichaDeConjuracao {...ficha} laudo={LAUDO} /></Mostra>
        <Mostra nome="Laudo com ajuste, sem veredito"><FichaDeConjuracao {...ficha} laudo={{ ...LAUDO, nome: 'Percepção', ajuste: -2, total: 16, veredito: undefined }} /></Mostra>
        <Mostra nome="Laudo com nove dados"><FichaDeConjuracao {...ficha} laudo={{ ...LAUDO, ajuste: 12, total: 58, dados: ([20, 12, 12, 10, 10, 8, 6, 4, 4] as const).map((faces, i) => ({ faces, valor: faces - 1, conta: i < 4 })) }} /></Mostra>
        <Mostra nome="Nível alto"><FichaDeConjuracao {...muitas} /></Mostra>
        <Mostra nome="Nível alto, conjurada"><FichaDeConjuracao {...muitas} carimbo="interrupcao" /></Mostra>
        <Mostra nome="Nada escolhido"><FichaDeConjuracao {...ficha} nome="" dt={null} parcelas={[]} total={0} /></Mostra>
      </div>
    </section>
  </>
}

function Compactas() {
  const [escolhida, setEscolhida] = useState<number>(1)
  const nomes = ['Absorver', 'Peso morto', 'Bocejo', 'Eco', 'Desmaterialização progressiva', 'Muralha', 'Véu', 'Queda lenta', 'Contrapeso', 'Silêncio', 'Maré', 'Última palavra']
  return <><h3>Compactas, para muitas manifestações</h3>
    <div id="conj-compactas"><Manifestacoes rotulo="Manifestações compactas" compactas>{nomes.map((nome, i) => <li key={nome}>
      <Manifestacao compacta nome={nome} motivo={Object.values(SINAIS)[i % 3]} custo={i + 1} escolhida={escolhida === i} usada={i === 3} falta={i > 9 ? `Faltam ${i - 8}` : undefined} aoEscolher={() => setEscolhida(i)} />
    </li>)}</Manifestacoes></div></>
}

function Gestos() {
  const [usadas, setUsadas] = useState(false)
  return <><h3>Gesto de cada naipe ao usar</h3>
    <div className="gal-cartas" id="conj-gestos">{NAIPES.map(([nome, naipe]) => <Carta key={naipe} {...carta} nome={nome} naipe={naipe} usada={usadas} />)}</div>
    <p className="gal-acao"><Botao tipo="pequeno" onClick={() => setUsadas(!usadas)}>{usadas ? 'Desvirar' : 'Usar as quatro'}</Botao></p></>
}

function Mao({ n }: { n: number }) {
  const [escolhidas, setEscolhidas] = useState<string[]>(n === 9 ? ['aceleracao'] : [])
  return <div className="gal-mao"><MaoDeCartas rotulo={`Mão de ${n}`} motivo={SINAIS.absorver} cartas={CARTAS.slice(0, n).map(c => ({ ...c, escolhida: escolhidas.includes(c.id) }))}
    aoEscolher={id => setEscolhidas(e => e.includes(id) ? e.filter(x => x !== id) : [...e, id])} /></div>
}

/** Custo ainda não preenchido: mostra "?" e não aceita clique. */
function SemCusto() {
  const [cliques, setCliques] = useState(0)
  const clicou = () => setCliques(n => n + 1)
  return <section id="conj-sem-custo" className="gal-bloco">
    <h2>Sem custo</h2>
    <div className="gal-faixa">
      <Manifestacoes rotulo="Manifestações sem custo">
        <li><Manifestacao {...TECNICAS[0]} custo={null} aoEscolher={clicou} /></li>
        <li><Manifestacao {...TECNICAS[1]} aoEscolher={clicou} /></li>
        <li><Manifestacao {...TECNICAS[2]} custo={null} compacta aoEscolher={clicou} /></li>
      </Manifestacoes>
      <div className="gal-mao"><MaoDeCartas rotulo="Mão com carta sem custo" motivo={SINAIS.absorver} cartas={CARTAS.slice(0, 4).map((c, i) => i === 1 ? { ...c, custo: null } : c)} aoEscolher={clicou} /></div>
    </div>
    <p role="status">Cliques aceitos: {cliques}</p>
  </section>
}

const PE_CHEIO = 9
const sortear = (faces: number) => 1 + Math.floor(Math.random() * faces)

/** Faixa de cima e de baixo da tela Jogar. As contas daqui são de exemplo: na ficha elas vêm das regras. */
function Faixa() {
  const [qual, setQual] = useState(0)
  const [cartas, setCartas] = useState<string[]>([])
  const [usadas, setUsadas] = useState<string[]>([])
  const [desfecho, setDesfecho] = useState<Desfecho>('sucesso')
  const [pe, setPe] = useState(PE_CHEIO)
  const [feita, setFeita] = useState<{ desfecho: Desfecho; vez: number; qual: number; total: number; antes: number } | null>(null)
  const [vezes, setVezes] = useState(0)
  const [arcano, setArcano] = useState(false)
  const [lance, setLance] = useState<LanceSorteado | null>(null)
  const [laudo, setLaudo] = useState<LaudoDeTeste | null>(null)

  const tecnica = TECNICAS[qual], naMao = CARTAS.slice(0, 4)
  const extras = naMao.filter(c => cartas.includes(c.id))
  const cheio = tecnica.custo + extras.reduce((s, c) => s + c.custo, 0)
  const pagar = desfecho === 'interrupcao' ? Math.ceil(cheio / 2) : cheio
  const falta = !feita && pagar > pe ? `Faltam ${pagar - pe} PE` : undefined
  const recomecar = () => { setFeita(null); setUsadas([]); setLaudo(null); setLance(null) }
  const escolher = (i: number) => { recomecar(); setCartas([]); setQual(i) }
  const alternar = (id: string) => {
    if (feita) { recomecar(); setCartas([id]); return }
    setCartas(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id])
  }
  const conjurar = () => {
    if (pagar > pe) return
    const vez = vezes + 1
    setVezes(vez); setFeita({ desfecho, vez, qual, total: pagar, antes: pe }); setPe(pe - pagar); setUsadas(cartas); setLance(null)
  }
  const rolar = () => {
    const vez = vezes + 1, sorte = ([20, 4, 4, 6] as const).map(faces => ({ faces, valor: sortear(faces) }))
    const melhores = sorte.slice(1).map((d, i) => ({ i: i + 1, valor: d.valor })).sort((a, b) => b.valor - a.valor).slice(0, 2).map(d => d.i)
    const dados = sorte.map((d, i) => ({ ...d, conta: i === 0 || melhores.includes(i) })), dt = 10 + cheio
    const total = dados.reduce((s, d) => s + (d.conta ? d.valor : 0), 0)
    setVezes(vez)
    setLance({ id: vez, dados: dados.map(({ faces, valor, conta }) => ({ faces, valor, mantido: conta })) })
    setLaudo({ id: vez, nome: 'Conjuração', dados, total, veredito: total >= dt ? `Passou na DT ${dt}` : `Não passou na DT ${dt}` })
  }

  return <section id="conj-faixa" className="gal-bloco">
    <h2>Conjurar na tela Jogar (1517 × 418)</h2>
    <p className="gal-acao"><label><input type="checkbox" checked={arcano} onChange={e => setArcano(e.target.checked)} /> Dados do Astrolábio Arcano</label></p>
    <div className="gal-faixa">
      <Manifestacoes rotulo="Manifestações">{TECNICAS.map((t, i) => <li key={t.nome}>
        <Manifestacao {...t} escolhida={i === qual} usada={feita?.qual === i} falta={i !== feita?.qual && t.custo > pe ? `Faltam ${t.custo - pe} PE` : undefined} aoEscolher={() => escolher(i)} />
      </li>)}</Manifestacoes>
      <div className="gal-faixa-baixo">
        <MaoDeCartas motivo={tecnica.motivo} aoEscolher={alternar} cartas={naMao.map(c => ({ ...c, escolhida: cartas.includes(c.id), usada: usadas.includes(c.id) }))} />
        <div className="gal-caixa"><CaixaDeDados conjunto={arcano ? 'astrolabio' : 'circuito'} custo={cheio} motivo={tecnica.motivo} inscricao={tecnica.nome} conjuracao={feita?.desfecho ?? 'pronto'} lance={lance} /></div>
        <FichaDeConjuracao nivel={4} nome={tecnica.nome} dt={10 + cheio} parcelas={[{ nome: 'Técnica', valor: tecnica.custo }, ...extras.map(c => ({ nome: c.nome, valor: c.custo }))]}
          total={feita?.total ?? pagar} desfecho={desfecho} aoMudarDesfecho={d => { if (feita) recomecar(); setDesfecho(d) }}
          pe={feita ? { antes: feita.antes, depois: feita.antes - feita.total } : { antes: pe, depois: falta ? null : pe - pagar }}
          falta={falta} carimbo={feita?.desfecho} vez={feita?.vez} laudo={laudo} aoRolar={rolar} aoConjurar={conjurar} aoVoltar={() => { setLaudo(null); setLance(null) }} />
      </div>
    </div>
    <p className="gal-acao"><Botao tipo="pequeno" onClick={() => { recomecar(); setCartas([]); setPe(PE_CHEIO) }}>Recomeçar com {PE_CHEIO} PE</Botao></p>
  </section>
}
