'use client'
import { Botao } from '@rpg/ui/src/dossie'
import { Consulta } from '../moldura'
import { Abrindo, Cartao, Formulario, MolduraDaEntrada } from './Partes'
import { useEntrar } from './useEntrar'
import { CAMPOS } from './validar'

const TEXTOS = {
  entrar: { titulo: 'Entrar', acao: 'Entrar' },
  criar: { titulo: 'Criar conta', acao: 'Criar conta' },
  recuperar: { titulo: 'Recuperar senha', acao: 'Enviar link' },
}

/** Entrar, criar conta e pedir a recuperação da senha, no mesmo endereço. */
export function Entrar() {
  const { sessao, modo, trocar, recado, formulario } = useEntrar()
  const { form, enviar, ...estado } = formulario
  const { titulo, acao } = TEXTOS[modo]
  const visitante = sessao.data === null

  return <MolduraDaEntrada titulo={visitante ? titulo : 'A Convergência'}>
    <Consulta consulta={sessao} procurando="Abrindo fichas…" falha="As fichas não abriram" semConexao="Reconecte o aparelho para entrar.">
      {conta => conta ? <Abrindo>Abrindo fichas…</Abrindo> : <Cartao>
        {/* A chave limpa o formulário ao trocar de modo. */}
        <Formulario key={modo} ref={form} campos={CAMPOS[modo]} acao={acao} recado={recado} aoEnviar={enviar} {...estado}
          ajustes={{
            email: { autoComplete: modo === 'recuperar' ? 'email' : 'username' },
            senha: { autoComplete: modo === 'entrar' ? 'current-password' : 'new-password' },
          }}>
          {modo === 'entrar' ? <>
            <Botao onClick={() => trocar('criar')}>Criar conta</Botao>
            <Botao onClick={() => trocar('recuperar')}>Esqueci a senha</Botao>
          </> : <Botao onClick={() => trocar('entrar')}>Voltar para entrar</Botao>}
        </Formulario>
      </Cartao>}
    </Consulta>
  </MolduraDaEntrada>
}
