'use client'
import { useQuery } from '@tanstack/react-query'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil } from '../../rede/perfil'
import { fotoInteira } from '../../traducao/identidade'
import { chaveDoPerfil } from './usePerfil'

/** A imagem do Perfil. Na leitura ela já veio com a ficha, e nada mais é pedido. */
export function useFoto(s: Sheet) {
  const { id, lida } = useFichaAberta()
  const { data } = useQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id), enabled: !lida })
  const retrato = lida ? lida.personagem.profile?.portrait : data?.portrait
  return !retrato || lida?.foto === null ? null : fotoInteira(id, retrato, s.name, lida?.foto)
}
