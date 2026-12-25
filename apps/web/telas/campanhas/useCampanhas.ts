'use client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useConta } from '../../app/_rotas/conta'
import { useIr } from '../../app/_rotas/Ir'
import { listarCampanhas, sairDaCampanha, type CampanhaDaLista } from '../../rede/campanhas'
import { pastas } from '../../traducao/campanhas'
import { avisoDaTela, contar, useAcao } from '../moldura'

/** Dados e ações da lista de campanhas. Criar e entrar ficam nas próprias peças. */
export function useCampanhas() {
  const conta = useConta()
  const consultas = useQueryClient()
  const ir = useIr()
  const chave = ['campanhas', conta.id]
  const lista = useQuery({ queryKey: chave, queryFn: listarCampanhas, select: pastas })
  const saida = useAcao()

  const mestre = lista.data?.filter(p => p.tipo === 'mestre').length ?? 0, todas = lista.data?.length ?? 0
  return {
    lista,
    resumo: contar([mestre, 'como mestre', 'como mestre'], [todas - mestre, 'como jogador', 'como jogador']),
    aviso: avisoDaTela(saida, lista),
    abrir: (id: string) => ir({ tela: 'campanha', id }),
    /** Já confirmado, e a pasta já saiu da vista: ela só volta se o servidor recusar. */
    sair: (id: string) => void saida.fazer('Saindo da campanha…', async () => {
      const antes = consultas.getQueryData<CampanhaDaLista[]>(chave)
      consultas.setQueryData<CampanhaDaLista[]>(chave, antes?.filter(c => c.id !== id))
      try { await sairDaCampanha(id) } catch (falha) {
        consultas.setQueryData(chave, antes)
        throw falha
      }
    }),
  }
}
