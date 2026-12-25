'use client'
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { navegador } from './navegador'
import { criarSessao, type Sessao } from './sessao'

// Uma sessão por ficha: sair e voltar com um envio em andamento não cria uma segunda fila.
const abertas = new Map<string, Sessao>()
function obter(conta: string, id: string) {
  const nova = criarSessao({ conta, id }, navegador)
  const sessao = abertas.get(nova.chave) ?? nova
  abertas.set(sessao.chave, sessao)
  return sessao
}

/**
 * Abre a ficha enquanto o componente existir e avisa antes de fechar a página com algo pendente.
 * Use no componente que envolve todas as telas da ficha: ao sair dele, a prévia e as rolagens em
 * espera são descartadas.
 */
export function useFicha(conta: string, id: string) {
  const sessao = useMemo(() => obter(conta, id), [conta, id])
  const estado = useSyncExternalStore(sessao.assinar, sessao.estado, sessao.estado)
  useEffect(() => {
    abertas.set(sessao.chave, sessao)
    const largar = sessao.abrir()
    const proteger = (evento: BeforeUnloadEvent) => {
      if (sessao.estado().temPendencias) { evento.preventDefault(); evento.returnValue = true }
    }
    window.addEventListener('beforeunload', proteger)
    return () => {
      window.removeEventListener('beforeunload', proteger)
      void largar().then(livre => { if (livre && abertas.get(sessao.chave) === sessao) abertas.delete(sessao.chave) })
    }
  }, [sessao])
  return { sessao, estado }
}
