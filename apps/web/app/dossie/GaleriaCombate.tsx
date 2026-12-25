'use client'

import {
  Abas, AcaoTopo, Ataque, BarraTopo, Botao, BotaoMetal, Condicao, Condicoes, Golpes, Habilidade, Habilidades, Icone, IconeCombate, MarcaAspecto, NOME_ASPECTO, Painel,
  EtiquetaDePendencias, Reacao, RiscoTopo, Rodada, Rolete, Salvamento, VagaCondicao, type Aspecto, type CondicaoAtiva, type PropsGolpe, type PropsHabilidade, type SituacaoSalvamento,
} from '@rpg/ui/src/dossie'
import { useState, type ReactNode } from 'react'
import { ABAS, ATAQUES, CONDICOES, HABILIDADES, MUITAS_HABILIDADES, MUITOS_ATAQUES, REACOES, TONTO, type Golpe, type Hab } from './exemplos-combate'
import './combate.css'

const nada = () => {}
const Mostra = ({ nome, children }: { nome: string; children: ReactNode }) =>
  <figure className="gal-mostra">{children}<figcaption>{nome}</figcaption></figure>
const Bloco = ({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) =>
  <section id={id} className="gal-bloco"><h2>{titulo}</h2>{children}</section>

const ESTADOS: [string, Partial<PropsGolpe>][] = [
  ['Normal', {}], ['Mouse em cima', { 'data-estado': 'cima' }], ['Pressionado', { 'data-estado': 'apertado' }], ['Foco', { 'data-estado': 'foco' }],
  ['Escolhido', { escolhido: true }], ['Resultado', { escolhido: true, resultado: 17 }], ['Desligado', { disabled: true }],
]
const ESTADOS_HABILIDADE: [string, Partial<PropsHabilidade>][] = [
  ['Normal', {}], ['Mouse em cima', { 'data-estado': 'cima' }], ['Foco', { 'data-estado': 'foco' }], ['Usada neste turno', { usada: true }],
  ['Sem recurso', { impedimento: 'Falta 1 PE' }], ['Sempre ativa, sem ação', { acao: undefined, custo: 'Sempre ativa' }],
]
const habilidade = ({ texto, acao, ...h }: Hab): PropsHabilidade => ({ ...h, children: texto, acao: acao ? { nome: acao, aoAcionar: nada } : undefined })

/** Ataques e reações com uma escolha só. */
function Juntos({ ataques = ATAQUES }: { ataques?: Golpe[] }) {
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const [resultado, setResultado] = useState<number | null>(null)
  // O segundo clique mostra o resultado; o terceiro solta.
  const clicar = (nome: string) => {
    if (escolhido !== nome) { setEscolhido(nome); setResultado(null) }
    else if (resultado === null) setResultado(17)
    else { setEscolhido(null); setResultado(null) }
  }
  const props = (g: Golpe) => ({ ...g, escolhido: escolhido === g.nome, resultado: escolhido === g.nome ? resultado : null, aoEscolher: () => clicar(g.nome) })
  return <Golpes ataques={ataques.map(g => <li key={g.nome}><Ataque {...props(g)} /></li>)}
    reacoes={REACOES.map(g => <li key={g.nome}><Reacao {...props(g)} /></li>)} />
}

const Direita = () => <>
  <AcaoTopo nome="Desfazer" icone={<Icone nome="desfazer" tamanho={19} />} /><AcaoTopo nome="Histórico" icone={<Icone nome="historico" tamanho={19} />} />
  <AcaoTopo nome="Compartilhar" icone={<Icone nome="compartilhar" tamanho={19} />} /><AcaoTopo nome="Anotar" destaque />
</>
const Esquerda = ({ situacao = 'salvo', pendencias = 1 }: { situacao?: SituacaoSalvamento; pendencias?: number }) => <>
  <AcaoTopo nome="Fichas" icone={<IconeCombate nome="pasta" tamanho={19} />} href="#topo" /><Salvamento situacao={situacao} /><EtiquetaDePendencias total={pendencias} onClick={nada} />
</>

/** A parte de baixo da tela Jogar, no tamanho real. */
function Area() {
  const [aba, setAba] = useState('jogar')
  const [rodada, setRodada] = useState(1)
  const [condicoes, setCondicoes] = useState<CondicaoAtiva[]>([TONTO])
  const [conta, setConta] = useState(0)
  const [usadas, setUsadas] = useState<string[]>([])
  const rodadas = (n: number) => n === 1 ? '1 rodada' : `${n} rodadas`
  const nova = () => {
    setRodada(rodada + 1); setUsadas([])
    setCondicoes(condicoes.flatMap(c => !c.rodadas ? [c] : c.rodadas === 1 ? [] : [{ ...c, rodadas: c.rodadas - 1, prazo: rodadas(c.rodadas - 1) }]))
  }
  return <div className="gal-area">
    <BarraTopo abas={ABAS} ativa={aba} aoMudar={setAba} esquerda={<Esquerda />} direita={<Direita />} />
    <div className="gal-area-meio">
      <section aria-label="Atacar e reagir" className="gal-area-combate">
        <Juntos />
          <Rodada valor={rodada} aoNovaRodada={nova} aoNovaCena={() => { setRodada(1); setCondicoes([]); setUsadas([]) }} />
          <Condicoes condicoes={condicoes} aoRemover={id => setCondicoes(condicoes.filter(c => c.id !== id))}
            aoAdicionar={() => { setConta(conta + 1); setCondicoes([...condicoes, { ...TONTO, id: `nova-${conta}`, nome: `Tonto ${conta + 2}` }]) }} />
      </section>
      <Painel titulo="Habilidades" nivel={3}>
        <Habilidades rotulo="Habilidades">{HABILIDADES.map(h => <li key={h.nome}><Habilidade {...habilidade(h)} usada={usadas.includes(h.nome)}
          acao={h.acao ? { nome: h.acao, aoAcionar: () => { if (h.acao === 'Usar') setUsadas([...usadas, h.nome]) } } : undefined} /></li>)}</Habilidades>
      </Painel>
    </div>
  </div>
}

function Roletes() {
  const [n, setN] = useState(9)
  return <div className="gal-vivos"><BotaoMetal sinal="menos" rotulo="Diminuir" onClick={() => setN(n - 1)} /><span className="gal-rolete"><Rolete valor={n} casas={2} rotulo={`Valor ${n}`} /></span>
    <BotaoMetal sinal="mais" rotulo="Aumentar" onClick={() => setN(n + 1)} /><Botao tipo="pequeno" onClick={() => setN(n + 7)}>Somar 7</Botao></div>
}

export function GaleriaCombate() {
  return <>
    <Bloco id="combate" titulo="Combate na tela Jogar"><Area /></Bloco>
    <Bloco id="topo" titulo="Barra do topo e abas">
      <div className="gal-topos">
        <BarraTopo abas={ABAS} ativa="jogar" esquerda={<Esquerda />} direita={<Direita />} rotulo="Exemplo de barra" />
        <BarraTopo abas={ABAS} ativa="mochila" estados={{ personagem: 'cima', perfil: 'foco' }} esquerda={<Esquerda situacao="erro" pendencias={12} />} direita={<Direita />} rotulo="Exemplo com mouse em cima e foco" />
        <div className="gal-390"><BarraTopo abas={ABAS} ativa="personagem" esquerda={<Esquerda situacao="salvando" />} direita={<Direita />} rotulo="Exemplo estreito" /></div>
      </div>
    </Bloco>
    <Bloco id="golpes" titulo="Ataque e reação">
      <div className="gal-juntos"><Mostra nome="Na tela, 440 × 200"><div className="gal-combate-440"><Juntos /></div></Mostra>
        <Mostra nome="Com mais armas, a lista rola"><div className="gal-combate-440"><Juntos ataques={MUITOS_ATAQUES} /></div></Mostra></div>
      <h3>Ataque, 215 × 96</h3>
      <div className="gal-ataques">{ESTADOS.map(([nome, p]) => <Mostra key={nome} nome={nome}><div><Ataque {...ATAQUES[1]} {...p} aoEscolher={nada} /></div></Mostra>)}</div>
      <h3>Reação, 105 × 200</h3>
      <div className="gal-reacoes">{ESTADOS.map(([nome, p]) => <Mostra key={nome} nome={nome}><div><Reacao {...REACOES[0]} {...p} aoEscolher={nada} /></div></Mostra>)}</div>
      <h3>Na proporção das folhas</h3>
      <div className="gal-proporcao"><div><Ataque {...ATAQUES[1]} aoEscolher={nada} /></div><div><Ataque {...ATAQUES[1]} escolhido resultado={17} aoEscolher={nada} /></div><div><Reacao {...REACOES[1]} aoEscolher={nada} /></div></div>
    </Bloco>
    <Bloco id="rodada" titulo="Rodada e condições">
      <div className="gal-condicoes">
        <Mostra nome="Rodada"><Rodada valor={1} aoNovaRodada={nada} aoNovaCena={nada} /></Mostra>
        <Mostra nome="Nova rodada, pressionado"><Rodada valor={2} aoNovaRodada={nada} aoNovaCena={nada} data-estado="apertado" /></Mostra>
        <Mostra nome="Foco"><Rodada valor={38} aoNovaRodada={nada} aoNovaCena={nada} data-estado="foco" /></Mostra>
        <Mostra nome="Cem rodadas, desligado"><Rodada valor={100} aoNovaRodada={nada} aoNovaCena={nada} disabled /></Mostra>
        <Mostra nome="2 rodadas"><Condicao {...TONTO} aoRemover={nada} /></Mostra>
        <Mostra nome="Última rodada"><Condicao {...TONTO} prazo="1 rodada" rodadas={1} aoRemover={nada} /></Mostra>
        <Mostra nome="Encerrada"><Condicao {...TONTO} encerrada /></Mostra>
        <Mostra nome="Vaga"><VagaCondicao onClick={nada} /></Mostra>
        <Mostra nome="Vaga, mouse em cima"><VagaCondicao onClick={nada} data-estado="cima" /></Mostra>
        <Mostra nome="Vaga, foco"><VagaCondicao onClick={nada} data-estado="foco" /></Mostra>
        <Mostra nome="Lista longa"><Condicoes condicoes={CONDICOES} aoRemover={nada} aoAdicionar={nada} /></Mostra>
        <Mostra nome="Lista vazia"><Condicoes condicoes={[]} aoRemover={nada} aoAdicionar={nada} /></Mostra>
      </div>
      <h3>Rolete</h3><Roletes />
    </Bloco>
    <Bloco id="habilidades" titulo="Habilidades">
      <div className="gal-habilidades">{ESTADOS_HABILIDADE.map(([nome, p]) => <Mostra key={nome} nome={nome}>
        <Habilidades rotulo={nome} quadro><li><Habilidade {...habilidade(HABILIDADES[1])} {...p} /></li></Habilidades></Mostra>)}</div>
      <h3>No painel, 440 × 340</h3>
      <div className="gal-habilidades gal-paineis-340">
        <Painel titulo="Muitas, compactas" nivel={4}><Habilidades rotulo="Compactas">{MUITAS_HABILIDADES.map((h, i) => <li key={h.nome}><Habilidade {...habilidade(h)} usada={i === 1} compacta nivel={5} /></li>)}</Habilidades></Painel>
        <Painel titulo="Muitas, inteiras" nivel={4}><Habilidades rotulo="Inteiras">{MUITAS_HABILIDADES.map(h => <li key={h.nome}><Habilidade {...habilidade(h)} nivel={5} /></li>)}</Habilidades></Painel>
      </div>
      <h3>Marcas dos aspectos</h3>
      <ul className="gal-icones">{(Object.keys(NOME_ASPECTO) as Aspecto[]).map(a => <li key={a}><MarcaAspecto aspecto={a} tamanho={72} /><MarcaAspecto aspecto={a} tamanho={16} /><b>{NOME_ASPECTO[a]}</b></li>)}</ul>
      <h3>Só as abas</h3>
      <div className="gal-so-abas"><Abas abas={ABAS} ativa="essencia" rotulo="Exemplo só de abas" /></div>
    </Bloco>
  </>
}
