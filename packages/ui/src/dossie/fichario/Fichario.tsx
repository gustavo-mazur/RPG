'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Busca } from '../painel/Busca'
import { Divisorias } from './Divisorias'
import { Argola, Desenho } from './Ferragens'
import { Folha } from './Folha'
import { BEIRA, CHASSI, LOMBADA, PAINEL, REGUA } from './formas'
import { visiveis, type AreaDoFichario, type MudancaDaNota, type NotaDoFichario } from './logica'
import { copiarFolha, rasgar, virarFolha } from './mover'
import { Placa } from './Placa'
import { useArrumar } from '../movimento/useArrumar'
import { semMovimento } from '../movimento/semMovimento'

export type PropsFichario = {
  areas: readonly AreaDoFichario[]
  notas: readonly NotaDoFichario[]
  /** `null` é Todas. */
  area: string | null
  /** Id da nota aberta na folha. */
  nota: string | null
  aoEscolherArea: (id: string | null) => void
  aoEscolherNota: (id: string) => void
  aoCriarArea?: (nome: string) => void
  aoRenomearArea?: (id: string, nome: string) => void
  /** Chamado depois da confirmação. As notas ficam sem área, e a tela volta a `area={null}`. */
  aoExcluirArea?: (id: string) => void
  aoCriarNota?: (area: string | null) => void
  aoMudarNota?: (id: string, mudanca: MudancaDaNota) => void
  aoFixar?: (id: string, fixada: boolean) => void
  aoExcluir?: (id: string) => void
  somenteLeitura?: boolean
  /** No caderno do mestre, cada área é um personagem, e quem não vê são os jogadores. */
  dono?: 'jogador' | 'mestre'
  situacao?: string
  /** A nota nova foi pedida e ainda não chegou: a anterior sai da folha, para nada ser escrito nela sem querer. */
  criando?: boolean
  /** Por que não dá para criar outra nota (limite atingido, por exemplo). */
  motivoSemNova?: string
}

export function Fichario({ areas, notas, area, nota, somenteLeitura, dono = 'jogador', situacao, criando, motivoSemNova, ...p }: PropsFichario) {
  const [busca, setBusca] = useState('')
  const [passo, setPasso] = useState<'lista' | 'folha'>('lista')
  const [perguntando, setPerguntando] = useState<string | null>(null)
  const lista = useRef<HTMLUListElement>(null)
  const pagina = useRef<HTMLElement>(null)
  const folha = useRef<HTMLDivElement>(null)
  const virando = useRef<ReturnType<typeof copiarFolha>>(null)
  const rasgo = useRef<ReturnType<typeof rasgar>>(null)

  const mostradas = visiveis(notas, area, busca)
  const aberta = criando ? undefined : notas.find(n => n.id === nota)
  const arrumar = useArrumar(lista, '.dv-fichario-item', mostradas.map(n => n.id).join('|'))
  /** Guarda a folha como está antes de um gesto que troca a nota. */
  const guardar = () => { if (folha.current && aberta && !semMovimento()) virando.current = copiarFolha(folha.current) }

  useLayoutEffect(() => {
    const antiga = virando.current
    virando.current = null
    if (antiga && pagina.current) virarFolha(pagina.current, antiga)
  }, [aberta?.id])
  // A placa rasgada some junto com o item; se quem usa não o tirar, ela volta inteira.
  useEffect(() => () => rasgo.current?.desfazer(), [])

  function escolher(id: string) {
    setPasso('folha'); setPerguntando(null)
    if (id !== nota) { guardar(); p.aoEscolherNota(id) }
  }
  async function excluir(id: string) {
    setPerguntando(null)
    setPasso('lista')
    // Espera a lista aparecer (na tela estreita ela estava escondida).
    await new Promise(requestAnimationFrame)
    const item = lista.current?.querySelector<HTMLElement>(`[data-nota="${CSS.escape(id)}"]`)
    if (item && !semMovimento() && !rasgo.current) {
      item.scrollIntoView({ block: 'nearest' })
      rasgo.current = rasgar(item)
      await rasgo.current.fim
    }
    arrumar(); guardar(); p.aoExcluir?.(id)
    const feito = rasgo.current
    requestAnimationFrame(() => requestAnimationFrame(() => {
      feito?.desfazer(); rasgo.current = null
      // O botão apertado sumiu com a nota: o foco segue para a que ficou aberta.
      if (document.activeElement === document.body) lista.current?.parentElement?.querySelector<HTMLElement>('[aria-current], .dv-fichario-vaga')?.focus({ preventScroll: true })
    }))
  }

  const vazio = !notas.length ? 'Nenhuma anotação ainda.' : busca.trim() ? 'Nenhuma anotação encontrada.' : dono === 'mestre' && area ? 'Nenhuma anotação deste personagem.' : 'Esta área está vazia.'
  return <div className="dv-fichario" data-passo={passo}>
    <section className="dv-fichario-capa" aria-label="Anotações">
      <Moldura desenho={CHASSI} />
      {['c', 'b'].map(l => <span key={l} className="dv-fichario-lombada" data-lado={l} aria-hidden><Moldura desenho={LOMBADA} /></span>)}
      {['ce', 'cd', 'be', 'bd'].map((c, i) => <ParafusoForte key={c} tamanho={21} giro={[10, -25, 35, 0][i]} className={`dv-fichario-canto dv-fichario-${c}`} />)}
      <Divisorias areas={areas} notas={notas} escolhida={area} aoCriar={somenteLeitura ? undefined : p.aoCriarArea}
        aoRenomear={somenteLeitura ? undefined : p.aoRenomearArea} aoExcluir={somenteLeitura ? undefined : p.aoExcluirArea}
        aoEscolher={id => { if (id !== area) { guardar(); setPasso('lista'); setPerguntando(null); p.aoEscolherArea(id) } }} />
      <div className="dv-fichario-meio">
        <Moldura desenho={PAINEL} />
        <ul ref={lista} className="dv-fichario-lista dv-fichario-rola" aria-label="Notas">
          {mostradas.map(n => <Placa key={n.id} nota={n} escolhida={n.id === nota} aoEscolher={() => escolher(n.id)} />)}
          {!mostradas.length && <li className="dv-fichario-vazio">{vazio}</li>}
        </ul>
        <span className="dv-fichario-beira" aria-hidden><Moldura desenho={BEIRA} /></span>
        <div className="dv-fichario-barra-de-baixo">
          <Busca rotulo="Buscar nas anotações" dica="Buscar" valor={busca} aoMudar={setBusca} />
          {!somenteLeitura && p.aoCriarNota && <button type="button" className="dv-nativo dv-fichario-vaga" disabled={!!motivoSemNova || criando}
            onClick={() => { guardar(); setBusca(''); setPasso('folha'); p.aoCriarNota!(area) }}>
            <Desenho nome="mais" tamanho={18} />Nova nota
          </button>}
        </div>
        {motivoSemNova && <p className="dv-fichario-motivo">{motivoSemNova}</p>}
      </div>
      <section ref={pagina} className="dv-fichario-pagina" aria-label="Nota aberta">
        <Folha ref={folha} areas={areas} nota={aberta} somenteLeitura={somenteLeitura} dono={dono} situacao={situacao} criando={criando} confirmando={!!aberta && perguntando === aberta.id}
          aoMudar={m => aberta && p.aoMudarNota?.(aberta.id, m)}
          aoFixar={() => { if (aberta) { arrumar(); p.aoFixar?.(aberta.id, !aberta.fixada) } }}
          aoPedirExclusao={() => aberta && setPerguntando(aberta.id)} aoCancelar={() => setPerguntando(null)}
          aoExcluir={() => aberta && void excluir(aberta.id)} aoVoltar={() => setPasso('lista')} />
        <span className="dv-fichario-regua" aria-hidden><Moldura desenho={REGUA} /></span>
        <span className="dv-fichario-argolas" aria-hidden><Argola /><Argola /><Argola /></span>
      </section>
    </section>
  </div>
}
