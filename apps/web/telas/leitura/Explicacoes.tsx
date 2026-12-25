'use client'
import { useCallback, useContext, useState, type ReactNode } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { SobreOItem } from '../mochila/SobreOItem'
import { Explicacao } from '../personagem/Explicacao'
import type { PedidoDeRolagem } from '../rolagem'
import { ContextoDeRolagem } from '../rolagem/Rolagens'
import '../mochila/mochila.css'
import '../personagem/personagem.css'

/**
 * Na leitura, o toque que rolaria explica: a perícia mostra o que o livro diz dela, e a arma, os dados dela.
 * A rolagem livre não muda a ficha e segue para o painel, quando há um em volta.
 */
export function Explicacoes({ children }: { children: ReactNode }) {
  const ficha = useFichaAberta().estado.ficha!
  const rolar = useContext(ContextoDeRolagem)
  const [pericia, verPericia] = useState<string | null>(null)
  const [item, verItem] = useState<string | null>(null)
  const explicar = useCallback((pedido: PedidoDeRolagem) => {
    if (pedido.tipo === 'livre') rolar?.(pedido)
    else if (pedido.tipo === 'pericia' || pedido.tipo === 'reacao') verPericia(pedido.id)
    else if (pedido.tipo === 'ataque') { if (pedido.id === 'desarmado') verPericia('luta'); else verItem(pedido.id) }
  }, [rolar])
  return <ContextoDeRolagem value={explicar}>
    {children}
    <Explicacao ficha={ficha} assunto={pericia ? { tipo: 'pericia', id: pericia } : null} aoFechar={() => verPericia(null)} />
    <SobreOItem ficha={ficha} id={item} aoFechar={() => verItem(null)} aoEditar={() => {}} />
  </ContextoDeRolagem>
}
