'use client'
import { useCallback, useRef, useState } from 'react'
import { semMovimento } from '@rpg/ui/src/dossie/movimento/semMovimento'
import { useFichaAberta } from '../../app/_rotas/ficha'
import type { EstadoFicha, Pedido } from '../../ficha/sessao'
import { ETAPAS, pendencias } from '../../traducao/pendencias'
import { edicoesAbertas } from '../ficha/edicoes'
import type { Perguntar } from '../ficha/usePergunta'

/** Quanto a prensa leva para carimbar antes de a ficha abrir. */
const CARIMBO = 1100
const ETAPA_DA_ABA = { personagem: 2, essencia: 5, mochila: 6 } as const

/** Um popup ou a bancada deixados abertos noutra etapa: concluir perderia o que está neles. */
export function edicaoPorSalvar(estado: Pick<EstadoFicha, 'previa' | 'espera'>) {
  const aberta = edicoesAbertas(estado)[0]
  if (!aberta) return undefined
  const etapa = ETAPA_DA_ABA[aberta.aba]
  return { etapa, nome: ETAPAS[etapa - 1].nome }
}

/** As duas saídas do rascunho: concluir a criação e, na ficha reaberta, voltar ao que ela era. */
export function useConclusao() {
  const { sessao, estado } = useFichaAberta()
  const [carimbando, carimbar] = useState(false)
  const andando = useRef(false)

  /** Salva o que falta e só então pede. O que o servidor recusar sai da fila, para a ficha continuar editável. */
  const pedir = useCallback(async (acao: () => Pedido, recusa: string, avisar: (texto: string) => void) => {
    avisar('')
    // O que não salvou já aparece no aviso da ficha.
    if (!await sessao.esvaziar()) return false
    const pedido = acao()
    if (!pedido.aceito) { avisar(`${recusa} ${pedido.mensagem ?? ''}`); return false }
    const fim = await pedido.fim
    if (!fim.ok && fim.motivo === 'recusada') {
      avisar(`${recusa} ${fim.mensagem}`)
      await sessao.descartar()
    }
    return fim.ok
  }, [sessao])

  const concluir = useCallback(async (avisar: (texto: string) => void) => {
    if (andando.current) return
    andando.current = true
    // Segura a troca de tela até o carimbo bater.
    carimbar(true)
    try {
      if (await pedir(sessao.concluir, 'Não concluiu.', avisar) && !semMovimento()) await new Promise(pronto => setTimeout(pronto, CARIMBO))
    } finally { andando.current = false; carimbar(false) }
  }, [sessao, pedir])

  const cancelarReabertura = useCallback(async (perguntar: Perguntar, avisar: (texto: string) => void) => {
    if (andando.current || !await perguntar({ titulo: 'Cancelar a edição?', texto: 'A ficha volta ao jogo como estava antes de ser reaberta. O que mudou desde então será perdido.', sim: 'Cancelar edição', nao: 'Continuar aqui', perde: true })) return
    andando.current = true
    try { await pedir(sessao.cancelarReabertura, 'Não cancelou.', avisar) } finally { andando.current = false }
  }, [sessao, pedir])

  const { ficha, situacao, personagem } = estado
  const aberta = edicaoPorSalvar(estado)
  const podeConcluir = !!ficha && !pendencias(ficha).length && !aberta && (situacao === 'salva' || situacao === 'salvando')
  return {
    carimbando, concluir, cancelarReabertura, podeConcluir, concluida: carimbando && !!personagem?.active,
    /** Sem ele, o trilho lista as etapas incompletas. */
    motivo: aberta ? `Para concluir, salve a edição aberta em ${aberta.nome}.` : ficha && !pendencias(ficha).length ? 'Para concluir, a ficha precisa estar salva.' : undefined,
  }
}
