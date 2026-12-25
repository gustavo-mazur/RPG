'use client'

import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Botao } from '../botoes/Botao'
import { Moldura } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { Divisoria } from '../pecas/Papel'
import { Cadeado } from './Cadeado'
import { ENCAIXE, FICHA, FICHA_ESCURA, FOCO } from './formas'
import { Presilha } from './Presilha'
import { paragrafos, textoDoCadeado } from './texto'
import { semMovimento } from '../movimento/semMovimento'
import { useAbertura } from './useAbertura'
import { useGestos } from './useGestos'

export type EstadoDaPasta = 'disponivel' | 'aprendida' | 'bloqueada'

export type PropsPastaDeHabilidade = {
  nome: string
  /** Pontos no aspecto que a habilidade exige. */
  nivel: number
  /** Texto inteiro da regra; cada linha é um parágrafo. */
  texto: string
  estado?: EstadoDaPasta
  /** Pré-requisito além do nível, como a regra escreve. */
  requisito?: string
  /** O que falta, por escrito. Só aparece na pasta bloqueada. */
  falta?: string
  /** Pontos de aspecto que faltam; vai gravado no cadeado. */
  faltam?: number
  /** Sem ação, não há botão "Aprender". */
  aoAprender?: () => void
  abertaDeInicio?: boolean
  disabled?: boolean
  /** Nível do título na página. */
  titulo?: 3 | 4 | 5
  /** Só para a galeria: `cima`, `foco` ou `destravando`. */
  'data-estado'?: string
}

/** Pasta de uma habilidade na sua prateleira. Use dentro de `EstanteDeHabilidades`. */
export function PastaDeHabilidade({ nome, nivel, texto, estado: recebido = 'disponivel', requisito, falta, faltam, aoAprender,
  abertaDeInicio = false, disabled = false, titulo = 4, 'data-estado': forcado }: PropsPastaDeHabilidade) {
  const raiz = useRef<HTMLLIElement>(null)
  const id = useId()
  const [aberta, setAberta] = useState(abertaDeInicio)
  // O texto continua desenhado enquanto a pasta fecha.
  const [montada, setMontada] = useState(abertaDeInicio)
  // Aprender grava na hora; até a pasta fechar, ela continua desenhada como estava.
  const [segura, setSegura] = useState<EstadoDaPasta | null>(null)
  const estado = segura ?? recebido
  const { anterior, vez } = useMudou(estado)
  const [caiu, setCaiu] = useState(0)
  const [presa, setPresa] = useState(0)
  // O que estava escrito no cadeado fica até ele cair.
  const antiga = useRef({ falta, faltam })
  if (estado === 'bloqueada') antiga.current = { falta, faltam }
  const caindo = anterior === 'bloqueada' && estado !== 'bloqueada' && vez > caiu
  const fechando = vez > presa && estado === 'aprendida'
  const destravando = caindo || forcado === 'destravando'
  const Titulo = `h${titulo}` as const

  useAbertura(raiz, aberta, () => {
    flushSync(() => setMontada(false))
    setSegura(null)
  })

  useGestos({ raiz, vez, caindo, fechando, anterior, setCaiu, setPresa })

  const bloqueada = estado === 'bloqueada'
  const situacao = fechando ? 'disponivel' : estado
  const escrito = bloqueada ? falta : caindo ? antiga.current.falta : undefined
  const alternar = () => {
    setSegura(null)
    if (!aberta) setMontada(true)
    setAberta(!aberta)
  }
  // A mudança sai já no toque. A presilha só fecha depois da pasta.
  const aprender = () => {
    if (segura) return
    if (!semMovimento()) { setSegura(recebido); setAberta(false) }
    aoAprender?.()
  }
  const visivel = aberta || montada
  return <li ref={raiz} className="dv-estante-pasta" data-situacao={situacao} data-estado={forcado}
    data-aberta={visivel || undefined} data-fechando={fechando || undefined} data-caindo={caindo || undefined}>
    <Moldura desenho={ENCAIXE} />
    <div className={`dv-estante-ficha ${disabled ? 'dv-desligada' : ''}`}>
      <Moldura desenho={FOCO} className="dv-foco" />
      <Moldura desenho={situacao === 'aprendida' ? FICHA_ESCURA : FICHA} />
      <Titulo>
        <button type="button" className="dv-nativo dv-estante-cabeca" aria-expanded={aberta} aria-controls={id} disabled={disabled} onClick={alternar}>
          <i className="dv-estante-furo" />
          <span className="dv-estante-nivel"><span className="dv-oculto">Nível </span>{nivel}</span>
          <Divisoria />
          <span className="dv-estante-rotulo">
            <span className="dv-estante-nome">{nome}</span>
            {escrito && <span className="dv-estante-falta">{escrito}</span>}
            {!bloqueada && !caindo && <span className="dv-estante-resumo" aria-hidden>{paragrafos(texto)[0]}</span>}
            <span className="dv-oculto">{estado === 'aprendida' ? ', aprendida' : bloqueada ? ', bloqueada' : ''}</span>
          </span>
        </button>
      </Titulo>
      <div id={id} hidden={!visivel} className="dv-estante-texto">
        {paragrafos(texto).map(t => <p key={t}>{t}</p>)}
        {requisito && <p><strong>Pré-requisito:</strong> {requisito}</p>}
        {estado === 'disponivel' && (aoAprender || segura) && <Botao tipo="pequeno" aria-label={`Aprender ${nome}`} disabled={disabled} onClick={aprender}>Aprender</Botao>}
      </div>
    </div>
    {estado === 'aprendida' && <Presilha />}
    {(bloqueada || destravando) && <span className="dv-estante-trava">
      <Cadeado aberto={forcado === 'destravando'} texto={forcado === 'destravando' ? undefined : textoDoCadeado(bloqueada ? faltam : antiga.current.faltam)} />
    </span>}
  </li>
}
