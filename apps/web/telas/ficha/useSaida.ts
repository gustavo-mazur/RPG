'use client'
import { useCallback, useEffect, useRef } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { useIr } from '../../app/_rotas/Ir'
import type { Perguntar } from './usePergunta'

/** Quanto esperar pelo que falta enviar antes de perguntar. */
const ESPERA = 2000

/**
 * Volta a Personagens. Pergunta antes se há uma edição aberta, que se perderia, ou mudanças ainda sem
 * confirmação do servidor, que ficam guardadas no aparelho. Fechar a página é com o aviso do navegador, em `useFicha`.
 */
export function useSaida(perguntar: Perguntar) {
  const { sessao, estado } = useFichaAberta()
  const ir = useIr()
  const saindo = useRef(false)

  const sair = useCallback(async () => {
    if (saindo.current) return
    saindo.current = true
    try {
      if (sessao.estado().previa?.mudou) {
        if (!await perguntar({ titulo: 'Sair sem salvar?', texto: 'A edição aberta em Personagem será perdida.', sim: 'Sair sem salvar', nao: 'Continuar aqui', perde: true })) return
        sessao.previa.cancelar()
      }
      if (sessao.estado().pendentes) {
        await Promise.race([sessao.esvaziar(), new Promise(pronto => setTimeout(pronto, ESPERA))])
        if (sessao.estado().pendentes && !await perguntar({
          titulo: 'Sair agora?', texto: 'Há mudanças que o servidor ainda não recebeu. Elas ficam guardadas neste aparelho e voltam quando você abrir a ficha.',
          sim: 'Sair', nao: 'Continuar aqui',
        })) return
      }
      ir({ tela: 'personagens' })
    } finally { saindo.current = false }
  }, [sessao, perguntar, ir])

  // O botão Voltar do navegador não pode ser impedido. Com a edição aberta, a ficha ganha uma entrada a mais no
  // histórico dele: voltar cai na entrada de baixo, ainda na ficha, e aí dá para perguntar.
  const aberta = !!estado.previa?.mudou
  useEffect(() => {
    if (!aberta) return
    const armar = () => {
      history.replaceState({ ...history.state, beira: true }, '')
      history.pushState({ ...history.state, beira: false }, '')
    }
    armar()
    const voltou = (evento: PopStateEvent) => {
      if (!evento.state?.beira) return
      history.pushState({ ...history.state, beira: false }, '')
      void sair()
    }
    window.addEventListener('popstate', voltou)
    return () => window.removeEventListener('popstate', voltou)
  }, [aberta, sair])
  return sair
}
