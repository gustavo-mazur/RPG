import type { FotoCracha, NomeAtributo, PropsAtributo } from '@rpg/ui/src/dossie'

// Imagens geradas aqui mesmo, sem retratar ninguém.
const svg = (corpo: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">${corpo}</svg>`)}`
const busto = (pele: string, cabelo: string, roupa: string, fundo: string) => svg(`${fundo}
  <path d="M70 600Q80 455 225 430H375Q520 455 530 600Z" fill="${roupa}"/><path d="M245 350H355V440Q300 490 245 440Z" fill="${pele}"/>
  <path d="M190 230Q190 110 300 110T410 230Q410 390 300 400Q190 390 190 230Z" fill="${pele}"/>
  <path d="M175 260Q150 80 300 75T425 260Q400 180 300 175T175 260Z" fill="${cabelo}"/>
  <path d="M235 250h45M320 250h45" stroke="${cabelo}" stroke-width="12"/><circle cx="258" cy="272" r="9"/><circle cx="342" cy="272" r="9"/><path d="M265 340h70" stroke="#7a3b30" stroke-width="10"/>`)
const folhas = Array.from({ length: 60 }, (_, i) => `<circle cx="${i * 173 % 600}" cy="${i * 97 % 600}" r="${30 + i % 4 * 9}" fill="${['#456b2f', '#6d8f3c', '#c9507d', '#2f4d28'][i % 4]}"/>`).join('')

export const FOTOS = {
  comum: { src: busto('#a9714f', '#1d1614', '#2f4a42', `<path fill="#567" d="M0 0H600V600H0Z"/>${folhas}`), alt: 'Desenho de uma pessoa diante de folhas', enquadramento: { x: 50, y: 32 } },
  clara: { src: busto('#e9c9b4', '#c9a56a', '#f2f2ee', '<path fill="#fff" d="M0 0H600V600H0Z"/>'), alt: 'Desenho de uma pessoa em fundo branco', enquadramento: { x: 50, y: 32 } },
  ilustracao: { src: svg('<path fill="#f0c36a" d="M0 0H600V600H0Z"/><circle cx="430" cy="150" r="80" fill="#fff2cf"/><path d="M0 420L170 200L290 350L400 230L600 440V600H0Z" fill="#3d3357"/><path d="M0 500L200 380L380 500L600 420V600H0Z" fill="#1d1a2e"/>'), alt: 'Ilustração de montanhas ao entardecer' },
  zoom: { src: busto('#a9714f', '#1d1614', '#2f4a42', `<path fill="#567" d="M0 0H600V600H0Z"/>${folhas}`), alt: 'A mesma pessoa, de perto', enquadramento: { x: 50, y: 44, zoom: 1.8 } },
} satisfies Record<string, FotoCracha>

type Atr = Pick<PropsAtributo, 'atributo' | 'valor' | 'dado'>
const lista = (v: readonly [NomeAtributo, number, Atr['dado']][]): Atr[] => v.map(([atributo, valor, dado]) => ({ atributo, valor, dado }))

/** Fichas inventadas para três níveis. Os totais seguem as contas das regras, já prontas. */
export const NIVEIS = [
  { nivel: 1, nome: 'Nivaldo Epaminondas', defesa: 16, pv: 17, pe: 6, limite: 3, atributos: lista([['forca', 2, 4], ['destreza', 1, null], ['vigor', 3, 6], ['cognicao', 1, null], ['brio', 2, 4], ['ser', 2, 4]]) },
  { nivel: 5, nome: 'Ana Sá', defesa: 19, pv: 41, pe: 20, limite: 5, atributos: lista([['forca', 2, 4], ['destreza', 4, 8], ['vigor', 3, 6], ['cognicao', 1, null], ['brio', 2, 4], ['ser', 3, 6]]) },
  { nivel: 10, nome: 'Maximiliana Vasconcelos de Albuquerque', defesa: 24, pv: 97, pe: 57, limite: 8, atributos: lista([['forca', 6, 12], ['destreza', 4, 8], ['vigor', 5, 10], ['cognicao', 3, 6], ['brio', 4, 8], ['ser', 5, 10]]) },
]
