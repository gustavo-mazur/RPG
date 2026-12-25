import { request, requestImage, type ProfileView } from '../app/client'
import type { Crop } from '../app/image'
import { caminho, type Ok } from './caminho'

/** `shared`: há link de leitura ativo, e quem o tem lê este Perfil. */
export type Perfil = ProfileView & { shared: boolean }

const de = (id: string, ...resto: string[]) => caminho('characters', id, ...resto)

export const abrirPerfil = (id: string) => request<Perfil>(de(id, 'profile'))
export const salvarPerfil = (id: string, dados: { revision: number; description: string; history: string }) =>
  request<Perfil>(de(id, 'profile'), 'PATCH', dados)
/** `image` e `thumb` em base64. Sem `image`, muda só o enquadramento. Reduza antes com `app/image.ts`. */
export const enviarImagem = (id: string, dados: { image?: string; thumb: string; crop: Crop }) =>
  request<{ version: string; crop: Crop }>(de(id, 'portrait'), 'POST', dados)
export const removerImagem = (id: string) => request<Ok>(de(id, 'portrait'), 'DELETE')

/** Endereços para `<img src>`. A versão muda a cada envio, e o navegador guarda a imagem por um dia. */
export const miniatura = (id: string, versao: string) => '/api' + de(id, 'portrait', 'thumb') + '?v=' + encodeURIComponent(versao)
export const imagemInteira = (id: string, versao: string) => '/api' + de(id, 'portrait', 'full') + '?v=' + encodeURIComponent(versao)
export const baixarImagem = (id: string, versao: string) => requestImage(de(id, 'portrait', 'full') + '?v=' + encodeURIComponent(versao))
