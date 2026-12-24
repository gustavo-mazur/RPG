'use client'

import {
  Botao, BotaoMetal, Busca, Campo, Carimbo, Divisoria, Furo, Icone, Ligacao, Naipe, Painel, Parafuso, Pericia, Pericias,
  Plaqueta, Presilha, Segmentos, Trava, Trilho, Trinco, type NomeIcone,
} from '@rpg/ui/src/dossie'
import { Fragment, useState, type ReactNode } from 'react'
import { LIMITES, PERICIAS, type Exemplo } from './exemplos'
import { GaleriaIdentidade } from './GaleriaIdentidade'
import { GaleriaCombate } from './GaleriaCombate'
import { GaleriaConjuracao } from './GaleriaConjuracao'
import { GaleriaMestre } from './GaleriaMestre'
import './galeria.css'

const nada = () => {}
const ESTADOS = [['Normal'], ['Mouse em cima', 'cima'], ['Pressionado', 'apertado'], ['Foco', 'foco'], ['Desligado', undefined, true]] as const
const ICONES: [NomeIcone, string][] = [
  ['jogar', 'Jogar'], ['personagem', 'Personagem'], ['essencia', 'Essência'], ['mochila', 'Mochila'], ['perfil', 'Perfil'], ['anotacoes', 'Anotações'], ['pv', 'PV'],
  ['pe', 'PE'], ['sobrecarga', 'Sobrecarga'], ['defesa', 'Defesa'], ['desarmado', 'Desarmado'], ['machadinha', 'Machadinha'], ['esquivar', 'Esquivar'], ['bloquear', 'Bloquear'],
  ['combate', 'Combate'], ['guardiao', 'Guardião'], ['introspeccao', 'Introspecção'], ['desfazer', 'Desfazer'], ['historico', 'Histórico'], ['compartilhar', 'Compartilhar'], ['buscar', 'Buscar'],
  ['d4', 'd4'], ['d6', 'd6'], ['d8', 'd8'], ['d10', 'd10'], ['d12', 'd12'], ['d20', 'd20'],
]
const NAIPES = [['espadas', 'Espadas'], ['copas', 'Copas'], ['paus', 'Paus'], ['ouros', 'Ouros']] as const
const DESFECHOS = [{ id: 'sucesso', nome: 'Sucesso' }, { id: 'falha', nome: 'Falha' }, { id: 'interrupcao', nome: 'Interrupção' }] as const
type Desfecho = typeof DESFECHOS[number]['id']

const Bloco = ({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) =>
  <section id={id} className="gal-bloco"><h2>{titulo}</h2>{children}</section>
const Mostra = ({ nome, children }: { nome: string; children: ReactNode }) =>
  <figure className="gal-mostra">{children}<figcaption>{nome}</figcaption></figure>

/** Os cinco estados de um controle, lado a lado. */
const Estados = ({ children }: { children: (estado: string | undefined, desligado: boolean) => ReactNode }) =>
  <div className="gal-estados">{ESTADOS.map(([nome, estado, desligado]) =>
    <Mostra key={nome} nome={nome}>{children(estado, !!desligado)}</Mostra>)}</div>

export function Galeria() {
  return <main className="dv gal">
    <h1>Dossiê vivo</h1>
    <Testar />
    <Vivos />
    <GaleriaIdentidade />
    <GaleriaCombate />
    <GaleriaConjuracao />
    <GaleriaMestre />

    <Bloco id="pericia" titulo="Perícia em gaveta">
      <div className="gal-pericias">
        <Mostra nome="Normal"><Pericia {...PERICIAS[4]} aberta={false} aoEscolher={nada} /></Mostra>
        <Mostra nome="Aberta"><Pericia {...PERICIAS[4]} aberta aoEscolher={nada} /></Mostra>
        <Mostra nome="Selecionada"><Pericia {...PERICIAS[4]} aberta escolhida aoEscolher={nada} /></Mostra>
        <Mostra nome="Resultado"><Pericia {...PERICIAS[4]} aberta escolhida resultado={17} aoEscolher={nada} /></Mostra>
        <Mostra nome="Selecionada, fechada"><Pericia {...PERICIAS[3]} aberta={false} escolhida aoEscolher={nada} /></Mostra>
        <Mostra nome="Resultado, fechada"><Pericia {...PERICIAS[3]} aberta={false} escolhida resultado={17} aoEscolher={nada} /></Mostra>
        <Mostra nome="Desligada"><Pericia {...PERICIAS[4]} disabled aoEscolher={nada} /></Mostra>
      </div>
      <h3>De 0 a 5 dados</h3>
      <div className="gal-pericias">
        {LIMITES.map(p => <Fragment key={p.nome}>
          <Mostra nome={`Grau ${p.grau}, ${p.dados.length} ${p.dados.length === 1 ? 'dado' : 'dados'}`}><Pericia {...p} aberta aoEscolher={nada} /></Mostra>
          <Mostra nome="Com resultado"><Pericia {...p} aberta escolhida resultado={p.dados.length ? 8 : 12} aoEscolher={nada} /></Mostra>
        </Fragment>)}
      </div>
    </Bloco>

    <Bloco id="botoes" titulo="Botões e controles">
      <Estados>{(e, d) => <Botao tipo="principal" data-estado={e} disabled={d}>Conjurar por 2 PE</Botao>}</Estados>
      <Estados>{(e, d) => <Botao data-estado={e} disabled={d}>Nova rodada</Botao>}</Estados>
      <Estados>{(e, d) => <Botao tipo="pequeno" data-estado={e} disabled={d}>Usar</Botao>}</Estados>
      <Estados>{(e, d) => <span className="gal-par"><BotaoMetal sinal="menos" rotulo="Diminuir PV" data-estado={e} disabled={d} /><BotaoMetal sinal="mais" rotulo="Aumentar PV" data-estado={e} disabled={d} /></span>}</Estados>
      <Estados>{(e, d) => <Segmentos rotulo="Resultado da conjuração" opcoes={DESFECHOS} valor="sucesso" aoMudar={nada} data-estado={e} disabled={d} />}</Estados>
      <Estados>{(e, d) => <Ligacao data-estado={e} disabled={d}>Rolar Conjuração</Ligacao>}</Estados>
    </Bloco>

    <Bloco id="painel" titulo="Painel e busca">
      <div className="gal-paineis">
        <Painel titulo="Habilidades" nivel={3}><div className="gal-vazio" /></Painel>
        <Painel titulo="Atacar e reagir" nivel={3}><div className="gal-vazio" /></Painel>
      </div>
      <div className="gal-buscas">
        <Mostra nome="Vazio"><Busca rotulo="Buscar perícia" valor="" aoMudar={nada} /></Mostra>
        <Mostra nome="Em foco"><Busca rotulo="Buscar perícia" valor="" aoMudar={nada} data-estado="foco" /></Mostra>
        <Mostra nome="Preenchido"><Busca rotulo="Buscar perícia" valor="luta" aoMudar={nada} /></Mostra>
        <Mostra nome="Desligado"><Busca rotulo="Buscar perícia" valor="" aoMudar={nada} disabled /></Mostra>
      </div>
    </Bloco>

    <Bloco id="pecas" titulo="Peças de construção">
      <div className="gal-pecas">
        <Mostra nome="Trava"><span className="gal-trilho"><Trilho /><Trava /></span></Mostra>
        <Mostra nome="Trinco"><Trinco /></Mostra>
        <Mostra nome="Presilha"><Presilha /></Mostra>
        <Mostra nome="Parafusos"><span className="gal-par"><Parafuso tamanho={20} /><Parafuso tipo="fenda" tamanho={20} /><Parafuso tipo="cruz" tamanho={20} /></span></Mostra>
        <Mostra nome="Furo"><Furo tamanho={20} /></Mostra>
        <Mostra nome="Plaqueta"><Plaqueta>17</Plaqueta></Mostra>
        <Mostra nome="Divisórias"><span className="gal-divisorias"><Divisoria /><Divisoria tracejada /></span></Mostra>
        <Mostra nome="Campo com rótulo"><dl className="dv-campos"><Campo rotulo="Patente">Recruta</Campo><Campo rotulo="Nível">1</Campo><Campo rotulo="Esquadrão">Sem designação</Campo></dl></Mostra>
      </div>
    </Bloco>

    <Bloco id="icones" titulo="Ícones">
      <ul className="gal-icones">{ICONES.map(([id, nome]) => <li key={id}><Icone nome={id} tamanho={72} /><b>{nome}</b></li>)}
        {NAIPES.map(([id, nome]) => <li key={id}><Naipe naipe={id} tamanho={72} /><b>{nome}</b></li>)}</ul>
      {[24, 16].map(t => <p key={t} className="gal-miudos"><span>{t} px</span>{ICONES.map(([id]) => <Icone key={id} nome={id} tamanho={t} />)}</p>)}
    </Bloco>
  </main>
}

/** As oito perícias juntas, no espaço que a tela Jogar reserva para elas. */
function Testar() {
  const [busca, setBusca] = useState('')
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const [resultado, setResultado] = useState<number | null>(null)
  const limpo = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const lista = PERICIAS.filter(p => limpo(p.nome).includes(limpo(busca)))
  const escolher = (p: Exemplo) => { setEscolhida(escolhida === p.nome ? null : p.nome); setResultado(null) }
  return <Bloco id="jogar" titulo="Oito perícias na tela Jogar (635 × 340)">
    <div className="gal-jogar">
      <Painel titulo="Testar" nivel={3} acoes={<><Botao tipo="pequeno">Ver todas</Botao><Busca rotulo="Buscar perícia" valor={busca} aoMudar={setBusca} /></>}>
        <Pericias rotulo="Perícias">{lista.map(p => <li key={p.nome}>
          <Pericia {...p} escolhida={escolhida === p.nome} resultado={escolhida === p.nome ? resultado : null} aoEscolher={() => escolher(p)} />
        </li>)}</Pericias>
      </Painel>
    </div>
    <p className="gal-acao"><Botao tipo="pequeno" disabled={!escolhida} onClick={() => setResultado(17)}>Mostrar resultado 17</Botao></p>
  </Bloco>
}

/** Controles ligados, para sentir o movimento. */
function Vivos() {
  const [desfecho, setDesfecho] = useState<Desfecho>('sucesso')
  const [pv, setPv] = useState(17)
  const [vez, setVez] = useState(0)
  return <Bloco id="vivos" titulo="Para mexer">
    <div className="gal-vivos">
      <Segmentos rotulo="Resultado" opcoes={DESFECHOS} valor={desfecho} aoMudar={setDesfecho} />
      <span className="gal-par"><BotaoMetal sinal="menos" rotulo="Diminuir PV" disabled={pv === 0} onClick={() => setPv(pv - 1)} /><output aria-label="PV">{pv}</output><BotaoMetal sinal="mais" rotulo="Aumentar PV" disabled={pv === 17} onClick={() => setPv(pv + 1)} /></span>
      <Botao tipo="principal" onClick={() => setVez(vez + 1)}>Conjurar por 2 PE</Botao>
      <Carimbo vez={vez}>Conjurou</Carimbo>
      <Ligacao href="#icones">Ver ícones</Ligacao>
    </div>
  </Bloco>
}
