'use client'

import { useContext, useEffect, useRef, type ReactNode } from 'react'
import { Rebite } from '../identidade/metais'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Divisoria } from '../pecas/Papel'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ArteModulo } from './artes'
import { Cabos, Puxador, Tomada } from './Encaixe'
import { Camada, Erguido } from './Erguido'
import { BEIRAL, CAIXA_SOLTA, CELULA, CUSTO, FOCO_MODULO, FUNDO, MODULO, TAMPA_VAGA, TRACEJADO } from './formas'
import { animarChegada, animarSaida, animarRemocao, animarVolta } from './gestos'
import { Travas } from './Travas'

export type Implante = {
  id: string
  nome: string
  /** Situação escrita pela tela, como "Fora do corpo, cibernético". */
  detalhe: string
  /** Quanto tira do limite de Sobrecarga. A conta é de quem chama. */
  custo: number
  /** Falso: fora do corpo, com os contatos soltos, sem cobrir a fita. */
  instalado?: boolean
  arte?: ReactNode
}

export type PropsModuloDeImplante = {
  /** Sem implante, a vaga fica livre. */
  implante?: Implante
  /** Esperando a confirmação: o módulo sai do encaixe. */
  removendo?: boolean
  /** Motivo escrito de não caber mais nada na vaga livre. */
  semEspaco?: string
  disabled?: boolean
  /** Desenha a célula com o chassi em volta, para usar fora da baia. */
  solta?: boolean
  /** Entra pelo trilho até o pente conectar. */
  chegou?: boolean
  aoAdicionar?: () => void
  aoAbrir?: (id: string) => void
  aoPedirRemocao?: (id: string) => void
  aoRemover?: (id: string) => void
  aoCancelar?: () => void
  /** Força um estado visual (`cima` ou `foco`). Só a galeria usa. */
  'data-estado'?: string
}

export function ModuloDeImplante({ implante, removendo = false, semEspaco, disabled = false, solta = false, chegou = false, aoAdicionar, aoAbrir, aoPedirRemocao, aoRemover, aoCancelar, 'data-estado': estado }: PropsModuloDeImplante) {
  const raiz = useRef<HTMLDivElement>(null)
  const encaixe = useRef<HTMLDivElement>(null)
  const corpo = useRef<HTMLDivElement>(null)
  const camada = useContext(Camada)
  const { vez } = useMudou(removendo)
  useMovimento(raiz, () => { if (chegou) animarChegada() }, [])
  useMovimento(raiz, () => { if (vez && removendo && corpo.current) animarRemocao(corpo.current) }, [vez])

  // O botão que tinha o foco some na troca; o foco segue para o que o substitui.
  useEffect(() => {
    if (vez) raiz.current?.querySelector<HTMLElement>(removendo ? '[data-cancela]' : '.dv-implantes-acao')?.focus({ preventScroll: true })
  }, [vez])

  const fora = implante?.instalado === false
  const nome = implante?.nome.trim() || 'Sem nome'
  const custo = implante ? (fora ? 0 : implante.custo) : 0

  const modulo = implante && (
  <div ref={corpo} className="dv-implantes-corpo" data-erguido={removendo || undefined} tabIndex={-1}>
    <button type="button" className="dv-nativo dv-implantes-modulo" disabled={disabled} onClick={() => aoAbrir?.(implante.id)}
      aria-label={`${nome}. ${implante.detalhe}. ${custo ? `Tira ${custo} do limite de Sobrecarga` : 'Não muda o limite de Sobrecarga'}`}>
      <Moldura desenho={FOCO_MODULO} className="dv-foco" />
      <Moldura desenho={MODULO} />
      <Puxador />
      {[-40, 35, 50, -30].map(giro => <ParafusoForte key={giro} tipo="fenda" giro={giro} tamanho={14} />)}
      <span className="dv-implantes-arte">{implante.arte ?? <ArteModulo />}</span>
      <Divisoria />
      <span className="dv-implantes-texto">
        <strong data-longo={nome.length > 34 ? 'muito' : nome.length > 14 ? 'um' : undefined}>{nome}</strong>
        <small>{implante.detalhe}</small>
        <span className="dv-implantes-custo"><Moldura desenho={CUSTO} /><Rebite tamanho={8} /><b>{custo}</b><Rebite tamanho={8} /></span>
      </span>
    </button>
    <span className="dv-implantes-contatos" aria-hidden><i /><i className="dv-implantes-aceso" /><b /></span>
    {!removendo && aoPedirRemocao && <span className="dv-implantes-aba">
      <button type="button" className="dv-nativo dv-implantes-acao" disabled={disabled} onClick={() => aoPedirRemocao(implante.id)} aria-label={`Remover ${nome}`}>Remover</button>
    </span>}
  </div>
  )

  return <div ref={raiz} className={`dv-implantes-vaga ${disabled ? 'dv-desligada' : ''}`} data-estado={estado}
    data-solta={solta || undefined} data-removendo={removendo || undefined} data-fora={fora || undefined} data-vazia={!implante || undefined}>
    <Moldura desenho={solta ? CAIXA_SOLTA : CELULA} />
    {solta && <Travas />}
    {!implante
      ? <button type="button" className="dv-nativo dv-implantes-livre" disabled={disabled || !!semEspaco} onClick={aoAdicionar}>
        <span className="dv-implantes-fundo" aria-hidden><Moldura desenho={FUNDO} /><Tomada /><Tomada /><Puxador baixo /></span>
        <span className="dv-implantes-corte">
          <span className="dv-implantes-tampa">
            <Moldura desenho={TAMPA_VAGA} />
            <Moldura desenho={TRACEJADO} className="dv-implantes-tracejado" />
            {[0, 1, 2, 3].map(i => <Rebite key={i} tamanho={11} />)}
            <span className="dv-implantes-dizer">
              <b>+ Implante</b>
              {semEspaco && <small>{semEspaco}</small>}
            </span>
            <Puxador />
            <Puxador baixo />
          </span>
          <Moldura desenho={BEIRAL} className="dv-implantes-beiral" />
        </span>
      </button>
      : <div ref={encaixe} className="dv-implantes-baia">
        <span className="dv-implantes-fundo" aria-hidden><Moldura desenho={FUNDO} /><i /><i /></span>
        {removendo && <Cabos />}
        {removendo && camada ? <Erguido onde={encaixe} fora={fora}>{modulo}</Erguido> : modulo}
        {removendo && <div className="dv-implantes-acoes">
          <button type="button" className="dv-nativo dv-implantes-acao" data-firme onClick={() => animarSaida(raiz.current, corpo.current, () => aoRemover?.(implante.id))} aria-label={`Confirmar remoção de ${nome}`}>Confirmar</button>
          <button type="button" className="dv-nativo dv-implantes-acao" data-cancela onClick={() => animarVolta(raiz.current, corpo.current, () => aoCancelar?.())}>Cancelar</button>
        </div>}
      </div>}
  </div>
}
