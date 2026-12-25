'use client'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { aoPerderSessao, message, type User } from '../client'
import { quemSou, sair } from '../../rede/conta'
import { endereco } from './enderecos'
import { useIr } from './Ir'

const EU = ['me']

/** Em volta de todas as telas novas: consultas, sessão perdida e service worker. */
export function Casca({ children }: { children: ReactNode }) {
  const [consultas] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: false, networkMode: 'always', refetchOnWindowFocus: false } },
  }))
  // Um 401 em qualquer pedido, inclusive da fila da ficha: quem guarda a tela leva a pessoa a Entrar.
  useEffect(() => aoPerderSessao(() => consultas.setQueryData(EU, null)), [consultas])
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  return <QueryClientProvider client={consultas}>{children}</QueryClientProvider>
}

/** A conta aberta, ou nulo para visitante. Consultada uma vez por carga de página. */
export const useSessao = () => useQuery({ queryKey: EU, queryFn: quemSou, staleTime: Infinity, gcTime: Infinity })

const Conta = createContext<User | null>(null)
/** A conta de quem está na tela. Só existe dentro de uma tela que exige conta. */
export function useConta() {
  const conta = useContext(Conta)
  if (!conta) throw new Error('useConta fora de uma tela que exige conta.')
  return conta
}

/**
 * Só mostra o conteúdo a quem entrou. Os outros vão a Entrar e voltam para cá depois.
 * Ao perder a sessão, o conteúdo sai da tela e a fila da ficha continua guardada no aparelho.
 */
export function SoComConta({ children }: { children: ReactNode }) {
  const { data: conta, error, refetch } = useSessao()
  const ir = useIr()
  const visitante = conta === null
  useEffect(() => {
    // Sem o `#`: `volta` vai na parte do endereço que o servidor recebe.
    if (visitante) ir({ tela: 'entrar', volta: location.pathname + location.search }, { trocar: true })
  }, [visitante, ir])
  if (conta) return <Conta value={conta}>{children}</Conta>
  return error
    ? <main><p role="alert">{message(error)}</p><button onClick={() => refetch()}>Tentar novamente</button></main>
    : <main><p role="status">Abrindo…</p></main>
}

/** Encerra a sessão e recarrega em Entrar, para nada da conta ficar na memória. Rejeita se o servidor não respondeu. */
export async function encerrar() {
  await sair()
  location.assign(endereco({ tela: 'entrar' }))
}
