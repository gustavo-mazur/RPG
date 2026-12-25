import { applyResources, previewResource, type Resource } from '@rpg/rules'
import type { Cast } from '../../app/client'
import type { Sheet } from '@rpg/schemas'
import type { Sessao } from '../../ficha/sessao'
import { comSinal } from '../../traducao/texto'

/** Quanto esperar pelo próximo toque em mais ou menos. Vários toques viram uma ação só no histórico. */
export const PAUSA = 450
const NOMES: Record<Resource, string> = { pv: 'PV', pe: 'PE', overload: 'Sobrecarga' }
type Soma = Record<Resource, number>
type Acao = { nome: string; mudar: (s: Sheet) => Sheet; conjuracao?: Cast }
const ZERO: Soma = { pv: 0, pe: 0, overload: 0 }
const RECURSOS = Object.keys(ZERO) as Resource[]

const depoisDe = (ms: number, fazer: () => void) => { const t = setTimeout(fazer, ms); return () => clearTimeout(t) }

/**
 * As ações da aba Jogar. A sessão da ficha aceita uma por vez: as que chegam enquanto outra é gravada esperam aqui, já
 * à vista em `ver`, e seguem em ordem. Se a anterior não puder ser gravada, elas saem e a pessoa é avisada.
 */
export function criarAcoes(sessao: Pick<Sessao, 'estado' | 'agir' | 'esvaziar'>, avisar: (texto: string) => void, depois = depoisDe) {
  let soma = ZERO, fila: readonly Acao[] = [], enviando = false, cancelar = () => {}, vez = 0
  const ouvintes = new Set<() => void>()
  const publicar = () => { vez++; ouvintes.forEach(o => o()) }

  const somada = (s: Sheet) => RECURSOS.reduce((ficha, r) => soma[r] ? previewResource(ficha, r, soma[r]) ?? ficha : ficha, s)
  const ver = (s: Sheet) => somada(fila.reduce((ficha, a) => a.mudar(ficha), s))

  /** O que foi somado vira uma ação, na frente das próximas. */
  function fecharSoma() {
    cancelar()
    const partes = RECURSOS.filter(r => soma[r]), delta = soma
    soma = ZERO
    if (partes.length) fila = [...fila, { nome: partes.map(r => NOMES[r] + ' ' + comSinal(delta[r])).join(' · '), mudar: s => applyResources(s, delta) }]
  }
  async function percorrer() {
    if (enviando) return
    enviando = true
    while (fila.length) {
      const ficha = sessao.estado().ficha
      if (!ficha) break
      let recusa: string | undefined
      if (sessao.estado().ocupada) {
        if (await sessao.esvaziar()) continue
        recusa = 'Não salvou. Tente de novo quando a ação anterior for salva.'
      } else {
        try {
          const pedido = sessao.agir(fila[0].mudar(ficha), fila[0].nome, fila[0].conjuracao && { conjuracao: fila[0].conjuracao })
          if (!pedido.aceito) recusa = pedido.mensagem ?? 'Não foi possível salvar.'
        } catch (erro) { recusa = erro instanceof Error ? erro.message : 'Não foi possível salvar.' }
      }
      fila = recusa ? [] : fila.slice(1)
      if (recusa) { soma = ZERO; cancelar(); avisar(recusa) }
      publicar()
    }
    enviando = false
  }
  /** Manda já o que está esperando. Sem outra ação no caminho, a ficha muda na hora. */
  const enviar = () => { fecharSoma(); void percorrer() }

  return {
    ver, enviar,
    assinar(ouvinte: () => void) { ouvintes.add(ouvinte); return () => { ouvintes.delete(ouvinte) } },
    vez: () => vez,
    somar(recurso: Resource, passo: 1 | -1) {
      const ficha = sessao.estado().ficha
      if (!ficha) return
      const antes = ver(ficha), nova = previewResource(antes, recurso, passo)
      if (!nova || nova[recurso] === antes[recurso]) return
      soma = { ...soma, [recurso]: soma[recurso] + passo }
      cancelar(); cancelar = depois(PAUSA, enviar)
      publicar()
    },
    fazer(nome: string, mudar: (s: Sheet) => Sheet, conjuracao?: Cast) {
      fecharSoma()
      fila = [...fila, { nome, mudar, conjuracao }]
      publicar()
      void percorrer()
    },
  }
}
export type Acoes = ReturnType<typeof criarAcoes>
