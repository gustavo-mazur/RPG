'use client'

import { Atributo, Atributos, Botao, Cracha, Defesa, Icone, MedidorPE, MedidorPV, MedidorSobrecarga, Segmentos } from '@rpg/ui/src/dossie'
import { useState, type ReactNode } from 'react'
import { FOTOS, NIVEIS } from './exemplosIdentidade'
import './galeriaIdentidade.css'

const nada = () => {}
const botoes = { aoDiminuir: nada, aoAumentar: nada }
const Bloco = ({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) =>
  <section id={id} className="gal-bloco"><h2>{titulo}</h2>{children}</section>
const Mostra = ({ nome, children }: { nome: string; children: ReactNode }) =>
  <figure className="gal-mostra gal-id">{children}<figcaption>{nome}</figcaption></figure>

export function GaleriaIdentidade() {
  return <>
    <Bloco id="coluna" titulo="Coluna da tela Jogar (340 × 850)">
      <div className="gal-colunas">{NIVEIS.map((n, i) => <Coluna key={n.nivel} inicial={i} />)}</div>
    </Bloco>

    <Bloco id="cracha" titulo="Crachá">
      <div className="gal-crachas">
        <Mostra nome="Foto comum"><Cracha nivelTitulo={2} nome="Nivaldo Epaminondas" nivel={1} foto={FOTOS.comum} /></Mostra>
        <Mostra nome="Foto clara, com Defesa"><Cracha nivelTitulo={2} nome="Nivaldo Epaminondas" nivel={1} defesa={16} foto={FOTOS.clara} aoEscolherFoto={nada} /></Mostra>
        <Mostra nome="Ilustração, com insígnia"><Cracha nivelTitulo={2} nome="Ana Sá" nivel={5} patente="Cabo" esquadrao="Vigília" foto={FOTOS.ilustracao} insignia={<Icone nome="guardiao" titulo="Insígnia de exemplo" />} /></Mostra>
        <Mostra nome="Enquadramento com zoom"><Cracha nivelTitulo={2} nome="Nivaldo Epaminondas" nivel={1} defesa={16} foto={FOTOS.zoom} /></Mostra>
        <Mostra nome="Sem foto, com ação"><Cracha nivelTitulo={2} nome="Nivaldo Epaminondas" nivel={1} aoEscolherFoto={nada} /></Mostra>
        <Mostra nome="Sem foto, só leitura, sem nome"><Cracha nivelTitulo={2} nome="" nivel={1} defesa={9} /></Mostra>
        <Mostra nome="Nome longo"><Cracha nivelTitulo={2} nome="Maximiliana Vasconcelos de Albuquerque" nivel={10} patente="Primeiro-tenente" esquadrao="Contenção e Resgate Avançado" defesa={24} foto={FOTOS.clara} /></Mostra>
        <Mostra nome="Uma palavra enorme"><Cracha nivelTitulo={2} nome="Wolfeschlegelsteinhausenbergerdorff" nivel={10} defesa={124} foto={FOTOS.comum} /></Mostra>
      </div>
    </Bloco>

    <Bloco id="atributos" titulo="Defesa e atributos">
      <div className="gal-atributos">
        <Mostra nome="Defesa"><Defesa valor={16} /></Mostra>
        <Mostra nome="Seis, em 318 × 120"><div className="gal-seis"><Atributos>{NIVEIS[0].atributos.map(a => <li key={a.atributo}><Atributo {...a} aoEscolher={nada} /></li>)}</Atributos></div></Mostra>
        <Mostra nome="Só leitura, nível 10"><div className="gal-seis"><Atributos rotulo="Atributos, nível 10">{NIVEIS[2].atributos.map(a => <li key={a.atributo}><Atributo {...a} /></li>)}</Atributos></div></Mostra>
        <Mostra nome="Levantado"><div className="gal-um"><Atributo atributo="forca" valor={2} dado={4} levantada aoEscolher={nada} /></div></Mostra>
        <Mostra nome="Levantado, sem dado"><div className="gal-um"><Atributo atributo="cognicao" valor={1} dado={null} levantada /></div></Mostra>
        <Mostra nome="Desligado"><div className="gal-um"><Atributo atributo="vigor" valor={3} dado={6} disabled aoEscolher={nada} /></div></Mostra>
        <Mostra nome="Dois algarismos"><div className="gal-um"><Atributo atributo="brio" valor={12} dado={12} /></div></Mostra>
      </div>
    </Bloco>

    <Bloco id="medidores" titulo="Medidores">
      <h3>PV</h3>
      <div className="gal-medidores">
        {([[17, 17], [9, 17], [3, 17, true], [0, 17], [41, 41], [52, 71], [97, 97], [128, 140]] as [number, number, boolean?][]).map(([v, m, baixo]) =>
          <Mostra key={`${v}-${m}`} nome={`${v} de ${m}${baixo ? ', baixo' : ''}`}><MedidorPV valor={v} maximo={m} baixo={baixo} {...botoes} podeDiminuir={v > 0} podeAumentar={v < m} /></Mostra>)}
        <Mostra nome="Só leitura"><MedidorPV valor={9} maximo={17} /></Mostra>
      </div>
      <h3>PE</h3>
      <div className="gal-medidores">
        {[[6, 6], [5, 6], [2, 6], [0, 6], [2, 4], [9, 12], [10, 14], [13, 20], [40, 57]].map(([v, m]) =>
          <Mostra key={`${v}-${m}`} nome={`${v} de ${m}`}><MedidorPE valor={v} maximo={m} {...botoes} podeDiminuir={v > 0} podeAumentar={v < m} /></Mostra>)}
      </div>
      <h3>Sobrecarga</h3>
      <div className="gal-medidores">
        {[[0, 3], [2, 3], [3, 3], [4, 3], [0, 0], [2, 0], [1, 1], [3, 2], [5, 8], [12, 10], [9, 16]].map(([v, m]) =>
          <Mostra key={`${v}-${m}`} nome={`${v} de ${m}`}><MedidorSobrecarga valor={v} maximo={m} {...botoes} podeDiminuir={v > 0} /></Mostra>)}
      </div>
    </Bloco>
  </>
}

const ESCOLHAS = [{ id: 'comum', nome: 'Comum' }, { id: 'clara', nome: 'Clara' }, { id: 'ilustracao', nome: 'Desenho' }, { id: 'nenhuma', nome: 'Sem' }] as const
type Escolha = typeof ESCOLHAS[number]['id']

/** A coluna montada e ligada, no espaço exato da tela Jogar. */
function Coluna({ inicial }: { inicial: number }) {
  const n = NIVEIS[inicial]
  const [foto, setFoto] = useState<Escolha>(ESCOLHAS[inicial].id)
  const [pv, setPv] = useState(n.pv)
  const [pe, setPe] = useState(n.pe)
  const [carga, setCarga] = useState(inicial)
  const [mais, setMais] = useState(0)
  const girar = () => setFoto(ESCOLHAS[(ESCOLHAS.findIndex(e => e.id === foto) + 1) % ESCOLHAS.length].id)
  return <div className="gal-coluna-caso">
    <div className="gal-coluna" data-nivel={n.nivel}>
      <Cracha nivelTitulo={2} nome={n.nome} nivel={n.nivel} defesa={n.defesa + mais} foto={foto === 'nenhuma' ? null : FOTOS[foto]} aoEscolherFoto={girar} />
      <Atributos rotulo={`Atributos, nível ${n.nivel}`}>{n.atributos.map((a, i) => <li key={a.atributo}><Atributo {...a} valor={a.valor + (i ? 0 : mais)} aoEscolher={nada} /></li>)}</Atributos>
      <MedidorPV valor={pv} maximo={n.pv} baixo={pv <= n.pv / 4} aoDiminuir={() => setPv(pv - 1)} aoAumentar={() => setPv(pv + 1)} podeDiminuir={pv > 0} podeAumentar={pv < n.pv} />
      <MedidorPE valor={pe} maximo={n.pe} aoDiminuir={() => setPe(pe - 1)} aoAumentar={() => setPe(pe + 1)} podeDiminuir={pe > 0} podeAumentar={pe < n.pe} />
      <MedidorSobrecarga valor={carga} maximo={n.limite} aoDiminuir={() => setCarga(carga - 1)} aoAumentar={() => setCarga(carga + 1)} podeDiminuir={carga > 0} />
    </div>
    <Segmentos rotulo={`Foto, nível ${n.nivel}`} opcoes={ESCOLHAS} valor={foto} aoMudar={setFoto} />
    <Botao tipo="pequeno" onClick={() => setMais(mais ? 0 : 1)}>{mais ? 'Tirar' : 'Somar'} 1 de Defesa e Força</Botao>
  </div>
}
