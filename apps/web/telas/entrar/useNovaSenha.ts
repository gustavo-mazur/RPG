'use client'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import { useIr } from '../../app/_rotas/Ir'
import { useSegredo } from '../../app/_rotas/Tela'
import { definirNovaSenha } from '../../rede/conta'
import { RECADO } from './useEntrar'
import { useFormulario, type Recusa } from './useFormulario'

/** O formato que a API aceita. Fora dele o link chegou cortado. */
const INTEIRO = /^[\w-]{43}$/

/** O segredo do e-mail fica no `#` até ser usado ou recusado, e só sai no corpo do pedido. */
export function useNovaSenha() {
  const consultas = useQueryClient()
  const ir = useIr()
  const segredo = useSegredo()
  const [fim, terminar] = useState<'pronta' | 'recusada'>()

  const formulario = useFormulario(['senha'], async ({ senha = '' }): Promise<Recusa | void> => {
    try { await definirNovaSenha(segredo!, senha) } catch (erro) {
      // Limite de tentativas, servidor com problema ou sem conexão: o link ainda pode valer.
      if (!(erro instanceof ApiError) || erro.status !== 400) return { falha: message(erro) }
      terminar('recusada')
      history.replaceState(null, '', location.pathname)
      return
    }
    terminar('pronta')
    consultas.setQueryData(RECADO, 'Senha atualizada. Entre com a nova senha.')
    // A troca encerra as sessões da conta.
    consultas.removeQueries({ queryKey: ['me'] })
    ir({ tela: 'entrar' }, { trocar: true })
  })
  const situacao = segredo === null || fim === 'pronta' ? 'abrindo' as const
    : fim === 'recusada' || !INTEIRO.test(segredo) ? 'invalido' as const : 'nova' as const
  return { situacao, formulario }
}
