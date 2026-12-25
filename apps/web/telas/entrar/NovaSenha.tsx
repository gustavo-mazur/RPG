'use client'
import { Ir } from '../../app/_rotas/Ir'
import { Abrindo, Cartao, Falha, Formulario, MolduraDaEntrada } from './Partes'
import { useNovaSenha } from './useNovaSenha'

/** A troca da senha pelo link do e-mail. Terminada, Entrar abre com o recado. */
export function NovaSenha() {
  const { situacao, formulario } = useNovaSenha()
  const { form, enviar, ...estado } = formulario
  const saida = <Ir para={{ tela: 'entrar' }} className="entrar-link">Ir para Entrar</Ir>

  return <MolduraDaEntrada titulo="Definir nova senha">
    {situacao === 'abrindo' ? <Abrindo>Abrindo…</Abrindo> : <Cartao>
      {situacao === 'invalido' ? <div className="entrar-form">
        <Falha>Este link de recuperação é inválido ou expirou. Peça um novo em Esqueci a senha.</Falha>
        <div className="entrar-saidas">{saida}</div>
      </div>
        : <Formulario ref={form} campos={['senha']} acao="Definir nova senha" aoEnviar={enviar} {...estado}
          ajustes={{ senha: { rotulo: 'Nova senha', autoComplete: 'new-password' } }}>{saida}</Formulario>}
    </Cartao>}
  </MolduraDaEntrada>
}
