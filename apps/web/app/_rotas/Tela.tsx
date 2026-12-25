'use client'
import { useSyncExternalStore, type ReactNode } from 'react'
import { SoComConta } from './conta'
import type { Lugar } from './enderecos'
import { PUBLICAS } from './telas'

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

/** Envolve cada página. Se a tela exige conta, só a mostra a quem entrou. */
export function Tela({ lugar, children }: { lugar: Lugar; children: ReactNode }) {
  const conteudo = <div className="tela" data-tela={lugar.tela}>{children}</div>
  return PUBLICAS.includes(lugar.tela) ? conteudo : <SoComConta>{conteudo}</SoComConta>
}
