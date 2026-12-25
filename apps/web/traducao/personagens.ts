import { aspectLimit } from '@rpg/rules'
import type { PersonagemDoArquivo, PropsGavetaDePersonagens, RascunhoDoArquivo } from '@rpg/ui/src/dossie'
import type { LinkDeLeitura, PersonagemDaLista } from '../rede/personagens'
import { valoresDosAspectos } from './atributos'
import { medidores } from './combate'
import { NOMES_DAS_ETAPAS } from './pendencias'
import { fotoPequena, ouNada } from './texto'

const recurso = ({ valor, maximo }: { valor: number; maximo: number }) => ({ valor, maximo })
const emJogo = ({ id, sheet: s, portrait, campaign }: PersonagemDaLista): PersonagemDoArquivo => {
  const { pv, pe, sobrecarga } = medidores(s)
  return {
    id, nome: s.name, patente: ouNada(s.rank), nivel: s.level, esquadrao: ouNada(s.squad), campanha: campaign?.name,
    foto: fotoPequena(id, portrait, s.name), aspectos: valoresDosAspectos(s), limiteAspecto: aspectLimit,
    pv: recurso(pv), pe: recurso(pe), sobrecarga: recurso(sobrecarga),
  }
}
const rascunho = ({ id, sheet, step, campaign }: PersonagemDaLista): RascunhoDoArquivo =>
  ({ id, nome: sheet.name, etapa: step, campanha: campaign?.name })

/** A gaveta do arquivo: fichas em jogo de um lado, rascunhos do outro, na ordem da API. */
export const arquivo = (lista: readonly PersonagemDaLista[]): Pick<PropsGavetaDePersonagens, 'personagens' | 'rascunhos' | 'etapas'> => ({
  personagens: lista.filter(p => p.active).map(emJogo), rascunhos: lista.filter(p => !p.active).map(rascunho), etapas: NOMES_DAS_ETAPAS,
})
export const chaves = (links: readonly LinkDeLeitura[]) => links.map(l => ({ id: l.id, criadoEm: l.createdAt }))
