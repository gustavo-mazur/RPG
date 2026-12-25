'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, type ComponentProps } from 'react'
import { endereco, type Lugar } from './enderecos'

/** Link para uma tela do site. Nada é buscado antes do clique. */
export function Ir({ para, ...resto }: { para: Lugar } & Omit<ComponentProps<'a'>, 'href'>) {
  return <Link prefetch={false} href={endereco(para)} {...resto} />
}

/** O mesmo, para usar depois de uma ação. `trocar` não deixa a tela atual no histórico do navegador. */
export function useIr() {
  const router = useRouter()
  return useCallback((para: Lugar, { trocar = false } = {}) => router[trocar ? 'replace' : 'push'](endereco(para)), [router])
}
