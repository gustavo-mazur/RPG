import type { ComponentProps, ReactNode, Ref } from 'react'
import { Botao, CampoDeTexto, Painel } from '@rpg/ui/src/dossie'
import { MolduraDeLeitura } from '../moldura'
import { Aviso } from '../moldura/Aviso'
import { Instalar } from '../moldura/Instalar'
import type { Campo, Valores } from './validar'
import './entrar.css'

/*
 * Todo o visual de Entrar e Nova senha. Para trocar o desenho, mude só este arquivo e `entrar.css`:
 * nenhuma parte daqui conhece a API, a sessão ou os endereços.
 */

export function MolduraDaEntrada({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <MolduraDeLeitura titulo={titulo} direita={<Instalar />}>{children}</MolduraDeLeitura>
}

/** O painel no meio da mesa. */
export const Cartao = ({ children }: { children: ReactNode }) =>
  <div className="entrar"><Painel titulo="Ficha de personagem">{children}</Painel></div>

export const Abrindo = ({ children }: { children: ReactNode }) =>
  <div className="conta-estado"><p role="status" className="conta-procurando">{children}</p></div>

export const Falha = ({ children }: { children: string }) => <div className="entrar-falha"><Aviso texto={children} /></div>
export const Recado = ({ children }: { children: ReactNode }) => <p role="status" className="entrar-recado">{children}</p>

const NATIVOS: Record<Campo, ComponentProps<'input'>> = {
  nome: { type: 'text', autoComplete: 'name' },
  email: { type: 'email', autoComplete: 'username', autoCapitalize: 'none', spellCheck: false },
  senha: { type: 'password' },
}

type PropsFormulario = {
  ref: Ref<HTMLFormElement>
  campos: readonly Campo[]
  /** Nome na tela e o que o gerenciador de senhas precisa saber, quando muda do comum. */
  ajustes: Partial<Record<Campo, { rotulo?: string } & Pick<ComponentProps<'input'>, 'autoComplete'>>>
  erros: Valores
  falha?: string
  recado?: string
  enviando: boolean
  acao: string
  aoEnviar: ComponentProps<'form'>['onSubmit']
  /** Outras saídas, embaixo do botão principal. */
  children?: ReactNode
}
const ROTULOS: Record<Campo, string> = { nome: 'Nome do jogador', email: 'E-mail', senha: 'Senha' }

export function Formulario({ ref, campos, ajustes, erros, falha, recado, enviando, acao, aoEnviar, children }: PropsFormulario) {
  return <form ref={ref} method="post" noValidate onSubmit={aoEnviar} className="entrar-form" aria-busy={enviando}>
    {recado && <Recado>{recado}</Recado>}
    {campos.map(campo => {
      const { rotulo = ROTULOS[campo], ...nativo } = ajustes[campo] ?? {}
      return <CampoDeTexto key={campo} name={campo} rotulo={rotulo} erro={erros[campo]} required {...NATIVOS[campo]} {...nativo} />
    })}
    {falha && <Falha>{falha}</Falha>}
    <Botao type="submit" tipo="principal" disabled={enviando}>{enviando ? 'Aguarde…' : acao}</Botao>
    {children && <div className="entrar-saidas">{children}</div>}
  </form>
}
