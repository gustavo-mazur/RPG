import { emptySheet } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Character } from '../app/client'
import type { EstadoFicha, Pedido, Resultado, Sessao } from './sessao'

const SO_LEITURA = 'Esta ficha é só para ler.'
const nao = { ok: false, motivo: 'recusada', mensagem: SO_LEITURA } as const satisfies Resultado
const recusar = (): Pedido => ({ aceito: false, mensagem: SO_LEITURA, fim: Promise.resolve(nao) })
const recusarDepois = async () => nao

const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** O que faltar em `dado` vem de `base`, também nos grupos de dentro. */
function preencher(base: Record<string, unknown>, dado: Record<string, unknown>): Record<string, unknown> {
  const pronto = { ...base, ...dado }
  for (const [nome, padrao] of Object.entries(base)) {
    const valor = dado[nome] ?? padrao
    pronto[nome] = objeto(padrao) && objeto(valor) ? preencher(padrao, valor) : valor
  }
  return pronto
}
/** Uma ficha antiga, ou uma resposta incompleta, não pode derrubar a tela de quem só lê. */
export const completarFicha = (s: Partial<Sheet> | null | undefined) => preencher(emptySheet(), s ?? {}) as Sheet

/**
 * A sessão de quem só lê. Tem a forma da sessão da ficha, para as abas serem as mesmas, mas **não conhece a rede nem o
 * aparelho**: toda gravação é recusada aqui. Só `esperar` funciona, porque guarda escolhas da tela, como a manifestação marcada.
 */
export function criarLeitura(lido: Character): Sessao & { receber: (lido: Character) => void } {
  const ouvintes = new Set<() => void>()
  /** Um rascunho aparece como ficha em jogo. */
  const abrir = (p: Character): Pick<EstadoFicha, 'personagem' | 'ficha'> => {
    const ficha = completarFicha(p.sheet)
    return { ficha, personagem: { ...p, active: true, sheet: ficha } }
  }
  let ultimo = lido
  let estado: EstadoFicha = {
    ...abrir(lido), situacao: 'salva', espera: {}, ocupada: false, pendentes: 0, temPendencias: false, reaberta: false,
    historico: { registros: [], situacao: 'atual' }, semArmazenamento: false,
  }
  const publicar = (mudanca: Partial<EstadoFicha>) => { estado = { ...estado, ...mudanca }; ouvintes.forEach(o => o()) }
  return {
    chave: 'leitura:' + lido.id,
    receber(novo) { if (novo !== ultimo) { ultimo = novo; publicar(abrir(novo)) } },
    abrir: () => async () => true,
    assinar(ouvinte) { ouvintes.add(ouvinte); return () => { ouvintes.delete(ouvinte) } },
    estado: () => estado,
    esperar(nome, proximo) { publicar({ espera: { ...estado.espera, [nome]: proximo(estado.espera[nome]) } }) },
    editar: recusar, agir: recusar, concluir: recusar, cancelarReabertura: recusar,
    desfazer: recusarDepois, comparar: recusarDepois, manterMinha: recusarDepois, descartar: recusarDepois,
    verHistorico: () => () => {},
    previa: { abrir() {}, mudar() {}, cancelar() {}, salvar: recusar },
    esvaziar: async () => true,
    tentarDeNovo() {},
  }
}
