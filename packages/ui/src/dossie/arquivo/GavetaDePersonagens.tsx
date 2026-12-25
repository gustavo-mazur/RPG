'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { TEMPO } from '../movimento/tempos'
import { CartaoDeRascunho, type RascunhoDoArquivo } from './CartaoDeRascunho'
import { CrachaDoArquivo, type PersonagemDoArquivo } from './CrachaDoArquivo'
import { vizinho } from './fila'
import { CONVITE, FRENTE, FUNDO } from './formas'
import { Parede, Puxador, Quina } from './Puxador'
import { useArrumar } from '../movimento/useArrumar'
import { useFila } from './useFila'
import { VagaDeCriar } from './Vaga'

export type PropsGavetaDePersonagens = {
  personagens: readonly PersonagemDoArquivo[]
  rascunhos?: readonly RascunhoDoArquivo[]
  /** Nomes das etapas da criação, para os rascunhos. */
  etapas: readonly string[]
  /** Frase da ação em andamento, como "Duplicando a ficha…". Desliga as ações. */
  ocupado?: string
  /** Id do personagem que está abrindo. */
  abrindo?: string
  aoCriar: () => void
  aoAbrir: (id: string) => void
  aoContinuar: (id: string) => void
  aoDuplicar: (id: string) => void
  /** Já confirmado. A peça tritura quando o id sai da lista. */
  aoExcluir: (id: string) => void
}
type Pendente = { id: string; posicao: number; nome: string; rascunho: boolean }

/** Gaveta do arquivo de personagens. Ocupa a altura do contêiner e rola por dentro. */
export function GavetaDePersonagens({ personagens, rascunhos = [], etapas, ocupado, abrindo, aoCriar, aoAbrir, aoContinuar, aoDuplicar, aoExcluir }: PropsGavetaDePersonagens) {
  const raiz = useRef<HTMLElement>(null)
  const miolo = useRef<HTMLDivElement>(null)
  const jogo = useFila(personagens), rasc = useFila(rascunhos)
  const [escolhido, setEscolhido] = useState<string>()
  const [aviso, setAviso] = useState('')
  // Quem não estava na primeira pintura chega subindo de dentro da gaveta.
  const [iniciais] = useState(() => new Set([...personagens, ...rascunhos].map(i => i.id)))
  const pendente = useRef<Pendente>(null)
  const chave = [...jogo.lista, ...rasc.lista].map(n => n.item.id).join('|')
  const registrar = useArrumar(miolo, '.dv-arquivo-lugar', chave, TEMPO.longo)
  const saindo = [...jogo.lista, ...rasc.lista].some(n => n.saindo)
  const [arrumando, setArrumando] = useState(false)
  useEffect(() => {
    if (saindo) return setArrumando(true)
    const espera = setTimeout(() => setArrumando(false), TEMPO.longo)
    return () => clearTimeout(espera)
  }, [saindo])
  const vazia = !jogo.lista.length && !rasc.lista.length
  const muitos = jogo.lista.length > 4

  useLayoutEffect(() => {
    const p = pendente.current
    const ids = personagens.map(i => i.id), idsR = rascunhos.map(i => i.id)
    const desta = p?.rascunho ? idsR : ids
    // O foco só muda de lugar quando o triturador termina, para o vizinho não abrir as ações no meio.
    if (!p || saindo || desta.includes(p.id)) return
    pendente.current = null
    setAviso(`${p.nome} excluído`)
    const proximo = vizinho(desta, p.posicao) ?? (p.rascunho ? ids : idsR)[0]
    const lugar = proximo ? raiz.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(proximo)}"]`) : null
    const alvo = lugar
      ? lugar.querySelector<HTMLElement>('.dv-arquivo-abrir:not(:disabled), .dv-arquivo-abrir button:not(:disabled)') ?? lugar.querySelector('article')
      : raiz.current?.querySelector<HTMLElement>('[data-criar]:not(:disabled)')
    ;(alvo ?? raiz.current)?.focus()
  }, [personagens, rascunhos, saindo])

  const excluir = (id: string, nome: string, posicao: number, rascunho: boolean) => {
    pendente.current = { id, posicao, nome: nome.trim() || 'Rascunho', rascunho }
    aoExcluir(id)
  }
  const acrescentar = (fazer: () => void) => { registrar(); fazer() }
  const fim = (concluir: (id: string) => void, id: string) => () => { registrar(); concluir(id) }
  const vaga = <div className="dv-arquivo-lugar dv-arquivo-lugar-vaga" data-id="criar"><VagaDeCriar desligada={!!ocupado} aoCriar={() => acrescentar(aoCriar)} /></div>

  return <section ref={raiz} tabIndex={-1} className="dv-arquivo" aria-label="Arquivo de personagens" aria-busy={!!ocupado} data-arrumando={saindo || arrumando || undefined}>
    <div className="dv-arquivo-caixa">
      <Moldura desenho={FUNDO} />
      <Parede /><Parede />
      <div ref={miolo} className="dv-arquivo-miolo" data-vazia={vazia || undefined}>
        <ul className="dv-arquivo-grade" aria-label="Em jogo" data-poucos={jogo.lista.length < 4 || undefined}>
          {jogo.lista.map(({ item: { id, ...p }, saindo }, i) => <li key={id} data-id={id} data-novo={!iniciais.has(id) || undefined} className="dv-arquivo-lugar">
            <CrachaDoArquivo {...p} desligado={!!ocupado} escolhido={escolhido === id} abrindo={abrindo === id} triturando={saindo}
              aoEscolher={() => setEscolhido(id)} aoAbrir={() => aoAbrir(id)} aoDuplicar={() => acrescentar(() => aoDuplicar(id))}
              aoExcluir={() => excluir(id, p.nome, i, false)} aoTriturado={fim(jogo.concluir, id)} />
          </li>)}
          {!muitos && <li className="dv-arquivo-item-vaga">{vaga}</li>}
        </ul>
        {vazia && <div className="dv-arquivo-convite">
          <Moldura desenho={CONVITE} />
          <h2>Seu primeiro recruta</h2>
          <p>Crie um personagem para distribuir atributos, escolher habilidades e definir sua Essência. Você pode voltar ao rascunho a qualquer momento.</p>
        </div>}
        {(muitos || rasc.lista.length > 0) && <div className="dv-arquivo-lado">
          {muitos && vaga}
          {rasc.lista.length > 0 && <ul className="dv-arquivo-rascunhos" aria-label="Rascunhos">
            {rasc.lista.map(({ item: { id, ...r }, saindo }, i) => <li key={id} data-id={id} data-novo={!iniciais.has(id) || undefined} className="dv-arquivo-lugar">
              <CartaoDeRascunho {...r} etapas={etapas} desligado={!!ocupado} triturando={saindo}
                aoContinuar={() => aoContinuar(id)} aoDuplicar={() => acrescentar(() => aoDuplicar(id))}
                aoExcluir={() => excluir(id, r.nome, i, true)} aoTriturado={fim(rasc.concluir, id)} />
            </li>)}
          </ul>}
        </div>}
      </div>
    </div>
    <div className="dv-arquivo-frente">
      <Moldura desenho={FRENTE} />
      <Quina /><Quina />
      <Puxador />
      <p role="status" className="dv-arquivo-ocupado">{ocupado}</p>
    </div>
    <p role="status" className="dv-oculto">{aviso}</p>
  </section>
}
