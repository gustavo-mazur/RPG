import { ApiError } from '../../app/client'
import { criarNota, listarNotas, salvarNota, type Caderno, type Nota } from '../../rede/anotacoes'

/** O que se salva sozinho em cada nota. Um rascunho do site antigo não traz a área nem a marca de fixada. */
export type TextoDaNota = { title: string; body: string; areaId?: string | null; pinned?: boolean }

/** No caderno do mestre, o personagem de que a nota fala faz o papel da área. */
const comoArea = (n: Nota): Nota => ({ ...n, areaId: n.aboutId })
const comoPersonagem = <T extends { areaId?: string | null }>({ areaId, ...resto }: T) => ({ ...resto, ...(areaId !== undefined && { aboutId: areaId }) })
export const lerNotas = async (onde: Caderno) => 'ficha' in onde ? listarNotas(onde) : (await listarNotas(onde)).map(comoArea)
const criar = async (onde: Caderno, dados: TextoDaNota & { id: string }) =>
  'ficha' in onde ? criarNota(onde, dados) : comoArea(await criarNota(onde, comoPersonagem(dados)))
const salvar = async (onde: Caderno, id: string, dados: TextoDaNota & { revision: number }) =>
  'ficha' in onde ? salvarNota(onde, id, dados) : comoArea(await salvarNota(onde, id, comoPersonagem(dados)))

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
export async function enviarNota(onde: Caderno, id: string, texto: TextoDaNota, revision: number, aoPerderArea: () => void): Promise<Nota> {
  try { return await semAreaPerdida(texto, t => salvar(onde, id, { ...t, revision }), aoPerderArea) } catch (erro) {
    if (!com(erro, 404)) throw erro
    return semAreaPerdida(texto, t => criar(onde, { ...t, id }), aoPerderArea)
  }
}

export const novaNota = (onde: Caderno, id: string, areaId: string | null, aoPerderArea: () => void) =>
  semAreaPerdida({ title: '', body: '', areaId }, t => criar(onde, { ...t, id }), aoPerderArea)
