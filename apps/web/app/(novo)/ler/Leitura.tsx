'use client'
import { useQuery } from '@tanstack/react-query'
import { message } from '../../client'
import { useSegredo } from '../../_rotas/Tela'
import { lerPeloLink } from '../../../rede/leitura'

/** O segredo fica no `#`, para recarregar a página funcionar. Ele sai do aparelho só no cabeçalho do pedido. */
export function Leitura() {
  const segredo = useSegredo()
  const { data, error } = useQuery({ queryKey: ['leitura', segredo], queryFn: () => lerPeloLink(segredo!), enabled: !!segredo })
  if (segredo === '') return <main><p role="alert">Link incompleto. Peça outro a quem o enviou.</p></main>
  if (error) return <main><p role="alert">{message(error)}</p></main>
  return <main>{data ? <h1>{data.name}</h1> : <p role="status">Abrindo ficha…</p>}</main>
}
