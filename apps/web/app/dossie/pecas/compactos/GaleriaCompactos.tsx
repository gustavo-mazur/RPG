'use client'

import { useState } from 'react'
import { attributes, skills } from '@rpg/catalog'
import '@rpg/ui/src/dossie'
import { CaixaDeMarcar, CampoDeEscolha, CampoDeTexto, CampoLongo, Pericia, PericiaEditavel, Seletor, type Grau } from '@rpg/ui/src/dossie'
import '../../galeria.css'
import './compactos.css'

// Cada perícia aparece uma vez, no primeiro atributo base que o livro lhe dá.
const GRUPOS = attributes.map(({ id, name }): [string, string[]] =>
  [name, skills.filter(skill => skill.attributes[0] === id).map(skill => skill.name)])
const VAGAS = 6
const DADOS = [20, 4] as const

/** 26 perícias em seis colunas. As vagas são só de exemplo. */
function Grade() {
  const [graus, setGraus] = useState<Record<string, Grau>>({ Luta: 1, Prestidigitação: 2, Conjuração: 1 })
  const usadas = Object.values(graus).filter(g => g > 0).length
  return <>
    <p role="status">{usadas} de {VAGAS} vagas de exemplo</p>
    <div id="compactos-grade" className="gal-compactos-grade">
      {GRUPOS.map(([atributo, nomes]) => <section key={atributo} aria-label={atributo}><h3>{atributo}</h3><ul>
        {nomes.map(nome => <li key={nome}><PericiaEditavel compacta nome={nome} atributo={atributo} grau={graus[nome] ?? 0}
          maximo={usadas < VAGAS || graus[nome] ? 2 : 0} motivo={usadas < VAGAS || graus[nome] ? undefined : 'Sem vaga'}
          aoMudarGrau={g => setGraus(v => ({ ...v, [nome]: g }))} /></li>)}
      </ul></section>)}
    </div>
  </>
}

function Item() {
  const [onde, setOnde] = useState<'preparado' | 'carregado'>('preparado')
  return <div id="compactos-item" className="gal-compactos-item">
    <div data-n="2"><CampoDeTexto compacto rotulo="Nome" defaultValue="Machadinha" maxLength={40} /><CampoDeEscolha compacto rotulo="Tipo" valor="Arma leve" /></div>
    <div data-n="4">
      <CampoDeTexto compacto rotulo="Quantidade" type="number" defaultValue={1} /><CampoDeTexto compacto rotulo="Peso" type="number" defaultValue={2} />
      <CampoDeTexto compacto rotulo="Dano" defaultValue="1d6" /><CampoDeTexto compacto rotulo="Crítico" defaultValue="20" />
    </div>
    <div data-n="2"><Seletor compacto rotulo="Onde está" opcoes={[{ id: 'preparado', nome: 'Preparado' }, { id: 'carregado', nome: 'Carregado' }]} valor={onde} aoMudar={setOnde} /><CaixaDeMarcar compacto rotulo="Em uso" defaultChecked /></div>
    <CampoLongo compacto rotulo="Descrição" rows={3} maxLength={300} defaultValue="Lâmina curta com cabo de madeira, presa ao cinto. Serve para lutar de perto ou arremessar, e abre portas quando é preciso." />
  </div>
}

export function GaleriaCompactos() {
  const [aberta, setAberta] = useState(false)
  return <>
    <h1>Tamanhos compactos</h1>
    <section className="gal-bloco"><h2>Editor de item, 530 px</h2><Item /></section>
    <section className="gal-bloco"><h2>26 perícias para escolher</h2><Grade /></section>
    <section className="gal-bloco"><h2>Estados da perícia</h2><div id="compactos-pericias" className="gal-compactos-estados">
      {[false, true].map(compacta => <ul key={String(compacta)}>
        <li><Pericia compacta={compacta} nome="Luta" atributo="For" grau={1} dados={DADOS} aoEscolher={() => {}} aberta={false} /></li>
        <li><Pericia compacta={compacta} nome="Prestidigitação" atributo="Des" grau={2} dados={DADOS} aberta escolhida resultado={17} aoEscolher={() => {}} /></li>
        <li><PericiaEditavel compacta={compacta} nome="Luta" atributo="For" grau={0} aoMudarGrau={() => {}} /></li>
        <li><PericiaEditavel compacta={compacta} nome="Prestidigitação" atributo="Des" grau={1} aoMudarGrau={() => {}} /></li>
        <li><PericiaEditavel compacta={compacta} nome="Luta" atributo="For" grau={2} alerta="Sem vaga para esta perícia" aoMudarGrau={() => {}} /></li>
        <li><PericiaEditavel compacta={compacta} nome="Reflexos" atributo="Des" grau={0} maximo={0} motivo="Sem vaga" aoMudarGrau={() => {}} /></li>
        <li><Pericia compacta={compacta} nome="Pontaria" atributo="Des" grau={1} dados={DADOS} aoEscolher={() => setAberta(!aberta)} escolhida={aberta} /></li>
      </ul>)}
    </div></section>
    <section className="gal-bloco"><h2>Estados dos campos</h2><div id="compactos-campos" className="gal-compactos-campos">
      <CampoDeTexto compacto rotulo="Normal" defaultValue="Machadinha" />
      <CampoDeTexto compacto rotulo="Mouse em cima" defaultValue="Machadinha" data-estado="cima" />
      <CampoDeTexto compacto rotulo="Escrevendo" defaultValue="Machadinha" data-estado="foco" />
      <CampoDeTexto compacto rotulo="Nome" erro="Preencha o nome" />
      <CampoDeTexto compacto rotulo="Nome" disabled motivo="Só o mestre edita" />
      <CampoDeEscolha compacto rotulo="Perícia" />
      <CampoDeEscolha compacto rotulo="Perícia" valor="Conhecimento arcano aplicado em campo" />
      <CampoDeTexto compacto rotulo="Nome do item com um rótulo bem comprido" defaultValue="Machadinha de arremesso reforçada" maxLength={60} />
      <CaixaDeMarcar compacto rotulo="Em uso" />
      <CaixaDeMarcar compacto rotulo="Em uso" disabled motivo="Sem carga livre" />
    </div><div id="compactos-preenche" className="gal-compactos-preenche"><CampoLongo compacto preenche rotulo="Ocupa a altura" defaultValue={'O texto rola por dentro do campo quando passa da altura. '.repeat(12)} /></div></section>
  </>
}
