'use client'

import { useCallback, useContext, useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { CaixaDeDados, type Conjuracao, type ControleDaCaixa, type LanceSorteado } from '../../caixa-dados/CaixaDeDados'
import { corDosIcones } from '../../caixa-dados/cores'
import { useJanela } from '../janela/useJanela'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ContextoDoConjunto } from './ConjuntoDeDados'
import { BARRA, BASE, BASE_P, FOLHA, FOLHA_P, TITULO } from './formas'
import { PlacaDoResultado, type ResultadoDaRolagem } from './PlacaDoResultado'

export type MesaDaRolagem = {
  /** `id` novo joga os dados. */
  lance: LanceSorteado | null
  /** Os dados estão no ar: nada mais é aceito até eles pararem. */
  rolando: boolean
  /** Os dados já tinham sido jogados: aparecem parados. */
  direto?: boolean
  aoTerminar: () => void
  custo?: number
  motivo?: string
  inscricao?: string
  conjuracao?: Conjuracao
}
export type PropsPainelDeRolagem = {
  aberto: boolean
  /** Esc e o X. Os dados jogados não se perdem: guarde-os antes. */
  aoFechar: () => void
  titulo: string
  icone?: ReactNode
  /** Nome do personagem. */
  quem: string
  /** Embaixo do nome, como "Luta, grau 2". */
  detalhe?: string
  /** Folha da esquerda, em `GrupoDaRolagem`. */
  opcoes: ReactNode
  /** Por que as opções não mudam agora. Elas continuam à vista, e o lugar da frase existe sempre. */
  trava?: string
  /** A frase é só um aviso: as opções continuam livres. */
  soAviso?: boolean
  mesa: MesaDaRolagem
  resultado: ResultadoDaRolagem | null
  /** No lugar da placa, antes de haver resultado. */
  espera: string
  dados: ReactNode
  /** Folha da direita: alvo e custo. */
  lado: ReactNode
  /** Os botões. A ordem e a quantidade não mudam: só o texto. */
  acoes: ReactNode
  /** Depois dos botões, no pé da folha da direita. */
  rodape?: ReactNode
}

/**
 * Moldura comum do teste, do ataque, da conjuração e da rolagem livre. A bandeja é a `CaixaDeDados` de sempre.
 * Cada parte tem lugar fixo: nada muda de tamanho entre antes e depois de rolar.
 */
export function PainelDeRolagem({ aberto, aoFechar, ...props }: PropsPainelDeRolagem) {
  const id = useId()
  const { conjunto, cor } = useContext(ContextoDoConjunto) ?? { conjunto: 'circuito' as const, cor: null }
  const { montada, vez, dialogo } = useJanela({ aberta: aberto, aoFechar })
  // Enquanto sai, o painel continua mostrando o último conteúdo.
  const ultimo = useRef(props)
  useLayoutEffect(() => { if (aberto) ultimo.current = props })
  const { titulo, icone, quem, detalhe, opcoes, trava, soAviso, mesa, resultado, espera, dados, lado, acoes, rodape } = aberto ? props : ultimo.current

  const placa = useRef<HTMLDivElement>(null)
  const controle = useRef<ControleDaCaixa>(null)
  const { rolando, direto, ...caixa } = mesa
  // No celular a bandeja pode estar fora da tela, e fora dela os dados não correm.
  useLayoutEffect(() => {
    if (rolando) dialogo.ref.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [rolando])
  const pular = useCallback(() => {
    controle.current?.pular()
    // O botão "Pular" some. O foco fica na placa, e não em "Confirmar", para a mesma tecla não confirmar sem querer.
    placa.current?.focus({ preventScroll: true })
  }, [])

  return <dialog {...dialogo} className="dv dv-rolagem" aria-labelledby={id}>
    {montada && <div key={vez} className="dv-rolagem-corpo" style={{ '--r-dado': corDosIcones(conjunto, cor) } as CSSProperties} data-rolando={rolando || undefined}>
      <Moldura desenho={BASE} className="dv-rolagem-larga" /><Moldura desenho={BASE_P} className="dv-rolagem-estreita" />
      <header className="dv-rolagem-titulo">
        <Moldura desenho={TITULO} />
        <ParafusoForte tamanho={14} giro={20} />
        {icone && <span className="dv-rolagem-icone" aria-hidden>{icone}</span>}
        <h2 id={id} tabIndex={-1} data-longo={titulo.length > 24 || undefined}>{titulo}</h2>
        <p><b>{quem}</b>{detalhe && <span>{detalhe}</span>}</p>
        <button type="button" className="dv-nativo dv-rolagem-fechar" aria-label="Fechar" title="Fechar" onClick={aoFechar}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M4 7L7 4L12 9L17 4L20 7L15 12L20 17L17 20L12 15L7 20L4 17L9 12Z" fill="currentColor" /></svg>
        </button>
      </header>
      <section className="dv-rolagem-folha dv-rolagem-opcoes" aria-label="Opções">
        <Folha /><div className="dv-rolagem-rola dv-rola" inert={!!trava && !soAviso}>{opcoes}</div>
        <p className="dv-rolagem-trava">{trava}</p>
      </section>
      <div className="dv-rolagem-bandeja">
        <CaixaDeDados ref={controle} conjunto={conjunto} corDosDados={cor} {...caixa} reduzirMovimento={direto || undefined} />
      </div>
      <PlacaDoResultado ref={placa} resultado={rolando ? null : resultado} rolando={rolando} espera={espera} aoPular={pular} />
      <section className="dv-rolagem-dados" aria-label="Dados"><Moldura desenho={FOLHA_P} />{dados}</section>
      <section className="dv-rolagem-folha dv-rolagem-lado" aria-label="Alvo e custo">
        <Folha /><div className="dv-rolagem-rola dv-rola">{lado}</div>
        <div className="dv-rolagem-acoes"><Moldura desenho={BASE_P} className="dv-rolagem-estreita" />{acoes}</div>
        {rodape && <div className="dv-rolagem-rodape">{rodape}</div>}
      </section>
      <p role="status" className="dv-oculto">{rolando ? 'Rolando os dados.' : resultado?.fala ?? ''}</p>
    </div>}
  </dialog>
}

/** A folha e as duas barras que a prendem. */
const Folha = () => <>
  <Moldura desenho={FOLHA} />
  {['cima', 'baixo'].map(l => <span key={l} className="dv-rolagem-barra" data-lado={l} aria-hidden><Moldura desenho={BARRA} /></span>)}
</>
