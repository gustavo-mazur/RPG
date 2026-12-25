'use client'
import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { SoComConta } from './conta'
import { enderecoAntigo, type Lugar } from './enderecos'
import { mostraNova, PUBLICAS } from './telas'

function ouvirFragmento(avisar: () => void) {
  window.addEventListener('hashchange', avisar)
  return () => window.removeEventListener('hashchange', avisar)
}
/** O segredo depois do `#`. Nulo até a página abrir no navegador: o servidor nunca o recebe. */
export function useSegredo() {
  const bruto = useSyncExternalStore(ouvirFragmento, () => location.hash.slice(1), () => null)
  if (bruto === null) return null
  try { return decodeURIComponent(bruto) } catch { return bruto }
}

/**
 * Envolve cada página nova. Se a tela ainda não foi trocada, em produção leva ao lugar equivalente do site
 * antigo; se ela exige conta, só a mostra a quem entrou.
 */
export function Tela({ lugar, children }: { lugar: Lugar; children: ReactNode }) {
  const nova = mostraNova(lugar.tela)
  const segredo = useSegredo()
  const antigo = enderecoAntigo(lugar.tela === 'ler' || lugar.tela === 'nova-senha' ? { ...lugar, segredo: segredo ?? '' } : lugar)
  useEffect(() => { if (!nova && segredo !== null) location.replace(antigo) }, [nova, segredo, antigo])
  if (!nova) return null
  const conteudo = <div className="tela" data-tela={lugar.tela}>{children}</div>
  return PUBLICAS.includes(lugar.tela) ? conteudo : <SoComConta>{conteudo}</SoComConta>
}
