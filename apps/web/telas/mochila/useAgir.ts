'use client'
import { useCallback } from 'react'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import type { Resultado } from '../../ficha/sessao'
import { useTelaDaFicha } from '../ficha/contexto'

type Agido = { aceito: true; fim: Promise<Resultado> } | { aceito: false; mensagem: string }
/** Recebe a ficha de agora e devolve o que muda. O nome aparece no histórico. */
export type Agir = (nome: string, mudanca: (ficha: Sheet) => Partial<Sheet>) => Promise<Agido>

/** Ação da Mochila: entra no histórico e dá para desfazer. Com outra ainda sendo gravada, espera por ela. */
export function useAgir(): Agir {
  const { sessao } = useFichaAberta()
  const { avisar } = useTelaDaFicha()
  return useCallback(async (nome, mudanca) => {
    const negar = (mensagem = 'Não foi possível salvar.'): Agido => { avisar(mensagem); return { aceito: false, mensagem } }
    if (sessao.estado().ocupada) await sessao.esvaziar()
    const { ficha } = sessao.estado()
    if (!ficha) return negar()
    try {
      const pedido = sessao.agir({ ...ficha, ...mudanca(ficha) }, nome)
      if (!pedido.aceito) return negar(pedido.mensagem)
      avisar('')
      return { aceito: true, fim: pedido.fim }
    } catch (erro) { return negar(erro instanceof Error ? erro.message : undefined) }
  }, [sessao, avisar])
}
