'use client'
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { useTelaDaFicha } from '../ficha/contexto'
import { useAbrirRolagem, type PedidoDeRolagem } from '../rolagem'
import { criarAcoes, type Acoes } from './acoes'

type Jogo = {
  /** A ficha com o que ainda espera a vez de ser gravado. */
  s: Sheet
  somar: Acoes['somar']
  fazer: Acoes['fazer']
  /** Abre o painel de rolagem, depois de gravar os recursos recém-mudados. */
  rolar: (pedido: PedidoDeRolagem) => void
}
export const ContextoDoJogo = createContext<Jogo | null>(null)
export function useJogo() {
  const jogo = useContext(ContextoDoJogo)
  if (!jogo) throw new Error('useJogo fora da aba Jogar.')
  return jogo
}

export function useMontarJogo(): Jogo {
  const { sessao, estado } = useFichaAberta()
  const { avisar } = useTelaDaFicha()
  const abrir = useAbrirRolagem()
  const acoes = useMemo(() => criarAcoes(sessao, avisar), [sessao, avisar])
  const vez = useSyncExternalStore(acoes.assinar, acoes.vez, acoes.vez)
  // Trocar de aba ou fechar a página não espera a pausa.
  useEffect(() => {
    window.addEventListener('pagehide', acoes.enviar)
    return () => { window.removeEventListener('pagehide', acoes.enviar); acoes.enviar() }
  }, [acoes])
  const ficha = estado.ficha!
  // `vez` diz que `ver` mudou.
  return useMemo(() => ({ s: acoes.ver(ficha), somar: acoes.somar, fazer: acoes.fazer, rolar: pedido => { acoes.enviar(); abrir(pedido) } }), [acoes, ficha, abrir, vez])
}
