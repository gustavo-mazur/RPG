'use client'

import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { BotaoPlaca } from '../campos/BotaoPlaca'
import { FOLHA } from '../campos/formas'
import { Moldura } from '../moldura/Moldura'
import { Guias, Quadro } from './Quadro'
import { useJanela } from './useJanela'

export type PropsJanela = {
  aberta: boolean
  titulo: string
  /** Qualquer conteúdo. Ele rola por dentro quando não cabe. */
  children: ReactNode
  /** Botões do rodapé, em `BotaoPlaca`. Sem eles, só "Fechar". */
  acoes?: ReactNode
  /** Esc, clique no fundo e "Fechar". Ponha `aberta={false}`. */
  aoFechar: () => void
  /** 480, 680 ou 960 px. */
  largura?: 'pequena' | 'media' | 'grande'
  /** Falso quando fechar sem querer perderia algo digitado. */
  fecharNoFundo?: boolean
  /** O botão que abriu a janela saiu da tela (uma exclusão, por exemplo): decida quem recebe o foco. */
  seQuemAbriuSumiu?: () => void
}

/**
 * Janela comum: desce pelos trilhos, prende o foco e o devolve a quem abriu. O foco começa no título,
 * ou no elemento com `data-foco-inicial`. Enquanto ela sai, continua mostrando o último conteúdo aberto.
 */
export function Janela({ aberta, aoFechar, largura = 'media', fecharNoFundo = true, seQuemAbriuSumiu, titulo, children, acoes }: PropsJanela) {
  const id = useId()
  const { montada, vez, dialogo } = useJanela({ aberta, aoFechar, fecharNoFundo, seQuemAbriuSumiu, foco: d => d.querySelector('[data-foco-inicial]') })
  const agora = { titulo, children, acoes }
  const ultimo = useRef(agora)
  useLayoutEffect(() => { if (aberta) ultimo.current = agora })
  const mostra = aberta ? agora : ultimo.current

  return <dialog {...dialogo} className="dv dv-janela" data-largura={largura} aria-labelledby={id}>
    {montada && <>
      <Guias />
      <Quadro key={vez} titulo={mostra.titulo} idTitulo={id} acoes={mostra.acoes ?? <BotaoPlaca onClick={aoFechar}>Fechar</BotaoPlaca>}>
        <div className="dv-janela-folha">
          <Moldura desenho={FOLHA} />
          <div className="dv-janela-conteudo dv-campos-rola">{mostra.children}</div>
        </div>
      </Quadro>
    </>}
  </dialog>
}
