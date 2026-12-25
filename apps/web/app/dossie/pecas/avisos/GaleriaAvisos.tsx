'use client'

import { useRef, useState } from 'react'
import '@rpg/ui/src/dossie'
import { AvisoDeConexao, GavetaEmperrada, TuboDeSalvamento, type SituacaoConexao, type SituacaoEnvio, type SituacaoGaveta } from '@rpg/ui/src/dossie/avisos'
import '../../galeria.css'
import './avisos.css'

const CONEXOES: [SituacaoConexao, string][] = [['sem', 'Sem conexão'], ['reconectando', 'Reconectando'], ['conectado', 'Conectado']]
const ENVIOS: [SituacaoEnvio, string][] = [['salvo', 'Salvo'], ['salvando', 'Salvando'], ['pendente', 'Alteração pendente'], ['falhou', 'Falhou']]

export function GaleriaAvisos() {
  const [conexao, setConexao] = useState<SituacaoConexao>('sem')
  const [envio, setEnvio] = useState<SituacaoEnvio>('salvo')
  const [pendentes, setPendentes] = useState(3)
  const [gaveta, setGaveta] = useState<SituacaoGaveta>('emperrada')
  const [versao, setVersao] = useState('')
  const tentativas = useRef(0)
  const relogio = useRef(0)
  const depois = (ms: number, fazer: () => void) => { window.clearTimeout(relogio.current); relogio.current = window.setTimeout(fazer, ms) }

  return <>
    <h1>Avisos de conexão e salvamento</h1>

    <h2>Conexão, para mexer</h2>
    <div className="gal-avisos-controles">
      {CONEXOES.map(([s, nome]) => <button key={s} type="button" data-ir={s} aria-pressed={conexao === s} onClick={() => { window.clearTimeout(relogio.current); setConexao(s) }}>{nome}</button>)}
    </div>
    <div id="avisos-viva" className="gal-avisos-tela">
      <AvisoDeConexao situacao={conexao} aoTentar={() => { setConexao('reconectando'); depois(3600, () => setConexao('conectado')) }} />
    </div>

    <h2>Não abriu</h2>
    <div className="gal-avisos-controles">
      <button type="button" data-ir="recomecar" onClick={() => { tentativas.current = 0; setGaveta('emperrada') }}>Recomeçar</button>
    </div>
    <div id="avisos-gaveta" className="gal-avisos-quadro">
      {/* A primeira tentativa emperra; a segunda abre. */}
      <GavetaEmperrada situacao={gaveta} aoTentar={() => { if (++tentativas.current > 1) setGaveta('aberta') }} />
    </div>

    <h2>Duas versões da ficha</h2>
    <div id="avisos-conflito" className="gal-avisos-quadro">
      <GavetaEmperrada conflito={{ aoManterMinha: () => setVersao('Ficou a sua versão.'), aoUsarDoServidor: () => setVersao('Ficou a versão do servidor.') }} />
      <p role="status">{versao}</p>
    </div>
    <div id="avisos-conflito-390" className="gal-avisos-390"><GavetaEmperrada conflito={{ aoManterMinha: () => {}, aoUsarDoServidor: () => {} }} /></div>

    <h2>Salvamento, para mexer</h2>
    <div className="gal-avisos-controles">
      {ENVIOS.map(([s, nome]) => <button key={s} type="button" data-ir={`envio-${s}`} aria-pressed={envio === s} onClick={() => setEnvio(s)}>{nome}</button>)}
      <button type="button" data-ir="muitas" onClick={() => setPendentes(n => n === 128 ? 3 : 128)}>3 ou 128 pendentes</button>
    </div>
    <div id="avisos-tubo"><TuboDeSalvamento situacao={envio} pendentes={pendentes} aoTentar={() => { setEnvio('salvando'); depois(900, () => setEnvio('salvo')) }} /></div>
    <div id="avisos-tubo-compacto" className="gal-avisos-390"><TuboDeSalvamento compacto situacao={envio} pendentes={pendentes} aoTentar={() => setEnvio('salvando')} /></div>

    <h2>Estados da folha</h2>
    <div className="gal-avisos-grade">
      {CONEXOES.map(([s, nome]) => <figure key={s} id={`avisos-estado-${s}`}><AvisoDeConexao situacao={s} /><figcaption>{nome}</figcaption></figure>)}
    </div>
    <div className="gal-avisos-grade">
      <figure id="avisos-estado-gaveta"><GavetaEmperrada /><figcaption>Não abriu</figcaption></figure>
      <figure><GavetaEmperrada situacao="aberta" /><figcaption>Aberta</figcaption></figure>
    </div>
    <div className="gal-avisos-grade">
      {ENVIOS.map(([s, nome]) => <figure key={s} id={`avisos-estado-envio-${s}`}><TuboDeSalvamento situacao={s} pendentes={1} aoTentar={() => {}} /><figcaption>{nome}</figcaption></figure>)}
    </div>

    <h2>Casos extremos</h2>
    <div className="gal-avisos-grade">
      <figure id="avisos-extremo-128"><TuboDeSalvamento situacao="pendente" pendentes={128} /><figcaption>128 pendentes</figcaption></figure>
      <figure id="avisos-extremo-compacto" className="gal-avisos-390"><TuboDeSalvamento compacto situacao="pendente" pendentes={128} /><figcaption>Compacto, 128</figcaption></figure>
      <figure className="gal-avisos-390"><TuboDeSalvamento compacto situacao="falhou" aoTentar={() => {}} /><figcaption>Compacto, falhou</figcaption></figure>
      <figure id="avisos-extremo-frase"><AvisoDeConexao situacao="sem" frase="Reconecte o aparelho para abrir a ficha e enviar as alterações pendentes. Se a mesa estiver desligada, peça a quem conduz a sessão para ligá-la e tente de novo daqui a alguns minutos." /><figcaption>Frase longa</figcaption></figure>
      <figure id="avisos-extremo-etiqueta"><GavetaEmperrada mensagem="Não foi possível abrir a ficha porque o aparelho perdeu a conexão com a mesa" /><figcaption>Etiqueta longa</figcaption></figure>
    </div>
  </>
}
