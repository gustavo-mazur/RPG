'use client'
import { prepareRoll, resetRoll, toggleDie, type RollOptions, type RollState, type RollTest } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { andamentoAtual, cair, dadosNaMesa, digitar, jogadaPreparada, jogar, porNaMesa, prontos, recomecar, trocarDado, type Andamento } from './andamento'
import { useNoConjunto } from './campanha'
import { usadaEmOutro, ultimoUso } from './forcar'
import type { PedidoDeRolagem } from './pedido'
import { sortear, sortearTodos } from './sorteio'
import { useMesa } from './useMesa'

/** Um teste com os dados na mesa: o de perícia, o de ataque e o da conjuração. Nada aqui muda a ficha. */
export function useTeste(s: Sheet, { chave, teste, titulo, pedido }: { chave: string; teste: RollTest; titulo: string; pedido: PedidoDeRolagem }) {
  const { sessao, estado } = useFichaAberta()
  const conjunta = useNoConjunto(pedido), pronto = !!conjunta?.pronto
  const guardado = andamentoAtual(teste, estado.espera[chave])
  // Quem está pronto não vê os dados de antes, que pareceriam o resultado. Ao voltar a preparar, eles reaparecem.
  const andamento = pronto ? { ...guardado, digitando: null, rolagem: resetRoll(guardado.rolagem, guardado.rolagem.shape) } : guardado
  // Forçar Limites vale uma vez por rodada (p. 33), contando o teste que ainda está na mesa.
  const forcado = usadaEmOutro(estado.espera, chave) ? { round: s.round, overload: s.overload } : ultimoUso(estado.espera)
  const r = prepareRoll(s, teste, andamento.rolagem, forcado)
  const faces = r.plan.dice.map(d => d.faces)
  const dados = dadosNaMesa(r)
  const { mesa, rolando, so, correr } = useMesa({ vez: andamento.vez, dados })
  const digitando = andamento.digitando?.valores.length === faces.length ? andamento.digitando : null
  const rolou = r.values.length > 0
  const mudar = (como: (a: Andamento) => Andamento) => sessao.esperar(chave, a => como(andamentoAtual(teste, a)))

  return {
    /** O que os outros da campanha veem. */
    jogada: { chave, titulo, dados, total: r.total, rolando, so, conjunta: andamento.conjunta },
    /** Nulo fora do teste do chamado. */
    conjunta,
    /** Há dados jogados, mesmo os que quem está pronto não vê. */
    jogado: pronto ? guardado.rolagem.values.length > 0 : rolou,
    /** Sorteia, ou usa os digitados, e espera os outros. A mesa e os custos ficam como estão. */
    aprontar() {
      const valores = digitando ? prontos(digitando.valores, faces) : sortearTodos(faces)
      if (!conjunta || conjunta.parado || rolando || !valores) return
      const { andamento: preparado, ...feita } = jogadaPreparada(s, teste, andamento, r, valores, !!digitando)
      conjunta.aprontar({ chave, titulo, ...feita }, queda => mudar(a => cair(a, preparado, queda)))
    },
    andamento, r, mesa, rolando, so, rolou, digitando, mudar,
    /** Com dados na mesa, as opções não mudam: a rolagem já feita se perderia. */
    travado: rolou || rolando || !!digitando || !!conjunta?.parado,
    opcoes: (mudanca: Partial<RollState>) => mudar(a => recomecar(a, r, mudanca)),
    regras: (mudanca: RollOptions) => mudar(a => recomecar(a, r, { opts: { ...a.rolagem.opts, ...mudanca } })),
    alvo: (target: number | null) => mudar(a => ({ ...a, rolagem: { ...a.rolagem, target } })),
    rolar() { if (correr()) mudar(a => jogar(a, r, sortearTodos(faces), false)) },
    rerrolar(i: number) {
      if (rolando) return
      if (andamento.rolagem.physical) mudar(a => digitar(a, r, i))
      else if (correr(i)) mudar(a => trocarDado(a, r, i, sortear(faces[i])))
    },
    trocar: (i: number) => mudar(a => ({ ...a, rolagem: { ...a.rolagem, locked: toggleDie(r, i) } })),
    descartar: () => mudar(a => recomecar(a, r)),
    digitar: () => mudar(a => digitar(a, r)),
    escrever: (i: number, valor: number | null) => mudar(a => a.digitando ? { ...a, digitando: { ...a.digitando, valores: a.digitando.valores.map((v, k) => k === i ? valor : v) } } : a),
    pararDeDigitar: () => mudar(a => ({ ...a, digitando: null })),
    digitados: !!digitando && !!prontos(digitando.valores, faces),
    usarDigitados() { if (digitando && prontos(digitando.valores, faces) && correr(digitando.so)) mudar(a => porNaMesa(a, r)) },
  }
}
export type Teste = ReturnType<typeof useTeste>
