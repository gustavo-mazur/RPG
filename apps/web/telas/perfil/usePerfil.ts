'use client'
import { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { DadosCredencial, Enquadramento } from '@rpg/ui/src/dossie'
import { useAutosave } from '../../app/autosave'
import { ApiError } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil, removerImagem, salvarPerfil, type Perfil } from '../../rede/perfil'
import { credencial, fotoInteira, mudarCredencial } from '../../traducao/identidade'
import { useAcao, type PropsAviso } from '../moldura'
import { avisoDoTexto, SITUACAO } from '../ficha/AvisoDoTexto'
import { useTelaDaFicha } from '../ficha/contexto'
import { enquadrarImagem, trocarImagem } from './imagem'

export const chaveDoPerfil = (id: string) => ['perfil', id]

/** A credencial aberta. Identificação vai para a ficha; descrição e história se salvam à parte; a imagem, na hora. */
export function usePerfil(perfil: Perfil) {
  const { id, sessao, estado } = useFichaAberta()
  const { perguntar, avisar } = useTelaDaFicha()
  const conta = useConta()
  const consultas = useQueryClient()
  const [editando, editar] = useState(false)
  const imagem = useAcao()
  const guardar = (mudanca: Partial<Perfil>) => consultas.setQueryData<Perfil>(chaveDoPerfil(id), antes => antes && { ...antes, ...mudanca })

  const { description, history, revision } = perfil
  const salvo = useMemo(() => ({ description, history, revision }), [description, history, revision])
  // A mesma chave do site antigo: os rascunhos guardados no aparelho continuam valendo.
  const texto = useAutosave<Pick<Perfil, 'description' | 'history'>>({
    key: `texto:${conta.id}:${id}:perfil`, saved: salvo,
    send: async (valor, revision) => {
      try {
        const novo = await salvarPerfil(id, { ...valor, revision })
        guardar(novo)
        return novo
      } catch (falha) {
        if (falha instanceof ApiError && falha.status === 409) void consultas.invalidateQueries({ queryKey: chaveDoPerfil(id) })
        throw falha
      }
    },
  })

  const ficha = estado.ficha!
  const aviso: PropsAviso | null = imagem.erro ? { texto: imagem.erro, aoFechar: imagem.limpar }
    : avisoDoTexto({ state: texto.state, falha: texto.failure, nome: 'O texto do Perfil', conteudo: texto.value.description + '\n\n' + texto.value.history }, {
      // Escrever de novo o mesmo valor agenda outro envio.
      avisar, aoTentar: () => texto.set({}),
      usarSalvo: () => void consultas.fetchQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id) })
        .then(lido => { texto.server(lido); texto.reload() }, () => avisar('Sem conexão. O seu texto continua aqui.')),
    })

  return {
    aviso,
    trocarImagem: (arquivo: File) => void imagem.fazer('Preparando a imagem…', async () => { guardar({ portrait: await trocarImagem(id, arquivo) }) }),
    credencial: {
      ...credencial(ficha, texto.value),
      foto: fotoInteira(id, perfil.portrait, ficha.name),
      editando, aoEditar: editar,
      situacao: imagem.ocupado || SITUACAO[texto.state],
      aoMudar: (campo: keyof DadosCredencial, valor: string) => {
        const mudanca = mudarCredencial(campo, valor)
        if ('perfil' in mudanca) return texto.set(mudanca.perfil)
        const pedido = sessao.editar({ ...sessao.estado().ficha!, ...mudanca.ficha })
        avisar(pedido.aceito ? '' : pedido.mensagem ?? '')
      },
      aoEnquadrar: (enquadramento: Enquadramento) => {
        const versao = perfil.portrait?.version
        if (versao) void imagem.fazer('Ajustando a imagem…', async () => { guardar({ portrait: await enquadrarImagem(id, versao, enquadramento) }) })
      },
      aoRemoverFoto: () => void perguntar({ titulo: 'Remover a imagem?', texto: 'Ela sai do Perfil, da lista e da campanha.', sim: 'Remover', perde: true }).then(sim => {
        if (sim) void imagem.fazer('Removendo a imagem…', async () => { await removerImagem(id); guardar({ portrait: null }) })
      }),
    },
  }
}
