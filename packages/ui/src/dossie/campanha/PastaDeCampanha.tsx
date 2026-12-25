'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CrachaArrancado, CrachaDaPasta, nomeDe, PlacaResto, VagaDaPasta, type Pessoa } from './Crachas'
import { Aba, Regua } from './Ferragens'
import { FOCO_PASTA, FOLHA, PAPEL, PASTA } from './formas'
import { contagem, lotacao, tamanhoDoTitulo } from './logica'
import { abrirCapa, arrancarFoto, puxarPergunta, subirTitulo, virarAba } from './movimento'
import { Nova, type PropsNova } from './Nova'
import { ConfirmarSaida } from './Saida'

type DoMestre = { tipo: 'mestre'; titulo: string; personagens: readonly Pessoa[]; aoAbrir: () => void; aoConvidar?: () => void }
type DoJogador = {
  tipo: 'jogador'; titulo: string; mestre: string
  /** A ficha da própria pessoa. Sem ela, fica a vaga. */
  eu?: Pessoa | null
  colegas: readonly Pessoa[]
  aoAbrir: () => void
  aoLevarFicha?: () => void
  /** Chamado depois da animação de saída. Sem ação, não há como sair. */
  aoSair?: () => void
  /** `some` leva a pasta embora depois da foto; `vaga` deixa a tela mostrar "Levar ficha". */
  depoisDeSair?: 'vaga' | 'some'
  /** Parado no rasgo, depois de sair. */
  saiu?: boolean
}
export type PropsPasta = (DoMestre | DoJogador | ({ tipo: 'nova' } & PropsNova)) & {
  /** Congela um momento da folha. Só a galeria usa. */
  'data-estado'?: 'cima' | 'foco'
}

const ROTULO = { mestre: 'Mestre', jogador: 'Jogador', nova: 'Nova campanha' } as const

/** Pasta de campanha, folha 38. A mesma instância passa de `nova` a `mestre` quando a campanha é criada. */
export function PastaDeCampanha(props: PropsPasta) {
  const raiz = useRef<HTMLElement>(null)
  const campo = useRef<HTMLInputElement>(null)
  const sair = useRef<HTMLButtonElement>(null)
  const [fase, setFase] = useState<'parada' | 'perguntando' | 'puxando' | 'saindo'>('parada')
  const [antes, setAntes] = useState<string | null>(null)
  const [tipoVisto, setTipoVisto] = useState(props.tipo)
  const lugarDoNome = useRef<{ x: number; y: number } | null>(null)
  if (tipoVisto !== props.tipo) {
    setTipoVisto(props.tipo)
    if (tipoVisto === 'nova') setAntes(ROTULO.nova)
  }

  // Guarda onde o nome estava escrito, enquanto o campo ainda existe.
  useLayoutEffect(() => {
    if (props.tipo === 'nova') return () => {
      const r = campo.current?.getBoundingClientRect()
      if (r) lugarDoNome.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }
    const de = lugarDoNome.current
    lugarDoNome.current = null
    if (!raiz.current || !de) return
    subirTitulo(raiz.current, de)
    virarAba(raiz.current, () => setAntes(null))
  }, [props.tipo])

  useEffect(() => {
    if (fase === 'puxando' && raiz.current) return puxarPergunta(raiz.current, () => setFase('saindo'))
    if (fase !== 'saindo' || props.tipo !== 'jogador' || !raiz.current) return
    const el = raiz.current, some = props.depoisDeSair === 'some'
    arrancarFoto(el, some, () => { props.aoSair?.(); setFase('parada') })
  }, [fase])

  const titulo = props.tipo === 'nova' ? '' : props.titulo
  const cancelar = () => { setFase('parada'); requestAnimationFrame(() => sair.current?.focus({ preventScroll: true })) }
  const abrir = () => { if (props.tipo !== 'nova' && raiz.current && raiz.current.dataset.abrindo === undefined) abrirCapa(raiz.current, props.aoAbrir) }
  const dentro = fase === 'perguntando'

  return <article ref={raiz} className="dv-campanha" data-tipo={props.tipo} data-estado={props['data-estado']} data-saindo={fase === 'saindo' || undefined}
    aria-label={props.tipo === 'nova' ? 'Nova campanha' : `Campanha ${titulo}`}>
    <span className="dv-campanha-verso" aria-hidden>
      <Moldura desenho={PASTA} />
      {[0, 1, 2].map(i => <i key={i}><Moldura desenho={PAPEL} /></i>)}
    </span>
    <div className="dv-campanha-capa">
      <Moldura desenho={FOCO_PASTA} className="dv-foco" />
      <Moldura desenho={PASTA} />
      <span className="dv-campanha-folha" aria-hidden><Moldura desenho={FOLHA} /></span>
      <Regua />
      <Aba texto={antes ?? ROTULO[props.tipo]} />
      {props.tipo !== 'nova' && <button type="button" className="dv-nativo dv-campanha-abrir" onClick={abrir} inert={dentro}
        aria-label={props.tipo === 'mestre'
          ? `Abrir ${titulo}. Você é o mestre. ${contagem(props.personagens.length)}${props.personagens.map((p, i) => `${i ? ', ' : ': '}${nomeDe(p)}`).join('')}`
          : `Abrir ${titulo}. Você é jogador, mestre ${props.mestre}`} />}
      <div className="dv-campanha-dentro" inert={dentro} data-encoberto={dentro || undefined}>
        {props.tipo === 'nova' && <Nova {...props} campo={campo} />}
        {props.tipo === 'mestre' && <>
          <h3 className="dv-campanha-titulo" data-tamanho={tamanhoDoTitulo(titulo)} title={titulo}><span>{titulo}</span></h3>
          <i className="dv-campanha-linha" aria-hidden />
          <p className="dv-campanha-resumo">{contagem(props.personagens.length)}</p>
          <ul className="dv-campanha-gente">
            {lotacao(props.personagens).vistos.map(p => <li key={p.id}><CrachaDaPasta pessoa={p} tipo="membro" comNome /></li>)}
            {lotacao(props.personagens).resto > 0 && <li><PlacaResto resto={lotacao(props.personagens).resto} tipo="membro" /></li>}
            {props.aoConvidar && <li><VagaDaPasta tipo="membro" texto="Convidar" aoEscolher={props.aoConvidar} /></li>}
          </ul>
        </>}
        {props.tipo === 'jogador' && <>
          <div className="dv-campanha-sobre">
            <h3 className="dv-campanha-titulo" data-tamanho={tamanhoDoTitulo(titulo)} title={titulo}><span>{titulo}</span></h3>
            <p className="dv-campanha-resumo" title={`Mestre ${props.mestre}`}>Mestre {props.mestre}</p>
            {props.aoSair && !props.saiu && <button type="button" ref={sair} className="dv-nativo dv-campanha-sair" disabled={fase !== 'parada'}
              onClick={() => setFase('perguntando')}>Sair da campanha</button>}
          </div>
          <div className="dv-campanha-eu">
            {props.saiu || fase === 'saindo' ? <CrachaArrancado pessoa={props.saiu ? null : props.eu} />
              : props.eu ? <CrachaDaPasta pessoa={props.eu} tipo="meu" comNome />
                : <VagaDaPasta tipo="meu" texto="Levar ficha" aoEscolher={props.aoLevarFicha} />}
          </div>
          <ul className="dv-campanha-gente" aria-label="Colegas">
            {lotacao(props.colegas).vistos.map(p => <li key={p.id}><CrachaDaPasta pessoa={p} /></li>)}
            {lotacao(props.colegas).resto > 0 && <li><PlacaResto resto={lotacao(props.colegas).resto} tipo="colega" /></li>}
          </ul>
        </>}
      </div>
      {(dentro || fase === 'puxando') && <ConfirmarSaida aoCancelar={cancelar} aoConfirmar={() => setFase('puxando')} />}
    </div>
  </article>
}
