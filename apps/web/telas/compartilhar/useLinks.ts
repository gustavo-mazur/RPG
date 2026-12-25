'use client'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import { endereco } from '../../app/_rotas/enderecos'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { criarLink, listarLinks, revogarLink, type LinkDeLeitura } from '../../rede/personagens'
import type { Perfil } from '../../rede/perfil'
import { chaves } from '../../traducao/personagens'
import { useTelaDaFicha } from '../ficha/contexto'
import { chaveDoPerfil } from '../perfil/usePerfil'

/** Os links de leitura da ficha. O endereço só existe para o que foi criado agora: o servidor não o devolve depois. */
export function useLinks() {
  const { id } = useFichaAberta()
  const { link, guardarLink } = useTelaDaFicha()
  const consultas = useQueryClient()
  const chave = ['links', id]
  const consulta = useQuery({ queryKey: chave, queryFn: () => listarLinks(id) })
  const [criando, marcar] = useState(false)
  const [revogando, revogar] = useState<readonly string[]>([])
  const [erro, falhar] = useState('')

  const mudar = (como: (links: LinkDeLeitura[]) => LinkDeLeitura[]) => {
    const agora = consultas.setQueryData<LinkDeLeitura[]>(chave, antes => antes && como(antes))
    // O Perfil avisa enquanto houver link ativo.
    consultas.setQueryData<Perfil>(chaveDoPerfil(id), antes => antes && { ...antes, shared: !!agora?.length })
  }
  return {
    consulta, criando, revogando, erro: erro || undefined, endereco: link,
    links: chaves(consulta.data ?? []),
    criar: async () => {
      if (criando) return
      falhar(''); marcar(true)
      try {
        const { id: novo, token } = await criarLink(id)
        guardarLink({ id: novo, url: location.origin + endereco({ tela: 'ler', segredo: token }) })
        mudar(links => [{ id: novo, createdAt: new Date().toISOString() }, ...links.filter(l => l.id !== novo)])
      } catch (e) { falhar('O link não foi criado. ' + message(e)) } finally { marcar(false) }
    },
    revogar: async (qual: string) => {
      falhar(''); revogar(todos => [...todos, qual])
      try {
        // Já revogado em outro aparelho dá no mesmo.
        await revogarLink(id, qual).catch(e => { if (!(e instanceof ApiError && e.status === 404)) throw e })
        mudar(links => links.filter(l => l.id !== qual))
      } catch (e) { falhar('O link continua ativo. ' + message(e)) } finally { revogar(todos => todos.filter(x => x !== qual)) }
    },
  }
}
