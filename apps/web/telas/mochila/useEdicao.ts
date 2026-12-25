'use client'
import { useEffect, useState } from 'react'
import type { Item } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { novoImplante, novoItem } from '../../traducao/mochila'
import { useTelaDaFicha } from '../ficha/contexto'
import { aplicar, edicaoAberta, edicaoMudou, falta, jaNaFicha, NA_MOCHILA, nomeDaAcao, type Edicao, type EdicaoDe, type Tipo, type Valores } from './edicao'
import { useAgir } from './useAgir'

/** O popup de edição aberto. Nada entra na ficha até salvar, e o que o servidor não aceitar volta para o popup. */
export function useEdicao() {
  const { sessao, estado } = useFichaAberta()
  const { avisar, perguntar } = useTelaDaFicha()
  const agir = useAgir()
  const [salvando, marcar] = useState(false)
  const [erro, acusar] = useState<string>()
  const edicao = edicaoAberta(estado.espera), emConflito = estado.situacao === 'conflito'
  const guardar = (e: Edicao | undefined) => sessao.esperar(NA_MOCHILA, () => e)

  // Escolhida a versão no conflito: se a mudança ficou na ficha, o popup não tem mais o que fazer.
  useEffect(() => {
    if (emConflito || edicao?.volta !== 'conflito') return
    const { ficha } = sessao.estado()
    if (!ficha) return
    sessao.esperar(NA_MOCHILA, () => jaNaFicha(ficha, edicao) ? undefined : { ...edicao, volta: 'recusada', erro: 'A ficha mudou em outro aparelho. Confira e salve de novo.' })
  }, [emConflito, edicao, sessao])

  function abrir<T extends Tipo>(tipo: T, valor: Valores[T], novo = false) {
    avisar(''); acusar(undefined)
    guardar({ tipo, antes: valor, agora: valor, novo } as Edicao)
  }
  async function salvar() {
    const e = edicaoAberta(sessao.estado().espera)
    if (!e || salvando) return
    const vazio = falta(e)
    acusar(vazio)
    if (vazio) return
    if (!edicaoMudou(e) && !e.novo) return guardar(undefined)
    marcar(true)
    try {
      // A tentativa recusada ainda ocupa a fila, e é só ela: sai para esta entrar no lugar.
      // No rascunho, a nova edição já toma o lugar da recusada.
      const { situacao, pendentes, personagem } = sessao.estado()
      if (personagem?.active && e.volta && situacao === 'recusada' && pendentes === 1) {
        const largou = await sessao.descartar()
        if (!largou.ok) return acusar(largou.mensagem)
      }
      const feito = await agir(nomeDaAcao(e), s => aplicar(s, e))
      if (!feito.aceito) return acusar(feito.mensagem)
      guardar(undefined)
      void feito.fim.then(r => {
        if (r.ok || (r.motivo !== 'recusada' && r.motivo !== 'conflito') || edicaoAberta(sessao.estado().espera)) return
        guardar({ ...e, volta: r.motivo, erro: r.mensagem })
      })
    } finally { marcar(false) }
  }
  return {
    edicao: emConflito ? undefined : edicao, salvando, erro: erro ?? edicao?.erro, salvar,
    novoItem: (partida?: Partial<Item>) => abrir('item', novoItem(crypto.randomUUID(), partida), true),
    editarItem: (id: string) => { const x = sessao.estado().ficha?.items.find(i => i.id === id); if (x) abrir('item', x) },
    novoImplante: () => abrir('implante', novoImplante(crypto.randomUUID()), true),
    editarImplante: (id: string) => { const x = sessao.estado().ficha?.implants.find(i => i.id === id); if (x) abrir('implante', x) },
    editarProficiencias: () => { const s = sessao.estado().ficha; if (s) abrir('proficiencias', { trained: s.trained ?? [], proficiencies: s.proficiencies }) },
    editarAjustes: () => { const s = sessao.estado().ficha; if (s) abrir('ajustes', { adjustments: s.adjustments, defenseModifier: s.defenseModifier ?? 0 }) },
    editarCapacidade: () => { const s = sessao.estado().ficha; if (s) abrir('capacidade', { capacity: s.capacity }) },
    editarDinheiro: () => { const s = sessao.estado().ficha; if (s) abrir('dinheiro', { money: s.money }) },
    mudar<T extends Tipo>(tipo: T, mudanca: Partial<Valores[T]>) {
      const e = edicaoAberta(sessao.estado().espera) as EdicaoDe<T> | undefined
      if (e?.tipo !== tipo) return
      acusar(undefined)
      guardar({ ...e, agora: { ...e.agora, ...mudanca } } as Edicao)
    },
    async cancelar() {
      if (edicaoMudou(edicao) && !await perguntar({ titulo: 'Fechar sem salvar?', texto: 'O que você escreveu aqui será perdido.', sim: 'Fechar sem salvar', nao: 'Continuar aqui', perde: true })) return
      acusar(undefined)
      guardar(undefined)
    },
  }
}
export type EmEdicao = ReturnType<typeof useEdicao>
