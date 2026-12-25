'use client'
import { Botao } from '@rpg/ui/src/dossie'
import type { SaveState } from '../../app/autosave'
import type { PropsAviso } from '../moldura'

/** A situação de um texto que se salva sozinho. Curta: no celular ela divide a linha com a data. */
export const SITUACAO: Record<SaveState, string> = {
  salvo: 'Texto salvo', salvando: 'Gravando o texto…', aguardando: 'Só neste aparelho',
  conflito: 'Não salvou', recusado: 'Não salvou',
}

type Texto = { state: SaveState; falha?: string; /** "A nota “Setor 4”" ou "O Perfil". */ nome: string; conteudo: string }
type Acoes = { avisar: (texto: string) => void; usarSalvo: () => void; aoTentar: () => void }

/** Recusa ou conflito de um texto, com as saídas. Nulo quando não há o que resolver. */
export function avisoDoTexto({ state, falha, nome, conteudo }: Texto, { avisar, usarSalvo, aoTentar }: Acoes): PropsAviso | null {
  if (state !== 'conflito' && state !== 'recusado') return null
  const copiar = <Botao tipo="pequeno" onClick={() => {
    navigator.clipboard.writeText(conteudo).then(() => avisar('Texto copiado.'), () => avisar('Não copiou. Selecione o texto e copie.'))
  }}>Copiar meu texto</Botao>
  return state === 'recusado'
    ? { texto: `${nome} não salvou. ${falha ?? ''}`, aoTentar, acoes: copiar }
    : { texto: `${nome} mudou em outro aparelho.`, acoes: <>{copiar}<Botao tipo="pequeno" onClick={usarSalvo}>Usar o salvo</Botao></> }
}
