'use client'

import { useState, type ReactNode } from 'react'
import { effects } from '@rpg/catalog'
import '@rpg/ui/src/dossie'
import { BotaoExcluir, CaixaDeMarcar, CampoDeEscolha, CampoDeTexto, CampoLongo, JanelaDeEscolha, Seletor, type OpcaoDeEscolha } from '@rpg/ui/src/dossie/campos'
import { IconeEssencia, type NomeIconeEssencia } from '@rpg/ui/src/dossie/cartuchos'
import '@rpg/ui/src/dossie/campos/campos.css'
import '../../galeria.css'
import './galeriaCampos.css'

const FRASES: Record<string, string> = {
  dano: 'fere um alvo', recuperacao: 'restaura recursos', protecao: 'reduz ou impede ataques', condicao: 'prejudica o alvo', movimentacao: 'desloca alvos',
  construcao: 'cria estruturas', fortificacao: 'reforça o que existe', transmutacao: 'modifica o que existe', percepcao: 'revela informações', aceleracao: 'encurta o preparo',
  duracao: 'faz durar mais', espaco: 'alcança vários alvos', aprimoramento: 'melhora testes', acumulo: 'guarda para depois', conversao: 'troca um recurso por outro',
  transferencia: 'passa de um alvo a outro', interrupcao: 'interrompe uma ação',
}
const EFEITOS: OpcaoDeEscolha[] = effects.map(e => ({
  id: e.id, nome: e.name, frase: FRASES[e.id],
  icone: <IconeEssencia nome={e.id as NomeIconeEssencia} className={e.id === 'dano' ? 'gal-campos-ataque' : undefined} />,
  indisponivel: e.id === 'acumulo' ? 'falta 1' : undefined,
}))

const Mostra = ({ legenda, children, alta }: { legenda: string; children: ReactNode; alta?: boolean }) =>
  <figure className={`gal-mostra ${alta ? 'gal-campos-alta' : ''}`}>{children}<figcaption>{legenda}</figcaption></figure>

function Vivo() {
  const [nome, setNome] = useState('Machadinha')
  const [quantidade, setQuantidade] = useState('1')
  const [efeito, setEfeito] = useState<string>()
  const [aberta, setAberta] = useState(false)
  const [onde, setOnde] = useState<'preparado' | 'carregado'>('preparado')
  const [excluidos, setExcluidos] = useState(0)
  return <div className="gal-campos-vivo">
    <div className="gal-campos-linha">
      <CampoDeTexto rotulo="Nome" value={nome} onChange={e => setNome(e.target.value)} maxLength={40} erro={nome.trim() ? undefined : 'Preencha o nome'} />
      <CampoDeTexto rotulo="Quantidade" type="number" min={0} max={99} value={quantidade} onChange={e => setQuantidade(e.target.value)} />
    </div>
    <CampoLongo rotulo="Descrição" />
    <CampoDeEscolha id="efeito" rotulo="Efeito" valor={EFEITOS.find(o => o.id === efeito)?.nome} onClick={() => setAberta(true)} />
    <Seletor rotulo="Onde está" opcoes={[{ id: 'preparado', nome: 'Preparado' }, { id: 'carregado', nome: 'Carregado' }]} valor={onde} aoMudar={setOnde} />
    <CaixaDeMarcar rotulo="Em uso" defaultChecked />
    <BotaoExcluir nome={nome || 'item'} aoExcluir={() => setExcluidos(n => n + 1)} />
    <p role="status">{excluidos > 0 && `Excluído ${excluidos} ${excluidos > 1 ? 'vezes' : 'vez'}.`}</p>
    <JanelaDeEscolha aberta={aberta} titulo="Escolher efeito" rotuloBusca="Buscar efeito" opcoes={EFEITOS} valor={efeito} aoEscolher={setEfeito} aoFechar={() => setAberta(false)} />
  </div>
}

export function GaleriaCampos() {
  return <>
    <h1>Campos e escolha</h1>
    <section className="gal-bloco"><Vivo /></section>
    <section className="gal-bloco" id="estados"><h3>Estados</h3><div className="gal-estados gal-campos-estados">
      <Mostra legenda="Normal"><CampoDeTexto rotulo="Nome" defaultValue="Machadinha" /></Mostra>
      <Mostra legenda="Mouse em cima"><CampoDeTexto rotulo="Nome" defaultValue="Machadinha" data-estado="cima" /></Mostra>
      <Mostra legenda="Escrevendo"><CampoDeTexto rotulo="Nome" defaultValue="Machadinha" data-estado="foco" /></Mostra>
      <Mostra legenda="Erro"><CampoDeTexto rotulo="Nome" erro="Preencha o nome" /></Mostra>
      <Mostra legenda="Desligado"><CampoDeTexto rotulo="Nome" disabled motivo="Só o mestre edita" /></Mostra>
      <Mostra legenda="Vazio"><CampoDeTexto rotulo="Nome" placeholder="Nome do item" /></Mostra>
      <Mostra legenda="Escolha sem valor"><CampoDeEscolha rotulo="Perícia" /></Mostra>
      <Mostra legenda="Escolha feita"><CampoDeEscolha rotulo="Perícia" valor="Luta" /></Mostra>
      <Mostra legenda="Tampa baixada"><BotaoExcluir nome="Machadinha" aoExcluir={() => {}} /></Mostra>
      <Mostra legenda="Tampa levantada" alta><BotaoExcluir nome="Machadinha" aoExcluir={() => {}} data-estado="aberta" /></Mostra>
      <Mostra legenda="Excluir desligado"><BotaoExcluir nome="Machadinha" aoExcluir={() => {}} disabled motivo="Guarde o item antes" /></Mostra>
      <Mostra legenda="Marcar desligado"><CaixaDeMarcar rotulo="Em uso" disabled motivo="Sem carga livre" /></Mostra>
    </div></section>
    <section className="gal-bloco" id="extremos"><h3>Casos extremos</h3><div className="gal-estados gal-campos-estados">
      <CampoDeTexto rotulo="Nome do item com um rótulo bem comprido" defaultValue="Machadinha de arremesso reforçada do esquadrão" maxLength={60} erro="Use um nome que ainda não esteja no inventário" />
      <CampoLongo rotulo="Descrição" maxLength={300} defaultValue="Lâmina curta com cabo de madeira, presa ao cinto. Serve para lutar de perto ou arremessar, e abre portas quando é preciso." />
      <CampoDeEscolha rotulo="Perícia" valor="Conhecimento arcano aplicado em campo" />
      <div className="gal-campos-alta"><BotaoExcluir nome="Machadinha de arremesso reforçada" aoExcluir={() => {}} data-estado="aberta" /></div>
    </div></section>
  </>
}
