import { applySection, sectionNames, type SavedSection } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Cast, Character, Entry } from '../app/client'
import type { Ambiente } from './ambiente'
import { classificar, conteudoRecusado, type Falha } from './falha'
import { conciliar, type Comparacao } from './versoes'

/**
 * Item da fila, guardado no aparelho em `rpg:<conta>:<ficha>`. Há edições offline gravadas neste
 * formato nos aparelhos das pessoas: não mude a chave nem os nomes dos campos.
 */
export type Mudanca = {
  /** Vazio na edição comum; nas ações, o final do endereço. */
  path: string
  revision: number
  operationId: string
  sheet?: Sheet
  action?: string
  cast?: Cast
  section?: SavedSection
}
export type Registro = Entry & { canUndo: boolean; editing: boolean }

export type Situacao = 'abrindo' | 'nao-abriu' | 'salva' | 'salvando' | 'aguardando' | 'conflito' | 'recusada'
export type Motivo = 'ocupada' | 'sem-conexao' | 'conflito' | 'recusada' | 'nada-a-desfazer' | 'cancelada' | 'descartada'
export type Resultado = { ok: true } | { ok: false; motivo: Motivo; mensagem: string }
export type Pedido = {
  /** A mudança entrou na fila e já aparece na ficha. */
  aceito: boolean
  /** Por que não entrou. */
  mensagem?: string
  /** Resolve quando o servidor confirma ou recusa. Sem conexão, continua esperando. Nunca rejeita. */
  fim: Promise<Resultado>
}

export type EstadoFicha = {
  situacao: Situacao
  /** Motivo de `nao-abriu`, `aguardando`, `conflito` ou `recusada`. */
  falha?: Falha
  /** A última versão confirmada pelo servidor. */
  personagem?: Character
  /** A ficha com o que ainda está na fila. A prévia fica à parte. */
  ficha?: Sheet
  /** Painel em edição, já recalculado e ainda não salvo. */
  previa?: { secao: SavedSection; ficha: Sheet; mudou: boolean }
  /** Rolagens e conjurações em andamento, por chave. */
  espera: Record<string, unknown>
  /** Uma ação está na fila: até ela ser gravada nada mais é aceito. */
  ocupada: boolean
  /** Mudanças ainda sem confirmação do servidor. */
  pendentes: number
  /** Há fila ou prévia alterada: avise antes de sair. */
  temPendencias: boolean
  /** Ficha reaberta pela antiga edição nas etapas de criação. */
  reaberta: boolean
  historico: {
    registros: Registro[]
    /** `antigo`: a lista é de uma revisão anterior e ninguém a pediu de novo. */
    situacao: 'antigo' | 'carregando' | 'atual' | 'falhou'
    /** A próxima ação a desfazer. Só vale com a lista atual. */
    desfazivel?: Registro
  }
  /** O aparelho não está guardando as mudanças. */
  semArmazenamento: boolean
}

export type Sessao = ReturnType<typeof criarSessao>

const ocupada = 'Aguarde a ação anterior ser salva.'
const pronto = <T extends Resultado>(resultado: T) => Promise.resolve<Resultado>(resultado)

/** A sessão de uma ficha: tudo entre a tela e o servidor. Não conhece React nem o navegador. */
export function criarSessao({ conta, id }: { conta: string; id: string }, ambiente: Ambiente) {
  const { pedir, armazenamento, depois, aoReconectar, novoId } = ambiente
  const chave = 'rpg:' + conta + ':' + id
  const base = '/characters/' + encodeURIComponent(id)

  let situacao: Situacao = 'abrindo'
  let falha: Falha | undefined
  let personagem: Character | undefined
  let ficha: Sheet | undefined
  let espera: Record<string, unknown> = {}
  let semArmazenamento = false

  let fila: Mudanca[] = []
  let filaLida = false
  let envio: Promise<void> | undefined
  let descartando = false, desfazendo = false
  let gravacoes: Promise<unknown> = Promise.resolve()
  let cancelarEspera = () => {}
  // Quem espera cada mudança. Uma edição substituída passa os seus para a que ficou no lugar.
  const avisos = new Map<string, ((resultado: Resultado) => void)[]>()

  let rascunho: { secao: SavedSection; valores: Sheet } | undefined
  let previa: EstadoFicha['previa']
  let previaDe: unknown[] = []

  let registros: Registro[] = []
  // Revisão da ficha a que a lista corresponde.
  let historicoDe: number | undefined
  let consulta: Promise<boolean> | undefined
  let historicoFalhou = false
  let vendo = 0

  let usos = 0, vez = 0
  let pararDeOuvir = () => {}
  const ouvintes = new Set<() => void>()

  const acaoNaFila = () => fila.some(m => m.path)
  const parada = () => situacao === 'conflito' || situacao === 'recusada'
  const historicoAtual = () => !!personagem && historicoDe === personagem.revision

  function calcularPrevia() {
    if (previaDe[0] === ficha && previaDe[1] === rascunho) return previa
    previaDe = [ficha, rascunho]
    if (!ficha || !rascunho) return previa = undefined
    const { secao, valores } = rascunho
    const nova = applySection(ficha, secao, valores)
    return previa = { secao, ficha: nova, mudou: JSON.stringify(nova) !== JSON.stringify(applySection(ficha, secao, ficha)) }
  }
  function montar(): EstadoFicha {
    const previa = calcularPrevia()
    return {
      situacao, falha, personagem, ficha, previa, espera, semArmazenamento,
      ocupada: acaoNaFila() || descartando,
      pendentes: fila.length,
      temPendencias: fila.length > 0 || !!previa?.mudou,
      reaberta: !!personagem && !personagem.active && !!registros[0]?.editing,
      historico: {
        registros,
        situacao: consulta ? 'carregando' : historicoAtual() ? 'atual' : historicoFalhou ? 'falhou' : 'antigo',
        desfazivel: historicoAtual() ? registros.find(r => r.canUndo) : undefined,
      },
    }
  }
  let mostrado = montar()
  const publicar = () => { mostrado = montar(); ouvintes.forEach(avisar => avisar()) }

  function guardar() {
    const copia = fila.slice()
    gravacoes = gravacoes
      .then(() => copia.length ? armazenamento.guardar(chave, copia) : armazenamento.apagar(chave))
      .catch(() => { semArmazenamento = true; publicar() })
  }
  function avisar(mudanca: Mudanca, resultado: Resultado) {
    avisos.get(mudanca.operationId)?.forEach(resolver => resolver(resultado))
    avisos.delete(mudanca.operationId)
  }
  const avisarTodos = (resultado: Resultado) => fila.forEach(m => avisar(m, resultado))
  function herdar(de: Mudanca, para: Mudanca) {
    avisos.set(para.operationId, [...avisos.get(de.operationId) ?? [], ...avisos.get(para.operationId) ?? []])
    avisos.delete(de.operationId)
  }

  function receber(salvo: Character) {
    // Criação concluída ou retomada: as telas são outras e o que estava em andamento não vale mais.
    if (personagem && personagem.active !== salvo.active) { rascunho = undefined; espera = {} }
    // As gravações devolvem menos campos que a abertura.
    personagem = { ...personagem, ...salvo }
    if (!fila.length) ficha = salvo.sheet
  }

  // ---- Fila de salvamento

  function agendar(ms: number) {
    cancelarEspera()
    cancelarEspera = depois(ms, () => void enviar())
  }
  function enviar(): Promise<void> {
    cancelarEspera()
    if (!envio && personagem && fila.length && !parada() && !descartando) envio = percorrer()
    return envio ?? Promise.resolve()
  }
  async function percorrer() {
    situacao = 'salvando'; falha = undefined
    publicar()
    while (fila.length) {
      const atual = fila[0]
      const { path, ...corpo } = atual
      await gravacoes
      try {
        const salvo = await pedir<Character>(base + path, path ? 'POST' : 'PATCH', corpo)
        // Uma edição não entra no histórico, mas impede desfazer o que veio antes: não é preciso buscá-lo.
        if (!path && historicoDe === atual.revision) {
          historicoDe = salvo.revision
          registros = registros.map(r => r.canUndo ? { ...r, canUndo: false } : r)
        }
        fila = fila.slice(1)
        guardar()
        receber(salvo)
        avisar(atual, { ok: true })
        if (!fila.length) situacao = 'salva'
        publicar()
      } catch (erro) {
        const motivo = classificar(erro)
        const seguinte = fila[1]
        // A edição seguinte traz a ficha inteira, já corrigida: ela entra no lugar da recusada.
        if (!path && seguinte && !seguinte.path && conteudoRecusado(motivo)) {
          herdar(atual, seguinte)
          fila = fila.slice(1).map(m => ({ ...m, revision: m.revision - 1 }))
          guardar()
          continue
        }
        falha = motivo
        if (motivo.tipo === 'temporaria') {
          situacao = 'aguardando'
          if (usos) agendar(5000)
          else avisarTodos({ ok: false, motivo: 'sem-conexao', mensagem: motivo.mensagem })
        } else {
          situacao = motivo.tipo
          avisarTodos({ ok: false, motivo: motivo.tipo, mensagem: motivo.mensagem })
        }
        break
      }
    }
    envio = undefined
    publicar()
    if (!fila.length) consultarSePreciso()
  }

  const recusar = (motivo: Motivo, mensagem: string): Pedido =>
    ({ aceito: false, mensagem, fim: pronto({ ok: false, motivo, mensagem }) })

  function enfileirar(conteudo: Omit<Mudanca, 'revision' | 'operationId'>): Pedido {
    const acao = !!conteudo.path
    if (!personagem || descartando || acaoNaFila()) return recusar('ocupada', personagem ? ocupada : 'A ficha ainda está abrindo.')
    if (situacao === 'conflito' || (acao && situacao === 'recusada')) {
      return recusar(situacao, falha?.mensagem ?? 'Não foi possível salvar a ficha.')
    }
    // Uma edição recusada pelo conteúdo nunca foi gravada: a nova parte da mesma revisão.
    const corrige = situacao === 'recusada' && conteudoRecusado(falha)
    // Só a primeira da fila pode já ter sido enviada; as outras edições podem ser trocadas pela mais nova.
    const trocadas = acao ? [] : corrige ? fila : fila.slice(1)
    const ficam = fila.slice(0, fila.length - trocadas.length)
    const ultima = ficam.at(-1)
    const nova: Mudanca = {
      ...conteudo,
      revision: ultima ? ultima.revision + 1 : trocadas[0]?.revision ?? personagem.revision,
      // Todas as tentativas usam o mesmo identificador, para o servidor não gravar duas vezes.
      operationId: novoId(),
    }
    const fim = new Promise<Resultado>(resolver => avisos.set(nova.operationId, [resolver]))
    trocadas.forEach(m => herdar(m, nova))
    fila = [...ficam, nova]
    if (nova.sheet) ficha = nova.sheet
    guardar()
    if (corrige || situacao !== 'recusada') {
      situacao = 'salvando'; falha = undefined
      if (acao) void enviar()
      else agendar(450)
    }
    publicar()
    return { aceito: true, fim }
  }

  /** Envia já o que falta. Falso se algo continuou na fila. */
  async function esvaziar() {
    while (fila.length) {
      await enviar()
      if (situacao !== 'salvando' || descartando) break
    }
    return !fila.length
  }

  // ---- Conflito

  async function lerOutraVersao() {
    const nao = (motivo: Motivo, mensagem: string) => ({ ok: false as const, motivo, mensagem })
    if (situacao !== 'conflito' || !personagem || !ficha || descartando) return nao('ocupada', ocupada)
    try {
      const salvo = await pedir<Character>(base)
      if (situacao !== 'conflito') return nao('ocupada', ocupada)
      // Rascunho de um lado e ficha em jogo do outro: não há como gravar um sobre o outro.
      if (salvo.active !== personagem.active || (salvo.active && fila.some(m => m.path === '/complete'))) {
        return nao('recusada', `A ficha ${salvo.active ? 'foi concluída' : 'voltou à criação'} em outro aparelho. Só dá para usar a versão do servidor.`)
      }
      return { ok: true as const, salvo, plano: conciliar(salvo.sheet, ficha, salvo.active, fila) }
    } catch (erro) {
      const { tipo, mensagem } = classificar(erro)
      return nao(tipo === 'temporaria' ? 'sem-conexao' : tipo, mensagem)
    }
  }

  // ---- Histórico

  function consultar(): Promise<boolean> {
    if (historicoAtual()) return Promise.resolve(true)
    return consulta ??= (async () => {
      historicoFalhou = false
      while (personagem && !historicoAtual() && !historicoFalhou) {
        const revisao = personagem.revision
        try {
          registros = await pedir<Registro[]>(base + '/actions')
          historicoDe = revisao
        } catch { historicoFalhou = true }
      }
      consulta = undefined
      publicar()
      return historicoAtual()
    })()
  }
  function consultarSePreciso() {
    // Na criação, uma consulta basta para saber se a ficha foi reaberta: as edições não mudam a resposta.
    if (!usos || !personagem || historicoAtual() || !(vendo || !personagem.active)) return
    void consultar()
    publicar()
  }

  // ---- Abrir e fechar

  async function carregar() {
    const minha = ++vez
    situacao = 'abrindo'; falha = undefined
    publicar()
    try {
      const [salvo, guardada] = await Promise.all([
        pedir<Character>(base),
        filaLida ? undefined : armazenamento.ler<Mudanca[]>(chave).catch(() => { semArmazenamento = true; return undefined }),
      ])
      if (minha !== vez) return
      if (!filaLida) {
        filaLida = true
        // A antiga rota /reopen não existe mais: um pedido guardado por uma versão anterior é descartado.
        fila = (guardada ?? []).filter(m => m.path !== '/reopen')
        if (guardada && fila.length !== guardada.length) guardar()
      }
      receber(salvo)
      ficha = fila.findLast(m => !!m.sheet)?.sheet ?? salvo.sheet
      situacao = 'salva'
      if (fila.length) void enviar()
      else consultarSePreciso()
    } catch (erro) {
      if (minha !== vez) return
      situacao = 'nao-abriu'; falha = classificar(erro)
    }
    publicar()
  }

  /** Começa a usar a ficha. Devolve como largá-la; largar envia o que falta e diz se ninguém mais a usa. */
  function abrir() {
    if (!usos++) {
      pararDeOuvir = aoReconectar(() => void enviar())
      // Reaberta com a fila ainda em memória: ela é mais nova que a resposta do servidor.
      if (fila.length) void enviar()
      else void carregar()
    }
    let aberta = true
    return async () => {
      if (!aberta) return !usos
      aberta = false
      if (--usos) return false
      vez++
      pararDeOuvir()
      rascunho = undefined; espera = {}
      publicar()
      await enviar()
      await gravacoes
      return !usos
    }
  }

  return {
    chave,
    abrir,
    assinar(ouvinte: () => void) { ouvintes.add(ouvinte); return () => { ouvintes.delete(ouvinte) } },
    estado: () => mostrado,

    /** Edição comum: aparece na hora e é enviada após uma pausa. */
    editar: (nova: Sheet) => enfileirar({ path: '', sheet: nova }),
    /** Ação que entra no histórico. Com edições na fila, vai logo depois delas. */
    agir: (nova: Sheet, acao: string, { conjuracao, secao }: { conjuracao?: Cast; secao?: SavedSection } = {}) =>
      enfileirar({ path: '/actions', sheet: nova, action: acao, cast: conjuracao, section: secao }),
    concluir: () => enfileirar({ path: '/complete' }),
    cancelarReabertura: () => enfileirar({ path: '/reopen/cancel' }),

    /**
     * Desfaz a última ação ainda desfazível, depois de salvar o que estiver na fila e conferir o
     * histórico. Para voltar várias, espere uma terminar e chame de novo.
     */
    async desfazer(confirmar: (acao: Registro) => boolean | Promise<boolean> = () => true): Promise<Resultado> {
      const nao = (motivo: Motivo, mensagem: string): Resultado => ({ ok: false, motivo, mensagem })
      if (desfazendo || !personagem || descartando || acaoNaFila()) return nao('ocupada', ocupada)
      desfazendo = true
      try {
        for (let aprovada = ''; ;) {
          if (!await esvaziar()) {
            return nao(situacao === 'conflito' || situacao === 'recusada' ? situacao : 'sem-conexao', falha?.mensagem ?? 'Sem conexão com o servidor.')
          }
          const consultando = consultar()
          publicar()
          if (!await consultando) return nao('sem-conexao', 'Não foi possível consultar o histórico. Tente de novo.')
          const alvo = registros.find(r => r.canUndo)
          if (!alvo) return nao('nada-a-desfazer', 'Nenhuma ação disponível para desfazer.')
          if (alvo.id !== aprovada && !await confirmar(alvo)) return nao('cancelada', '')
          aprovada = alvo.id
          // Algo pode ter mudado enquanto a pessoa respondia.
          if (!fila.length && historicoAtual()) return await enfileirar({ path: '/actions/' + alvo.id + '/undo' }).fim
        }
      } finally { desfazendo = false }
    },
    /** Mantém o histórico em dia enquanto está na tela. Devolve como parar. */
    verHistorico() {
      vendo++
      consultarSePreciso()
      let ativo = true
      return () => { if (ativo) { ativo = false; vendo-- } }
    },

    /** Painel em edição. Nada é gravado até `salvar`. */
    previa: {
      abrir(secao: SavedSection) { if (ficha) { rascunho = { secao, valores: ficha }; publicar() } },
      mudar(valores: Sheet) { if (rascunho) { rascunho = { secao: rascunho.secao, valores }; publicar() } },
      cancelar() { rascunho = undefined; publicar() },
      salvar(): Pedido {
        const atual = calcularPrevia()
        const pedido: Pedido = atual?.mudou
          ? enfileirar({ path: '/actions', sheet: atual.ficha, action: sectionNames[atual.secao], section: atual.secao })
          : { aceito: true, fim: pronto({ ok: true }) }
        if (pedido.aceito) { rascunho = undefined; publicar() }
        return pedido
      },
    },
    /** Guarda uma rolagem ou conjuração em andamento, para retomar em outra tela da ficha. */
    esperar(nome: string, proximo: (anterior: unknown) => unknown) {
      espera = { ...espera, [nome]: proximo(espera[nome]) }
      publicar()
    },

    esvaziar,
    /** Repete o que falhou, inclusive a abertura. No conflito não faz nada: use `manterMinha` ou `descartar`. */
    tentarDeNovo() {
      if (situacao === 'nao-abriu') void carregar()
      else {
        if (situacao === 'recusada') situacao = 'aguardando'
        void enviar()
      }
    },
    /** No conflito, lê a versão do servidor e diz o que muda. Não altera nada. */
    async comparar(): Promise<{ ok: true; comparacao: Comparacao } | Extract<Resultado, { ok: false }>> {
      const lida = await lerOutraVersao()
      return lida.ok ? { ok: true, comparacao: lida.plano } : lida
    },
    /**
     * No conflito, grava a versão deste aparelho sobre a do servidor. `confirmar` recebe o que será trocado, e sem
     * o sim nada muda. Até o servidor confirmar, a fila continua no aparelho. Se ele mudar de novo, volta o conflito.
     */
    async manterMinha(confirmar: (comparacao: Comparacao) => boolean | Promise<boolean>): Promise<Resultado> {
      const antes = fila
      const lida = await lerOutraVersao()
      if (!lida.ok) return lida
      const { salvo, plano } = lida
      if (!await confirmar(plano)) return { ok: false, motivo: 'cancelada', mensagem: '' }
      // Outra escolha pode ter sido feita enquanto a pessoa respondia.
      if (situacao !== 'conflito' || fila !== antes || descartando) return { ok: false, motivo: 'ocupada', mensagem: ocupada }
      avisarTodos({ ok: false, motivo: 'descartada', mensagem: 'A mudança foi refeita sobre a versão do servidor.' })
      fila = plano.envios.map((envio, i) => ({ ...envio, revision: salvo.revision + i, operationId: novoId() }))
      ficha = plano.resultado
      receber(salvo)
      situacao = 'salva'; falha = undefined
      const ultima = fila.at(-1)
      const fim = ultima ? new Promise<Resultado>(resolver => avisos.set(ultima.operationId, [resolver])) : pronto({ ok: true })
      guardar()
      if (ultima) void enviar()
      else publicar()
      return fim
    },
    /** Troca as mudanças locais pela versão do servidor. Se ela não puder ser lida, nada se perde. */
    async descartar(): Promise<Resultado> {
      if (descartando) return { ok: false, motivo: 'ocupada', mensagem: ocupada }
      descartando = true
      cancelarEspera()
      publicar()
      await envio
      try {
        const salvo = await pedir<Character>(base)
        avisarTodos({ ok: false, motivo: 'descartada', mensagem: 'As mudanças locais foram descartadas.' })
        fila = []
        rascunho = undefined
        guardar()
        await gravacoes
        receber(salvo)
        situacao = 'salva'; falha = undefined
        return { ok: true }
      } catch (erro) {
        const { tipo, mensagem } = classificar(erro)
        if (situacao === 'aguardando' && usos) agendar(5000)
        return { ok: false, motivo: tipo === 'temporaria' ? 'sem-conexao' : tipo, mensagem }
      } finally {
        descartando = false
        publicar()
        consultarSePreciso()
      }
    },
  }
}
