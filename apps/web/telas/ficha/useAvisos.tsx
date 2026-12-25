'use client'
import { useState } from 'react'
import { Botao, textoPendentes } from '@rpg/ui/src/dossie'
import type { Aba } from '../../app/_rotas/enderecos'
import { useFichaAberta } from '../../app/_rotas/ficha'
import type { PropsAviso } from '../moldura'
import { baixarFicha } from './baixar'
import { edicoesAbertas } from './edicoes'
import type { Perguntar } from './usePergunta'

/** O que a ficha tem a dizer ao lado do título, do mais urgente para o menos. A criação não tem `abas`. */
export function useAvisos(perguntar: Perguntar, abas?: { aba: Aba; irPara: (aba: Aba) => void }) {
  const { sessao, estado } = useFichaAberta()
  const { situacao, falha, ficha, pendentes, semArmazenamento } = estado
  const [recado, avisar] = useState('')
  // Cada nova tentativa passa por "salvando": o aviso fica até uma dar certo.
  const [semRede, marcar] = useState(false)
  const caiu = situacao === 'aguardando' || (semRede && situacao === 'salvando')
  if (caiu !== semRede) marcar(caiu)

  const largar = async () => {
    if (!await perguntar({
      titulo: 'Usar a do servidor?', sim: 'Usar a do servidor', nao: 'Voltar', perde: true,
      texto: <><p>As mudanças deste aparelho que não foram salvas serão perdidas.</p>
        {ficha && <Botao tipo="pequeno" onClick={() => baixarFicha(ficha, 'aparelho')}>Baixar a minha</Botao>}</>,
    })) return
    const resultado = await sessao.descartar()
    if (!resultado.ok) avisar(resultado.mensagem)
  }
  const outra = abas && edicoesAbertas(estado).find(e => e.aba !== abas.aba)
  const aviso: PropsAviso | null =
    recado ? { texto: recado, aoFechar: () => avisar('') }
      : situacao === 'recusada' ? {
        texto: 'Não salvou. ' + (falha?.mensagem ?? ''), aoTentar: sessao.tentarDeNovo,
        acoes: <Botao tipo="pequeno" onClick={() => void largar()}>Usar a do servidor</Botao>,
      }
      : caiu ? {
        texto: `${falha?.codigo ? falha.mensagem : 'Sem conexão.'} ${textoPendentes(pendentes)}, ${semArmazenamento ? 'só nesta página: não a feche.' : 'no aparelho.'}`,
        aoTentar: sessao.tentarDeNovo,
      }
      : semArmazenamento ? { texto: 'Este aparelho não guarda as mudanças. Espere salvar antes de sair.' }
      : outra ? {
        texto: `Há uma edição sem salvar em ${outra.nome}.`, acoes: <Botao tipo="pequeno" onClick={() => abas.irPara(outra.aba)}>Ver</Botao>,
      }
      : null
  return { aviso, avisar }
}
