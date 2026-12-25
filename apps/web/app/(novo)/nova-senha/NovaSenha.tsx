'use client'
import { useState, type FormEvent } from 'react'
import { ApiError, message } from '../../client'
import { Ir } from '../../_rotas/Ir'
import { useSegredo } from '../../_rotas/Tela'
import { definirNovaSenha } from '../../../rede/conta'

const INVALIDO = 'Este link de recuperação é inválido ou expirou. Peça um novo em Esqueci a senha.'

/** Formulário simples, como o de Entrar. O segredo do e-mail fica no `#` até a troca e sai só no corpo do pedido. */
export function NovaSenha() {
  const segredo = useSegredo()
  const [pronta, terminar] = useState(false)
  const [erro, falhar] = useState('')
  const [enviando, esperar] = useState(false)
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const senha = String(new FormData(evento.currentTarget).get('senha') ?? '')
    falhar(''); esperar(true)
    try {
      await definirNovaSenha(segredo!, senha)
      terminar(true)
      // O link já não vale: tira-o do endereço e do histórico.
      history.replaceState(null, '', location.pathname)
    } catch (falha) {
      falhar(falha instanceof ApiError && falha.status >= 400 && falha.status < 500 && falha.status !== 429 ? INVALIDO : message(falha))
    } finally { esperar(false) }
  }
  if (segredo === null) return null
  return <main>
    <h1>Definir nova senha</h1>
    {pronta ? <p role="status">Senha atualizada. Entre com a nova senha.</p>
      : !segredo ? <p role="alert">{INVALIDO}</p>
      : <form method="post" onSubmit={enviar}>
        <p><label>Nova senha <input name="senha" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></label></p>
        {erro && <p role="alert">{erro}</p>}
        <button disabled={enviando}>{enviando ? 'Aguarde…' : 'Definir nova senha'}</button>
      </form>}
    <p><Ir para={{ tela: 'entrar' }}>Ir para Entrar</Ir></p>
  </main>
}
