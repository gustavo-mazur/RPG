import type { PropsPericia } from '@rpg/ui/src/dossie'

/** Dados inventados. Existem só na galeria. */
export type Exemplo = Pick<PropsPericia, 'nome' | 'atributo' | 'grau' | 'dados' | 'ajuste'>
export const PERICIAS: Exemplo[] = [
  { nome: 'Luta', atributo: 'For', grau: 2, dados: [4, 6, 4] },
  { nome: 'Resistência', atributo: 'Vig', grau: 2, dados: [4, 6, 6] },
  { nome: 'Reflexos', atributo: 'Des', grau: 1, dados: [4, 4] },
  { nome: 'Percepção', atributo: 'Brio', grau: 1, dados: [4, 4, 4], ajuste: -2 },
  { nome: 'Determinação', atributo: 'Brio', grau: 1, dados: [4, 4, 4] },
  { nome: 'Conjuração', atributo: 'Ser', grau: 1, dados: [4, 4, 4] },
  { nome: 'Misticismo', atributo: 'Ser', grau: 1, dados: [4, 4, 4] },
  { nome: 'Atletismo', atributo: 'For', grau: 1, dados: [4, 4, 4] },
]
/** Um caso para cada quantidade de dados, passando pelos graus e pelos seis tipos de dado. */
export const LIMITES: Exemplo[] = [
  { nome: 'Pilotagem', atributo: 'Des', grau: 0, dados: [] },
  { nome: 'Medicina', atributo: 'Cog', grau: 0, dados: [4] },
  { nome: 'Furtividade', atributo: 'Des', grau: 3, dados: [6, 6] },
  { nome: 'Tática', atributo: 'Cog', grau: 4, dados: [6, 8, 6], ajuste: 1 },
  { nome: 'Investigação', atributo: 'Cog', grau: 7, dados: [10, 10, 8, 4], ajuste: 2 },
  { nome: 'Prestidigitação', atributo: 'Des', grau: 8, dados: [10, 12, 8, 6, 20], ajuste: -2 },
]
