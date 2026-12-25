'use client'
import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Botao, nomeDaNota, notasVisiveis, type MudancaDaNota } from '@rpg/ui/src/dossie'
import { ApiError, message } from '../../app/client'
import { criarArea, excluirArea, excluirNota, listarAreas, renomearArea, type Area, type Caderno as Lugar, type Nota } from '../../rede/anotacoes'
import { areas as traduzirAreas, notaDoJogador, notas as traduzirNotas } from '../../traducao/anotacoes'
import type { PropsAviso } from '../moldura'
import { avisoDoTexto, SITUACAO } from '../ficha/AvisoDoTexto'
import { enviarNota, lerNotas, novaNota, type TextoDaNota } from './enviar'
import { useTextos } from './useTextos'

export type Caderno = { areas: Area[]; notas: Nota[] }
export const chaveDoCaderno = (onde: Lugar) => 'ficha' in onde ? ['caderno', onde.ficha] : ['caderno-do-mestre', onde.campanha]
export const abrirCaderno = async (onde: Lugar): Promise<Caderno> => {
  const [areas, notas] = await Promise.all(['ficha' in onde ? listarAreas(onde.ficha) : [], lerNotas(onde)])
  return { areas, notas }
}
/** Os limites do servidor. */
const LIMITE_DE_NOTAS = 500, LIMITE_DE_AREAS = 30
const sumiu = (erro: unknown) => erro instanceof ApiError && erro.status === 404

/**
 * O caderno aberto: a área e a nota escolhidas, e cada ação já ligada ao servidor. No do mestre as áreas são os
 * personagens da campanha: elas vêm de fora e não se criam, renomeiam nem excluem.
 */
export function useAnotacoes(onde: Lugar, { areas, notas }: Caderno) {
  const consultas = useQueryClient()
  const chave = chaveDoCaderno(onde), ficha = 'ficha' in onde ? onde.ficha : null
  const [erro, falhar] = useState('')
  const [recado, avisar] = useState('')
  const [ocupado, ocupar] = useState(false)
  const nova = useRef('')
  const excluindo = useRef(new Set<string>())

  const mudar = (como: (caderno: Caderno) => Partial<Caderno>) =>
    consultas.setQueryData<Caderno>(chave, antes => antes && { ...antes, ...como(antes) })
  const guardar = (nota: Nota) => mudar(c => ({ notas: [nota, ...c.notas.filter(n => n.id !== nota.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }))
  const reler = () => consultas.invalidateQueries({ queryKey: chave })

  const textoDaNota = useTextos(onde, notas, async (id, texto, revision) => {
    // A exclusão já foi pedida: enviar agora traria a nota de volta.
    if (excluindo.current.has(id)) throw new ApiError(0, 'A nota está sendo excluída.')
    try {
      const salva = await enviarNota(onde, id, texto, revision, () => {
        avisar((ficha ? 'A área desta nota não existe mais.' : 'O personagem desta nota saiu da campanha.') + ' O texto foi salvo em “Todas”.')
        void reler()
      })
      guardar(salva)
      return salva
    } catch (falha) {
      if (falha instanceof ApiError && falha.status === 409) void reler()
      throw falha
    }
  })

  /** As notas como a pessoa as deixou, inclusive o que ainda não foi enviado. */
  const atuais = notas.map(nota => {
    const { title, body, areaId = nota.areaId, pinned = nota.pinned } = textoDaNota(nota.id)?.snapshot().value ?? nota
    return { ...nota, title, body, areaId, pinned }
  })
  const daPeca = traduzirNotas(atuais)
  const primeira = (area: string | null) => notasVisiveis(daPeca, area)[0]?.id ?? null
  const [area, escolherArea] = useState<string | null>(null)
  const [nota, escolherNota] = useState<string | null>(() => primeira(null))
  const areaAtual = areas.some(a => a.id === area) ? area : null
  const notaAtual = atuais.find(n => n.id === nota)

  const tentar = async (tarefa: () => Promise<void>) => {
    falhar(''); avisar('')
    try { await tarefa() } catch (e) {
      if (sumiu(e)) void reler()
      falhar(message(e))
    }
  }
  const irParaArea = (id: string | null) => { escolherArea(id); escolherNota(primeira(id)) }

  // Um problema na nota aberta aparece primeiro; o de outra traz o caminho até ela.
  const situacao = (id: string) => textoDaNota(id)?.snapshot()
  const comProblema = [notaAtual, ...atuais].find(n => n && ['conflito', 'recusado'].includes(situacao(n.id)?.state ?? ''))
  const problema = (): PropsAviso | null => {
    if (!comProblema) return null
    const nome = `A nota “${nomeDaNota(daPeca.find(n => n.id === comProblema.id)!).slice(0, 40)}”`
    const texto = textoDaNota(comProblema.id)!, { state, failure } = texto.snapshot()
    const aviso = avisoDoTexto({ state, falha: failure?.mensagem, nome, conteudo: comProblema.title + '\n\n' + comProblema.body }, {
      avisar, aoTentar: texto.flush,
      usarSalvo: () => void tentar(async () => {
        const lido = await abrirCaderno(onde), salva = lido.notas.find(n => n.id === comProblema.id)
        if (salva) texto.server(salva)
        texto.reload()
        consultas.setQueryData(chave, lido)
      }),
    })
    return comProblema.id === notaAtual?.id ? aviso : {
      ...aviso!, acoes: <Botao tipo="pequeno" onClick={() => { escolherArea(null); escolherNota(comProblema.id) }}>Abrir a nota</Botao>, aoTentar: undefined,
    }
  }
  const aviso: PropsAviso | null = erro ? { texto: erro, aoFechar: () => falhar('') }
    : recado ? { texto: recado, aoFechar: () => avisar('') } : problema()

  const estado = notaAtual && situacao(notaAtual.id)?.state
  const mudarTexto = (id: string, mudanca: Partial<TextoDaNota>) => textoDaNota(id)?.set(mudanca)
  return {
    aviso,
    fichario: {
      areas: traduzirAreas(areas), notas: daPeca, area: areaAtual, nota: notaAtual?.id ?? null,
      situacao: estado && SITUACAO[estado],
      criando: ocupado,
      motivoSemNova: notas.length >= LIMITE_DE_NOTAS ? `O caderno chegou a ${LIMITE_DE_NOTAS} notas.` : undefined,
      aoEscolherArea: irParaArea, aoEscolherNota: escolherNota,
      aoCriarNota: (naArea: string | null) => {
        if (ocupado) return
        ocupar(true)
        void tentar(async () => {
          // Repetir um envio sem resposta usa o mesmo identificador, e o servidor devolve a mesma nota.
          const id = nova.current ||= crypto.randomUUID()
          const criada = await novaNota(onde, id, naArea, () => { void reler() })
          nova.current = ''
          guardar(criada)
          escolherNota(criada.id)
        }).finally(() => ocupar(false))
      },
      aoMudarNota: (id: string, mudanca: MudancaDaNota) => {
        const atual = atuais.find(n => n.id === id)
        if (atual) mudarTexto(id, notaDoJogador(textoDaNota(id)?.snapshot().value ?? atual, mudanca))
      },
      aoFixar: (id: string, fixada: boolean) => mudarTexto(id, { pinned: fixada }),
      aoExcluir: (id: string) => void tentar(async () => {
        excluindo.current.add(id)
        try {
          await excluirNota(onde, id).catch(e => { if (!sumiu(e)) throw e })
          // O rascunho sai junto, para não trazer de volta uma nota excluída.
          textoDaNota(id)?.reload()
          mudar(c => ({ notas: c.notas.filter(n => n.id !== id) }))
          if (nota === id) escolherNota(notasVisiveis(daPeca, areaAtual).find(n => n.id !== id)?.id ?? null)
        } finally { excluindo.current.delete(id) }
      }),
      ...ficha && { aoCriarArea: areas.length >= LIMITE_DE_AREAS ? undefined : (nome: string) => void tentar(async () => {
        const criada = await criarArea(ficha, { id: crypto.randomUUID(), name: nome })
        mudar(c => ({ areas: [...c.areas, criada] }))
        irParaArea(criada.id)
      }),
      aoRenomearArea: (id: string, nome: string) => void tentar(async () => {
        const mudada = await renomearArea(ficha, id, nome)
        mudar(c => ({ areas: c.areas.map(a => a.id === id ? mudada : a) }))
      }),
      aoExcluirArea: (id: string) => void tentar(async () => {
        await excluirArea(ficha, id).catch(e => { if (!sumiu(e)) throw e })
        mudar(c => ({ areas: c.areas.filter(a => a.id !== id), notas: c.notas.map(n => n.areaId === id ? { ...n, areaId: null } : n) }))
        // Uma mudança ainda não enviada apontava para ela.
        for (const n of atuais) if (n.areaId === id && situacao(n.id)?.state !== 'salvo') mudarTexto(n.id, { areaId: null })
        escolherArea(null)
      }) },
    },
  }
}
