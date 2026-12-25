'use client'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import { useSessao } from '../../app/_rotas/conta'
import { destinoInterno, endereco } from '../../app/_rotas/enderecos'
import { criarConta, entrar, pedirNovaSenha } from '../../rede/conta'
import { useFormulario, type Recusa } from './useFormulario'
import { CAMPOS, type Modo } from './validar'

/** Recado que outra tela deixa para Entrar, na memória da página. */
export const RECADO = ['recado-de-entrar']
/** A mesma frase exista a conta ou não, e com o envio de e-mail ligado ou não: a API não diz. */
const ENVIADO = 'Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação.'

/** Situações de Entrar, Criar conta e Recuperar senha, sem nada de visual. */
export function useEntrar() {
  const consultas = useQueryClient()
  const sessao = useSessao()
  const conta = sessao.data
  const [modo, mudar] = useState<Modo>('entrar')
  const [recado, avisar] = useState(() => consultas.getQueryData<string>(RECADO) ?? '')

  // Quem acabou de entrar, ou já tinha entrado, segue. Recarregar descarta o que era de outra conta na memória
  // e faz os textos guardados no aparelho serem enviados de novo.
  useEffect(() => {
    if (conta) location.replace(destinoInterno(new URLSearchParams(location.search).get('volta')) ?? endereco({ tela: 'personagens' }))
  }, [conta])

  function esquecer() { avisar(''); consultas.removeQueries({ queryKey: RECADO }) }

  const { limpar, ...formulario } = useFormulario(CAMPOS[modo], async ({ nome = '', email = '', senha = '' }): Promise<Recusa | void> => {
    esquecer()
    try {
      if (modo === 'recuperar') {
        await pedirNovaSenha(email)
        avisar(ENVIADO)
        return { foco: 'email' }
      }
      const dados = { email, password: senha }
      consultas.setQueryData(['me'], modo === 'entrar' ? await entrar(dados) : await criarConta({ ...dados, name: nome }))
    } catch (erro) {
      const status = erro instanceof ApiError ? erro.status : 0
      if (status === 409) return { erros: { email: message(erro) } }
      return { falha: message(erro), foco: status === 401 ? 'senha' : undefined }
    }
  })
  function trocar(novo: Modo) { mudar(novo); esquecer(); limpar(CAMPOS[novo][0]) }

  return { sessao, modo, trocar, recado, formulario }
}
