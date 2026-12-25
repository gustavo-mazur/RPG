import { SEM_CUSTO } from './arcos'
import type { NomeNaipe } from './naipes'

export type Desfecho = 'sucesso' | 'falha' | 'interrupcao'
export const DESFECHOS = [{ id: 'sucesso', nome: 'Sucesso' }, { id: 'falha', nome: 'Falha' }, { id: 'interrupcao', nome: 'Interrupção' }] as const
export const CARIMBOS: Record<Desfecho, string> = { sucesso: 'Conjurou', falha: 'Falhou', interrupcao: 'Interrompida' }

const juntar = (partes: (string | false | undefined)[]) => partes.filter(Boolean).join(', ')
const custoLido = (custo: number | null) => custo === null ? SEM_CUSTO.toLowerCase() : `${custo} PE`

// Nomes lidos por leitor de tela. Começam pelo texto visível, para o comando de voz funcionar.
export const descreverManifestacao = ({ nome, frase, campos, custo, usada, falta }: {
  nome: string; frase?: string; campos: readonly { rotulo: string; valor: string }[]; custo: number | null; usada: boolean; falta?: string
}) => juntar([nome, frase?.replace(/\.$/, ''), ...campos.map(c => `${c.rotulo} ${c.valor}`), custoLido(custo), usada && 'usada', falta])

export const NOMES_NAIPE: Record<NomeNaipe, string> = { espadas: 'Espadas', copas: 'Copas', paus: 'Paus', ouros: 'Ouros' }
export const descreverCarta = ({ nome, custo, naipe, texto, usada, conhecida }: {
  nome: string; custo: number | null; naipe: NomeNaipe; texto?: string; usada: boolean; conhecida: boolean
}) => juntar([nome, custoLido(custo), NOMES_NAIPE[naipe], texto?.replace(/\.$/, ''), usada && 'usada', !conhecida && 'não conhecida'])

/** Encaixe do cursor no trilho da ficha, de cima para baixo. */
export function etapaDe({ laudo, falta, carimbo, cartas }: { laudo: boolean; falta: boolean; carimbo: boolean; cartas: number }): 0 | 1 | 2 | 3 {
  if (laudo) return 1
  if (falta) return 3
  if (carimbo) return 2
  return cartas > 0 ? 1 : 0
}
