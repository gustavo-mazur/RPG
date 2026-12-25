'use client'

import { useRef, useState } from 'react'
import { Moldura, type Desenho } from '../moldura/Moldura'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BRACADEIRA, PARADA, PLACA_C, PLACA_E, PLAQUINHA, PLAQUINHA_FOLHA } from './formas'
import { textoEnvio, type SituacaoEnvio } from './tipos'
import { useCapsula } from './useCapsula'

export type PropsTubo = {
  situacao: SituacaoEnvio
  /** Quantas alterações esperam o envio. */
  pendentes?: number
  /** Cabe num cabeçalho estreito. */
  compacto?: boolean
  /** Sem ele, a etiqueta de falha não é um botão. */
  aoTentar?: () => void
}

const Bracadeira = () => <span className="dv-avisos-bracadeira" aria-hidden>
  <Moldura desenho={BRACADEIRA} />
  <ParafusoForte tipo="fenda" giro={-45} tamanho={18} /><ParafusoForte tipo="fenda" giro={-45} tamanho={18} />
</span>
const Ponta = ({ nome, desenho }: { nome: string; desenho: Desenho }) => <span className="dv-avisos-placa">
  <Moldura desenho={desenho} /><i /><b>{nome}</b>
</span>

/** Faixa de salvamento: a cápsula leva as mudanças do aparelho até a mesa. */
export function TuboDeSalvamento({ situacao, pendentes = 1, compacto = false, aoTentar }: PropsTubo) {
  const raiz = useRef<HTMLDivElement>(null)
  useCapsula(raiz, situacao)
  const [inicial] = useState(situacao)
  const pendente = situacao === 'pendente', falhou = situacao === 'falhou'
  // Cada etiqueta que sai leva o que mostrava.
  const ultimo = useRef(pendentes)
  if (pendente) ultimo.current = pendentes
  const naMesa = useRef<Exclude<SituacaoEnvio, 'pendente'>>(situacao === 'pendente' ? 'salvando' : situacao)
  if (situacao !== 'pendente') naMesa.current = situacao
  const troca = useMudou(situacao)
  const [anuncio, setAnuncio] = useState({ vez: 0, texto: '' })
  if (anuncio.vez !== troca.vez) setAnuncio({ vez: troca.vez, texto: textoEnvio(situacao, pendentes) })

  const n = ultimo.current, mesa = naMesa.current
  const Tag = falhou && aoTentar ? 'button' : 'span'
  const placa = compacto ? PLACA_C : PLACA_E

  return <div ref={raiz} className="dv-avisos-tubo" data-situacao={situacao} data-compacto={compacto || undefined}>
    <div className="dv-avisos-linha">
      <Ponta nome="Aparelho" desenho={placa} />
      <Bracadeira />
      <span className="dv-avisos-cano">
        <span className="dv-avisos-capsula" data-parada={inicial === 'pendente' || inicial === 'falhou' || undefined} style={{ ['--p' as string]: PARADA[inicial] }} aria-hidden>
          <i /><em /><i />
        </span>
        <span className="dv-avisos-trava" aria-hidden><i /></span>
        <span className="dv-avisos-preso dv-avisos-na-trava" data-visivel={pendente || undefined}>
          <span className="dv-avisos-plaquinha">
            <Moldura desenho={PLAQUINHA} />
            <span>{compacto ? n : textoEnvio('pendente', n)}{compacto && <span className="dv-avisos-so-leitor"> {n === 1 ? 'alteração pendente' : 'alterações pendentes'}</span>}</span>
          </span>
        </span>
        <span className="dv-avisos-preso dv-avisos-na-mesa" data-visivel={!pendente || undefined}>
          <Tag className={`dv-avisos-plaquinha ${Tag === 'button' ? 'dv-nativo' : ''}`}
            {...(Tag === 'button' ? { type: 'button' as const, onClick: aoTentar, 'aria-label': 'Não salvou. Tentar novamente' } : {})}>
            <Moldura desenho={mesa === 'falhou' ? PLAQUINHA : PLAQUINHA_FOLHA} />
            <span>{textoEnvio(mesa, n)}</span>
            {Tag === 'button' && !compacto && <u>Tentar novamente</u>}
          </Tag>
        </span>
      </span>
      <Bracadeira />
      <Ponta nome="Mesa" desenho={placa} />
    </div>
    <span role="status" className="dv-avisos-so-leitor">{anuncio.texto}</span>
  </div>
}
