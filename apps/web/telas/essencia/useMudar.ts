'use client'
import { useCallback } from 'react'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { useTelaDaFicha } from '../ficha/contexto'

/** Recebe a ficha de agora e devolve o que muda. Responde se a mudança foi aceita. */
export type Mudar = (mudanca: (ficha: Sheet) => Partial<Sheet>) => boolean

/** Edição comum: aparece na hora e é gravada após uma pausa. A Essência não é um painel com prévia, como a aba Personagem. */
export function useMudar(): Mudar {
  const { sessao } = useFichaAberta()
  const { avisar } = useTelaDaFicha()
  return useCallback(mudanca => {
    const { ficha } = sessao.estado()
    if (!ficha) return false
    const pedido = sessao.editar({ ...ficha, ...mudanca(ficha) })
    avisar(pedido.aceito ? '' : pedido.mensagem ?? 'Não foi possível salvar.')
    return pedido.aceito
  }, [sessao, avisar])
}
