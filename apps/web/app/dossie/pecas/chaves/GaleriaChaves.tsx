'use client'

import { useRef, useState } from 'react'
import '@rpg/ui/src/dossie'
import { ArteDaChave, ChavesDeLeitura, type EnderecoDeLeitura, type EstadoDaChave, type LinkDeLeitura, type PropsChavesDeLeitura } from '@rpg/ui/src/dossie/chaves'
import './chaves.css'

const DOIS: LinkDeLeitura[] = [{ id: 'a', criadoEm: '2026-12-23T23:05' }, { id: 'b', criadoEm: '2026-12-22T19:47' }]
const ONZE: LinkDeLeitura[] = ['12-23T21:04', '12-22T19:47', '12-20T23:12', '12-18T14:30', '12-15T22:12', '12-11T09:55', '12-08T20:01', '12-01T18:40', '11-24T22:26', '11-17T21:33', '11-10T13:08']
  .map((d, i) => ({ id: `m${i}`, criadoEm: `2026-${d}` }))
const URL = 'https://exemplo/#ler=...'

/** A galeria faz o papel da tela: cria, copia e revoga. */
function Viva({ inicio = [], novo, falha, atraso = 500, ...props }:
  { inicio?: LinkDeLeitura[]; novo?: EnderecoDeLeitura; falha?: boolean; atraso?: number } & Partial<PropsChavesDeLeitura>) {
  const [links, setLinks] = useState(inicio)
  const [endereco, setEndereco] = useState(novo)
  const [criando, setCriando] = useState(false)
  const vez = useRef(0)
  const criar = () => {
    setCriando(true)
    setTimeout(() => {
      const id = `novo-${++vez.current}`
      const agora = new Date()
      agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset())
      setLinks(l => [{ id, criadoEm: agora.toISOString().slice(0, 16) }, ...l])
      setEndereco({ id, url: URL })
      setCriando(false)
    }, atraso)
  }
  return <ChavesDeLeitura links={links} endereco={endereco} criando={criando} aoCriar={criar}
    aoCopiar={url => falha ? Promise.reject() : navigator.clipboard?.writeText(url).catch(() => {}) ?? Promise.resolve()}
    aoRevogar={id => setLinks(l => l.filter(x => x.id !== id))} {...props} />
}

const ESTADOS: [EstadoDaChave, string][] = [['ativa', 'Ativa'], ['cima', 'Mouse em cima'], ['copiado', 'Copiado'], ['revogar', 'Revogar'], ['revogada', 'Revogada']]

export function GaleriaChaves() {
  const [vez, setVez] = useState(0)
  return <>
    <h1>Chaves de leitura</h1>
    <div id="chaves-viva"><Viva key={vez} inicio={DOIS} novo={{ id: 'a', url: URL }} /></div>
    <p className="gal-acao"><button type="button" id="chaves-recomecar" onClick={() => setVez(v => v + 1)}>Recomeçar</button></p>

    <section className="gal-bloco">
      <h2>Estados da chave</h2>
      <ul className="gal-chaves-estados">
        {ESTADOS.map(([estado, nome]) => <li key={estado}><figure className="gal-mostra">
          <div className="dv-chaves-nicho gal-chaves-nicho" data-estado={estado} data-copiada={estado === 'copiado' || undefined}>
            <ArteDaChave criadoEm={DOIS[0]!.criadoEm} />
          </div>
          <figcaption>{nome}</figcaption>
        </figure></li>)}
      </ul>
    </section>

    <section className="gal-bloco" id="chaves-nenhum"><h2>Nenhum link</h2><Viva /></section>
    <section className="gal-bloco" id="chaves-um"><h2>Um link antigo: só dá para revogar</h2><Viva inicio={DOIS.slice(1)} /></section>
    <section className="gal-bloco" id="chaves-quatro"><h2>Quatro links</h2><Viva inicio={ONZE.slice(0, 4)} /></section>
    <section className="gal-bloco" id="chaves-onze"><h2>Onze links e limite atingido</h2>
      <Viva inicio={ONZE} limite="Limite de links atingido. Revogue um para criar outro." /></section>
    <section className="gal-bloco" id="chaves-longo"><h2>Endereço comprido e falha ao copiar</h2>
      <Viva inicio={DOIS} falha novo={{ id: 'a', url: 'https://exemplo/#ler=...um-endereco-bem-comprido-que-nao-cabe-na-placa-de-jeito-nenhum-mesmo' }} /></section>
    <section className="gal-bloco" id="chaves-criando"><h2>Criando, e erro do servidor</h2>
      <Viva inicio={DOIS} criando erro="O link não foi gerado. Sem conexão com o servidor." /></section>
  </>
}
