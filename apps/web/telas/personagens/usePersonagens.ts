'use client'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useConta } from '../../app/_rotas/conta'
import { criarPersonagem, duplicarPersonagem, excluirPersonagem, listarPersonagens, type PersonagemDaLista } from '../../rede/personagens'
import { arquivo } from '../../traducao/personagens'
import { avisoDaTela, contar, useAcao } from '../moldura'

/** Dados e ações da tela Personagens, já no formato da gaveta. */
export function usePersonagens() {
  const conta = useConta()
  const consultas = useQueryClient()
  const chave = ['personagens', conta.id]
  const lista = useQuery({ queryKey: chave, queryFn: listarPersonagens, select: arquivo })
  const { fazer, ocupado, ...acao } = useAcao()
  const [aberta, marcar] = useState<string>()

  const { personagens = [], rascunhos = [] } = lista.data ?? {}
  const pronta = (id: string) => ({ tela: 'ficha', id }) as const
  const naEtapa = (id: string, etapa = 1) => ({ tela: 'ficha', id, etapa }) as const
  const etapaDe = (id: string) => rascunhos.find(r => r.id === id)?.etapa
  return {
    lista,
    ocupado: ocupado || undefined,
    /** A ficha que está abrindo; nenhuma quando a ação termina ou falha. */
    abrindo: ocupado ? aberta : undefined,
    resumo: contar([personagens.length, 'em jogo', 'em jogo'], [rascunhos.length, 'rascunho', 'rascunhos']),
    aviso: avisoDaTela(acao, lista),
    abrir: (id: string) => { marcar(id); void fazer('Abrindo a ficha…', async () => pronta(id)) },
    /** O rascunho abre na etapa em que a pessoa parou. */
    continuar: (id: string) => void fazer('Abrindo o rascunho…', async () => naEtapa(id, etapaDe(id))),
    criar: () => void fazer('Criando o personagem…', async () => naEtapa((await criarPersonagem()).id)),
    /** A cópia abre em seguida. */
    duplicar: (id: string) => void fazer('Duplicando a ficha…', async () => {
      const copia = await duplicarPersonagem(id)
      return copia.active ? pronta(copia.id) : naEtapa(copia.id, etapaDe(id))
    }),
    excluir: (id: string) => void fazer('Excluindo a ficha…', async () => {
      await excluirPersonagem(id)
      // A gaveta tritura o crachá quando ele sai da lista.
      consultas.setQueryData<PersonagemDaLista[]>(chave, antes => antes?.filter(f => f.id !== id))
    }),
  }
}
