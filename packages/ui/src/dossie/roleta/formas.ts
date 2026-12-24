// Geometria da roleta, folha 21. Tudo numa caixa de 1000 × 1000 com o centro em (500, 500); 10 unidades = 1cqw.
import { recortar } from '../moldura/contorno'
import { folhaForte, metalForte, poco } from '../moldura/nanquim'
import { desenhar } from '../moldura/Moldura'

export type Anel = 'forma' | 'efeito'
/** Raio do centro dos itens e o maior disco de cada anel. */
export const RAIO = { forma: 150, efeito: 330 } as const
const MAIOR = { forma: 134, efeito: 160 } as const
/** Raio do sinal no meio, que não arrasta. */
export const MIOLO = 82

/** Muitos efeitos empurram o anel um pouco para fora, para o disco não ficar miúdo. */
export const raioDe = (anel: Anel, n: number) => anel === 'efeito' && n > 12 ? 348 : RAIO[anel]
/** Diâmetro do disco: o que cabe entre dois vizinhos, até o tamanho da folha. */
export const discoDe = (anel: Anel, n: number) =>
  Math.min(MAIOR[anel], n < 2 ? MAIOR[anel] : Math.floor(2 * raioDe(anel, n) * Math.sin(Math.PI / n)) - 8)

/** Diferença entre dois ângulos pelo caminho mais curto, de -180 a 180. */
export const curto = (graus: number) => ((graus + 180) % 360 + 360) % 360 - 180
/** Quanto o anel gira para levar o item `indice` ao ponteiro. */
export const giroPara = (indice: number, total: number) => indice <= 0 ? 0 : -indice * 360 / total
/** Item conhecido que ficou mais perto do ponteiro depois de arrastar. Vaga não se escolhe. */
export function maisPerto(giro: number, total: number, conhecidos: number) {
  let melhor = -1, menor = Infinity
  for (let i = 0; i < conhecidos; i++) {
    const d = Math.abs(curto(giro + i * 360 / total))
    if (d < menor) { menor = d; melhor = i }
  }
  return melhor
}
/** Vizinho na lista, dando a volta. Sem escolha, começa pela ponta. */
export const vizinho = (indice: number, passo: 1 | -1, total: number) =>
  indice < 0 ? (passo > 0 ? 0 : total - 1) : (indice + passo + total) % total

const ponto = (r: number, graus: number, dy = 0) => {
  const a = graus * Math.PI / 180
  return `${+(500 + r * Math.sin(a)).toFixed(1)} ${+(500 + dy - r * Math.cos(a)).toFixed(1)}`
}
/** O nome cabe no disco com 12 px? Conta na roda de 500 px (1 unidade = 0,5 px; letra condensada de 4,7 px). */
export const cabeNoDisco = (nomes: readonly string[], disco: number) => nomes.every(n => n.length * 4.7 <= disco / 2 * .92)

/** Aro dentado: 24 dentes largos separados por vãos estreitos. */
const dentes = (pe: number, topo: number, raiz: number, ponta: number) => `M${Array.from({ length: 24 }, (_, i) => {
  const a = i * 15 + 7.5
  return [ponto(pe, a - raiz), ponto(topo, a - ponta), ponto(topo, a + ponta), ponto(pe, a + raiz)].join('L')
}).join('L')}Z`
export const DENTES = dentes(456, 486, 6.4, 5.3)
/** Face de cada dente, para dentro do chanfro. */
export const FACE_DOS_DENTES = dentes(444, 476, 5.5, 4.4)

/** Nomes compridos entram na ficha em duas linhas, cortados na sílaba. */
const CORTES = ['Movimen|tação', 'Transfor|mação', 'Transfe|rência', 'Transmu|tação', 'Aprimora|mento', 'Fortifi|cação', 'Recupe|ração', 'Manipu|lação', 'Interrup|ção']
export function linhasDoNome(nome: string): string[] {
  return CORTES.find(c => c.replace('|', '') === nome)?.split('|') ?? [nome]
}
/** Corpo da letra como fração do disco: nome curto cresce, comprido encolhe até o mínimo do css. */
export const letraDoNome = (linhas: readonly string[]) => Math.min(.215, +(.75 / (Math.max(...linhas.map(l => l.length)) * .395)).toFixed(3))

/** Placa de baixo: moldura de metal grosso e folha encaixada. */
const contorno = recortar({ corte: 22 })
export const PLACA = desenhar(contorno, [...metalForte({ traco: 4, espessura: 6 }), ...folhaForte({ margem: [9, 9, 13, 9], fio: 4 })])
/** Gaveta dos visores, presa embaixo da placa, e a janela de cada um. */
const gaveta = recortar({ corte: 12 })
export const GAVETA = desenhar(gaveta, metalForte({ traco: 4, espessura: 5 }))
const janela = recortar({ corte: 7 })
export const VISOR = desenhar(janela, folhaForte())
export const VISOR_FUNDO = desenhar(janela, poco())
