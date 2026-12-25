'use client'
import { confirmCast, prepareCast, type CastForm } from '@rpg/rules'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { manifestacoes } from '../../traducao/essencia'
import { andamentoAtual, chaveDaManifestacao, conjuracaoFeita, conjurada, FEITA, TESTE_DA_CONJURACAO } from '../rolagem'
import { useJogo } from './contexto'
import { ESCOLHIDA } from './escolhida'
import { naMesa } from './pendente'

/** A manifestação escolhida e a conjuração em preparo. É a mesma que o painel de rolagem abre: nada se escolhe duas vezes. */
export function useConjuracao() {
  const { sessao, estado: { espera } } = useFichaAberta()
  const { s, rolar, fazer } = useJogo()
  const lista = manifestacoes(s)
  // Sem custo ela não pode ser usada: a primeira que pode começa escolhida.
  const id = [espera[ESCOLHIDA], ...lista.map(m => m.id)].find(x => lista.some(m => m.id === x && m.custo !== null)) as string | undefined
  const tecnica = s.manifestations.find(m => m.id === id)
  const ultima = conjuracaoFeita(espera, s)
  const chave = chaveDaManifestacao(id ?? ''), form = andamentoAtual(TESTE_DA_CONJURACAO, espera[chave]).conjuracao

  const esquecer = () => { if (ultima) sessao.esperar(FEITA, () => ({ ...ultima, depois: -1 })) }
  const abrir = () => { if (id) { esquecer(); rolar({ tipo: 'manifestacao', id }) } }
  /** Sem dados: vale o resultado marcado na ficha, e só o custo é cobrado. Com dados já na mesa, o painel volta com eles. */
  const semRolar = () => {
    if (!id || !tecnica) return
    if (naMesa(espera, chave)) return abrir()
    const { ready, spend, cards } = prepareCast(s, tecnica, form)
    if (!ready || spend === null) return
    const feito = confirmCast(s, tecnica, form)
    fazer(feito.description, ficha => confirmCast(ficha, tecnica, form).sheet, feito.cast)
    sessao.esperar(FEITA, conjurada({ id, desfecho: form.outcome, cartas: cards, total: spend, antes: s.pe, depois: feito.sheet.pe }))
    sessao.esperar(chave, a => ({ ...andamentoAtual(TESTE_DA_CONJURACAO, undefined), vez: andamentoAtual(TESTE_DA_CONJURACAO, a).vez }))
  }
  return {
    lista, id, tecnica, form, abrir, semRolar,
    feita: ultima?.id === id ? ultima : null,
    escolher(nova: string) { esquecer(); sessao.esperar(ESCOLHIDA, () => nova) },
    /** Com dados já na mesa nada muda por aqui: o painel volta com eles. */
    mudar(mudanca: Partial<CastForm>) {
      if (!id) return
      if (naMesa(espera, chave)) return abrir()
      esquecer()
      sessao.esperar(chave, a => { const antes = andamentoAtual(TESTE_DA_CONJURACAO, a); return { ...antes, conjuracao: { ...antes.conjuracao, ...mudanca } } })
    },
  }
}
