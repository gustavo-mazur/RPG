'use client'
import { useCallback, useEffect, useRef } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { useIr } from '../../app/_rotas/Ir'
import { NA_BANCADA } from '../essencia/rascunho'
import { NA_MOCHILA } from '../mochila/edicao'
import { edicoesAbertas } from './edicoes'
import type { Perguntar } from './usePergunta'

/** Quanto esperar pelo que falta enviar antes de perguntar. */
const ESPERA = 2000

/**
 * Volta a Personagens. Pergunta antes se há uma edição aberta, que se perderia, ou mudanças ainda sem
 * confirmação do servidor, que ficam guardadas no aparelho. Fechar a página é com o aviso do navegador, aqui e em `useFicha`.
 */
export function useSaida(perguntar: Perguntar) {
  const { sessao, estado } = useFichaAberta()
  const ir = useIr()
  const saindo = useRef(false)

  const sair = useCallback(async () => {
    if (saindo.current) return
    saindo.current = true
    try {
      const abertas = edicoesAbertas(sessao.estado()).map(e => e.nome)
      if (abertas.length) {
        if (!await perguntar({ titulo: 'Sair sem salvar?', texto: abertas.length > 1 ? `As edições abertas em ${abertas.join(' e ')} serão perdidas.` : `A edição aberta em ${abertas[0]} será perdida.`, sim: 'Sair sem salvar', nao: 'Continuar aqui', perde: true })) return
        sessao.previa.cancelar()
        sessao.esperar(NA_BANCADA, () => undefined)
        sessao.esperar(NA_MOCHILA, () => undefined)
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
  const aberta = edicoesAbertas(estado).length > 0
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
    // A sessão só conhece a prévia de Personagem: a bancada se protege aqui.
    const proteger = (evento: BeforeUnloadEvent) => { evento.preventDefault(); evento.returnValue = true }
    window.addEventListener('popstate', voltou)
    window.addEventListener('beforeunload', proteger)
    return () => { window.removeEventListener('popstate', voltou); window.removeEventListener('beforeunload', proteger) }
  }, [aberta, sair])
  return sair
}
