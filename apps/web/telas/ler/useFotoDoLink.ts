'use client'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { lerImagemPeloLink } from '../../rede/leitura'

/** A imagem do Perfil. O segredo vai no cabeçalho, que `<img>` não envia: ela é baixada à parte. Nula até chegar, ou se falhar. */
export function useFotoDoLink(segredo: string | null, versao: string | undefined) {
  const { data } = useQuery({ queryKey: ['leitura-foto', segredo, versao], queryFn: () => lerImagemPeloLink(segredo!, versao!), enabled: !!segredo && !!versao, staleTime: Infinity, gcTime: 0 })
  const [endereco, guardar] = useState<string | null>(null)
  useEffect(() => {
    if (!data) return guardar(null)
    const url = URL.createObjectURL(data)
    guardar(url)
    return () => URL.revokeObjectURL(url)
  }, [data])
  return endereco
}
