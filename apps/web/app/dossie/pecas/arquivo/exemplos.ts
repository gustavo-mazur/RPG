import type { PersonagemDoArquivo, RascunhoDoArquivo } from '@rpg/ui/src/dossie/arquivo'
import { FOTOS } from '../../exemplosIdentidade'

export const ETAPAS = ['Perfil', 'Atributos e aspectos', 'Perícias', 'Habilidades', 'Essência e cartas', 'Equipamentos', 'Revisão']

const aspectos = ([combate, defesa, criacao, introspeccao, manipulacao, adaptacao]: number[]): PersonagemDoArquivo['aspectos'] => ({ combate, defesa, criacao, introspeccao, manipulacao, adaptacao })
const r = (valor: number, maximo: number) => ({ valor, maximo })
const ficha = (id: string, nome: string, nivel: number, extra: Partial<PersonagemDoArquivo> = {}): PersonagemDoArquivo => ({
  id, nome, nivel, aspectos: aspectos([1, 2, 0, 2, 0, 0]), pv: r(17, 17), pe: r(6, 6), sobrecarga: r(0, 3), ...extra,
})

export const PERSONAGENS: PersonagemDoArquivo[] = [
  ficha('nivaldo', 'Nivaldo Epaminondas', 1, { foto: FOTOS.clara, pv: r(12, 17), pe: r(4, 6), sobrecarga: r(1, 3) }),
  ficha('olga', 'Olga Tremembé', 5, { foto: FOTOS.comum, patente: 'Veterana', aspectos: aspectos([3, 1, 0, 1, 2, 2]), limiteAspecto: 3, pv: r(33, 41), pe: r(20, 20), sobrecarga: r(2, 5) }),
  ficha('plinio', 'Plínio Sá', 1, { foto: FOTOS.ilustracao, aspectos: aspectos([0, 0, 2, 2, 1, 0]) }),
  ficha('irene', 'Irene Salgado', 1),
]
const NOMES = ['Tomé Quadros', 'Dalva Reis', 'Maria Antônia das Neves Cavalcanti de Albuquerque e Sá', 'Ivo Pestana', 'Zeca Fontes', 'Bento Aragão', 'Nina Valadares', 'Helena Prado']
export const MUITOS = [...PERSONAGENS, ...NOMES.map((n, i) => ficha(`m${i}`, n, 1 + i % 4, { foto: i % 2 ? FOTOS.zoom : null }))]
export const ENORME = ficha('enorme', 'Maria Antônia das Neves Cavalcanti de Albuquerque e Sá', 10, {
  patente: 'Veterana', esquadrao: 'Esquadrão de Contenção do Décimo Terceiro Andar', campanha: 'O Décimo Terceiro Andar',
  aspectos: aspectos([5, 4, 3, 5, 4, 2]), limiteAspecto: 5, pv: r(97, 112), pe: r(57, 64), sobrecarga: r(8, 8),
})
export const RASCUNHOS: RascunhoDoArquivo[] = [{ id: 'r1', nome: 'Samira Duque', etapa: 3 }, { id: 'r2', nome: '', etapa: 1 }]
