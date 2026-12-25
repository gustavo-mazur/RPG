'use client'
import { useRef, useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import type { Cast } from '../../app/client'
import { useFichaAberta } from '../../app/_rotas/ficha'

type Conta = { ficha: Sheet; acao: string; conjuracao?: Cast }

/** Cobra uma vez só, pela sessão da ficha. Se ela recusar, nada muda e os dados continuam na mesa. */
export function usePagar(aoPagar: () => void) {
  const { sessao, estado } = useFichaAberta()
  const [recusa, dizer] = useState('')
  const pago = useRef(false)
  return {
    recusa,
    ocupada: estado.ocupada ? 'Aguarde a ação anterior ser salva.' : '',
    /** `limpar` tira a rolagem da espera, para ela não ser cobrada de novo. Com `fica`, o painel segue aberto, para o dano. */
    pagar({ ficha, acao, conjuracao }: Conta, limpar?: () => void, fica = false) {
      if (pago.current) return
      const pedido = sessao.agir(ficha, acao, { conjuracao })
      if (!pedido.aceito) { dizer(pedido.mensagem ?? 'Não foi possível salvar.'); return }
      pago.current = true
      limpar?.()
      if (!fica) aoPagar()
    },
  }
}
