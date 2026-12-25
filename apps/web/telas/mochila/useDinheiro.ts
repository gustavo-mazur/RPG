'use client'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { MovimentoDeDinheiro, RascunhoDeMovimento } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirExtrato } from '../../rede/personagens'
import { acaoDoMovimento, movimentar, recibo } from '../../traducao/mochila'
import { useAgir } from './useAgir'

const NA_CAIXA = 'mochila:dinheiro'
const VAZIO: RascunhoDeMovimento = { tipo: 'saida', valor: '', motivo: '' }

/** O saldo, o que está escrito na caixa e o extrato do servidor, pedido só com o popup aberto. */
export function useDinheiro(aberto: boolean) {
  const { sessao, estado } = useFichaAberta()
  const agir = useAgir()
  const { id, revision } = estado.personagem!
  // Cada gravação confirmada pode ter mexido no dinheiro, inclusive um Desfazer.
  const extrato = useQuery({ queryKey: ['extrato', id, revision], queryFn: () => abrirExtrato(id), enabled: aberto, placeholderData: keepPreviousData, select: recibo })
  const rascunho = estado.espera[NA_CAIXA] as RascunhoDeMovimento | undefined ?? VAZIO
  const escrever = (r: RascunhoDeMovimento) => sessao.esperar(NA_CAIXA, () => r)
  return {
    saldo: estado.ficha!.money, rascunho, escrever,
    lancamentos: extrato.data ?? [], falhou: extrato.isError, tentar: () => void extrato.refetch(),
    async confirmar(m: MovimentoDeDinheiro) {
      const escrito = rascunho
      const feito = await agir(acaoDoMovimento(m), s => ({ money: movimentar(s, m).ficha.money }))
      if (!feito.aceito) return
      escrever({ ...VAZIO, tipo: m.tipo })
      const r = await feito.fim
      // Não ficou no servidor: o que foi escrito volta, se a caixa continua vazia.
      if (!r.ok && (r.motivo === 'recusada' || r.motivo === 'conflito')) sessao.esperar(NA_CAIXA, agora => {
        const atual = agora as RascunhoDeMovimento | undefined
        return atual?.valor || atual?.motivo ? atual : escrito
      })
    },
  }
}
