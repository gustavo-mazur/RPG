'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { message } from '../../client'
import { useSessao } from '../../_rotas/conta'
import { destinoInterno, endereco } from '../../_rotas/enderecos'
import { criarConta, entrar, pedirNovaSenha } from '../../../rede/conta'

const TITULOS = { entrar: 'Entrar', criar: 'Criar conta', recuperar: 'Recuperar senha' }

/** Formulário simples, só para a entrada funcionar. O desenho desta tela é a última etapa da montagem. */
export function Entrar() {
  const consultas = useQueryClient()
  const { data: conta } = useSessao()
  const [modo, mudar] = useState<keyof typeof TITULOS>('entrar')
  const [aviso, avisar] = useState('')
  const [erro, falhar] = useState('')
  const [enviando, esperar] = useState(false)

  // Quem acabou de entrar, ou já tinha entrado, segue. Recarregar descarta o que era de outra conta na memória
  // e faz os textos guardados no aparelho serem enviados de novo.
  useEffect(() => {
    if (conta) location.replace(destinoInterno(new URLSearchParams(location.search).get('volta')) ?? endereco({ tela: 'personagens' }))
  }, [conta])

  function trocar(novo: typeof modo) { mudar(novo); avisar(''); falhar('') }
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const valor = (nome: string) => String(campos.get(nome) ?? '')
    const dados = { email: valor('email').trim(), password: valor('senha') }
    avisar(''); falhar(''); esperar(true)
    try {
      if (modo === 'recuperar') {
        await pedirNovaSenha(dados.email)
        avisar('Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação.')
      } else consultas.setQueryData(['me'], modo === 'entrar' ? await entrar(dados) : await criarConta({ ...dados, name: valor('nome').trim() }))
    } catch (falha) { falhar(message(falha)) } finally { esperar(false) }
  }

  if (conta) return <main><p role="status">Abrindo…</p></main>
  return <main>
    <h1>{TITULOS[modo]}</h1>
    <form method="post" onSubmit={enviar}>
      {modo === 'criar' && <p><label>Nome do jogador <input name="nome" autoComplete="name" required maxLength={100} /></label></p>}
      <p><label>E-mail <input name="email" type="email" autoComplete="email" required maxLength={254} /></label></p>
      {modo !== 'recuperar' && <p><label>Senha <input name="senha" type="password" required minLength={8} maxLength={128}
        autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} /></label></p>}
      {erro && <p role="alert">{erro}</p>}
      {aviso && <p role="status">{aviso}</p>}
      <button disabled={enviando}>{enviando ? 'Aguarde…' : modo === 'recuperar' ? 'Enviar link' : TITULOS[modo]}</button>
    </form>
    <p>
      {modo !== 'entrar' && <button type="button" onClick={() => trocar('entrar')}>Voltar para entrar</button>}
      {modo === 'entrar' && <><button type="button" onClick={() => trocar('criar')}>Quero criar uma conta</button>{' '}
        <button type="button" onClick={() => trocar('recuperar')}>Esqueci a senha</button></>}
    </p>
  </main>
}
