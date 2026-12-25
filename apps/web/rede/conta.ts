import { ApiError, request, type User } from '../app/client'
import type { Ok } from './caminho'

/** A conta aberta, ou nulo para visitante. */
export async function quemSou(): Promise<User | null> {
  try { return await request<User | null>('/auth/me') } catch (erro) {
    // O proxy já troca este 401 por nulo; sem ele, a resposta é a da API.
    if (erro instanceof ApiError && erro.status === 401) return null
    throw erro
  }
}
export const entrar = (dados: { email: string; password: string }) => request<User>('/auth/login', 'POST', dados)
export const criarConta = (dados: { name: string; email: string; password: string }) => request<User>('/auth/register', 'POST', dados)
export const sair = () => request<Ok>('/auth/logout', 'POST')
/** A resposta é a mesma, exista a conta ou não. */
export const pedirNovaSenha = (email: string) => request<Ok>('/auth/forgot', 'POST', { email })
export const definirNovaSenha = (token: string, password: string) => request<Ok>('/auth/reset', 'POST', { token, password })
