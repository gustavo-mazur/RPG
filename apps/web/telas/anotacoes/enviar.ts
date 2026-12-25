import { ApiError } from '../../app/client'
import { criarNota, salvarNota, type Nota } from '../../rede/anotacoes'

/** O que se salva sozinho em cada nota. Um rascunho do site antigo não traz a área nem a marca de fixada. */
export type TextoDaNota = { title: string; body: string; areaId?: string | null; pinned?: boolean }
const com = (erro: unknown, status: number) => erro instanceof ApiError && erro.status === status

/** Repete sem a área quando ela já não existe: o texto é salvo, e a nota fica em "Todas" ou na área que o servidor tem. */
async function semAreaPerdida<T>(texto: TextoDaNota, enviar: (texto: TextoDaNota) => Promise<T>, aoPerderArea: () => void) {
  try { return await enviar(texto) } catch (erro) {
    if (!com(erro, 400) || !texto.areaId) throw erro
    const { areaId: _, ...resto } = texto
    const salva = await enviar(resto)
    aoPerderArea()
    return salva
  }
}

/** Salva a nota. Excluída em outro aparelho com texto novo aqui, ela volta com o mesmo identificador. */
export async function enviarNota(ficha: string, id: string, texto: TextoDaNota, revision: number, aoPerderArea: () => void): Promise<Nota> {
  try { return await semAreaPerdida(texto, t => salvarNota({ ficha }, id, { ...t, revision }), aoPerderArea) } catch (erro) {
    if (!com(erro, 404)) throw erro
    return semAreaPerdida(texto, t => criarNota({ ficha }, { ...t, id }), aoPerderArea)
  }
}

export const novaNota = (ficha: string, id: string, areaId: string | null, aoPerderArea: () => void) =>
  semAreaPerdida({ title: '', body: '', areaId }, t => criarNota({ ficha }, { ...t, id }), aoPerderArea)
