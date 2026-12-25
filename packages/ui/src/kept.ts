import { createContext, useContext } from 'react'
import type { Section } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'

// Estado de ações em andamento (rolagem, conjuração, ajuste de recurso). Vive na sessão da ficha
// (apps/web/ficha) para sobreviver à troca de seção e entre os layouts de celular e computador.
export type Kept = { all: Record<string,unknown>, set: (key:string, next:(previous:unknown)=>unknown) => void }
/** Painel em edição. A sessão guarda o rascunho e recalcula a prévia; nada é gravado até `salvar`. */
export type Previa = {
  atual?: { secao: Section, ficha: Sheet, mudou: boolean }
  abrir: (secao:Section) => void
  mudar: (valores:Sheet) => void
  cancelar: () => void
  /** Devolve false quando a mudança não pôde entrar na fila de salvamento. */
  salvar: () => boolean
}
/** O que a ficha recebe da sessão. Na leitura (link e mestre) não há sessão. */
export type SessaoDaTela = {
  espera: Kept
  previa: Previa
  /** O histórico ou o Desfazer está visível e precisa estar em dia. */
  onHistorico: (visivel:boolean) => void
}

export const KeptContext = createContext<Kept>({all:{},set:()=>{}})

export function useKept<T>(key:string, initial:T):[T,(next:T|((previous:T)=>T))=>void]{
  const {all,set}=useContext(KeptContext)
  const value=all[key]===undefined?initial:all[key] as T
  return [value, next=>set(key, previous=>typeof next==='function'
    ?(next as (p:T)=>T)(previous===undefined?initial:previous as T)
    :next)]
}

// A ação aberta na Mesa, identificada por texto: test:<perícia>, attack:<item>, cast:<técnica>,
// ability:<posição>:<habilidade>.
export type Table = {
  action?: string
  /** Abre na Mesa e leva o foco até ela. */
  open: (key:string) => void
  /** Só registra qual é a ação em andamento (usado pelos painéis do celular). */
  touch: (key:string) => void
  close: () => void
}
export const TableContext = createContext<Table>({open:()=>{},touch:()=>{},close:()=>{}})
export const useTable = () => useContext(TableContext)
