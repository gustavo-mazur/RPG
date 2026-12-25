'use client'
import { useCallback } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { foraDoLimite } from '../../traducao/criacao'
import { comVagas } from '../../traducao/personagem'
import type { Mudar } from '../essencia/useMudar'

/** No rascunho não há prévia: cada mudança entra na ficha e é salva sozinha. */
export function useMudar(avisar: (texto: string) => void): Mudar {
  const { sessao } = useFichaAberta()
  return useCallback<Mudar>(mudanca => {
    const { ficha } = sessao.estado()
    if (!ficha) return false
    const parte = mudanca(ficha), nova = { ...ficha, ...parte }
    // Atributos e aspectos mexem nas vagas de perícia.
    const pronta = parte.attributes || parte.chosenAspects ? comVagas(ficha, nova) : nova
    const limite = foraDoLimite(pronta)
    if (limite) { avisar(limite); return false }
    const pedido = sessao.editar(pronta)
    avisar(pedido.aceito ? '' : pedido.mensagem ?? '')
    return pedido.aceito
  }, [sessao, avisar])
}
