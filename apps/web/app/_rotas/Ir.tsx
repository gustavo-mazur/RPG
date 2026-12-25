'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, type ComponentProps } from 'react'
import { enderecoAntigo, enderecoNovo, type Lugar } from './enderecos'
import { mostraNova } from './telas'

/**
 * Link para uma tela do site. Se ela ainda não foi trocada, leva ao site antigo recarregando a página, para o
 * CSS de um não ficar no outro. Nada é buscado antes do clique.
 */
export function Ir({ para, ...resto }: { para: Lugar } & Omit<ComponentProps<'a'>, 'href'>) {
  return mostraNova(para.tela)
    ? <Link prefetch={false} href={enderecoNovo(para)} {...resto} />
    : <a href={enderecoAntigo(para)} {...resto} />
}

/** O mesmo, para usar depois de uma ação. `trocar` não deixa a tela atual no histórico do navegador. */
export function useIr() {
  const router = useRouter()
  return useCallback((para: Lugar, { trocar = false } = {}) => {
    if (mostraNova(para.tela)) router[trocar ? 'replace' : 'push'](enderecoNovo(para))
    else location[trocar ? 'replace' : 'assign'](enderecoAntigo(para))
  }, [router])
}
