// Medidas na escala da folha 41, para o desenho poder ser comparado ponto a ponto.
import { recortar } from '../moldura/contorno'
import { desenhar } from '../moldura/Moldura'
import { folhaForte, metalForte, TRACO } from '../moldura/nanquim'
import type { SituacaoConexao, SituacaoEnvio } from './tipos'

/** Deslocamento do plugue: solto, tentando e encaixado. */
export const PLUGUE: Record<SituacaoConexao, number> = { sem: 0, reconectando: -146, conectado: -211 }
/** Quanto dos pinos ainda se vê: eles somem para dentro dos furos no fim do curso. */
export const pinos = (dx: number) => Math.max(0, Math.min(1, (dx - PLUGUE.conectado) / 56))

/** Ponto do cabo: posição, quanto acompanha o plugue e quanto balança. */
type P = [x: number, y: number, segue: number, balanca: number]
export type Formato = 'largo' | 'curto'
const CABOS: Record<Formato, [comando: 'M' | 'L' | 'C', pontos: P[]][]> = {
  largo: [
    ['M', [[680, 227, 1, 0]]], ['L', [[772, 223, 1, 0]]],
    ['C', [[816, 223, .97, .3], [804, 290, .9, .8], [845, 290, .86, 1]]],
    ['C', [[892, 290, .82, 1], [876, 240, .8, .8], [876, 206, .75, .5]]],
    ['C', [[876, 168, .7, 0], [892, 161, .66, -.4], [928, 161, .62, -.6]]],
    ['L', [[1000, 161, .45, -.6]]],
    ['C', [[1030, 161, .4, -.5], [1042, 176, .36, -.3], [1042, 198, .35, 0]]],
    ['C', [[1042, 222, .35, .2], [1026, 235, .35, .3], [998, 235, .36, .4]]],
    ['L', [[970, 235, .38, .4]]],
    ['C', [[944, 235, .4, .5], [934, 250, .4, .6], [934, 268, .4, .6]]],
    ['C', [[934, 292, .4, .6], [950, 303, .38, .6], [976, 303, .36, .6]]],
    ['L', [[1046, 303, .15, .3]]],
    ['C', [[1082, 303, .05, 0], [1100, 262, 0, 0], [1120, 252, 0, 0]]],
  ],
  curto: [
    ['M', [[680, 227, 1, 0]]], ['L', [[765, 227, 1, 0]]],
    ['C', [[808, 227, .7, .5], [824, 248, .5, 1], [824, 290, .4, 1]]],
    ['L', [[824, 326, .3, .8]]],
    ['C', [[824, 372, .2, .5], [796, 388, .1, .3], [730, 388, 0, 0]]],
  ],
}

export const caminho = (formato: Formato, dx: number, balanco = 0) => CABOS[formato]
  .map(([c, pontos]) => c + pontos.map(([x, y, s, b]) => `${+(x + dx * s).toFixed(1)} ${+(y + balanco * b).toFixed(1)}`).join(' '))
  .join('')

/** Onde a cápsula para no tubo, de 0 (saída do aparelho) a 1 (chegada na mesa). */
export const PARADA: Record<SituacaoEnvio, number> = { salvo: 1, salvando: .42, pendente: .62, falhou: .42 }
export const ESCONDIDA = -.9

export const BOTAO = desenhar(recortar({ corte: 18 }), metalForte({ traco: TRACO.grosso, chanfro: 5, espessura: 7 }))
export const BOTAO_FIO = desenhar(recortar({ corte: 12 }), [{ cor: 'var(--dv-tinta)', espessura: TRACO.fio }])
export const BOTAO_FOCO = desenhar(recortar({ corte: 22 }), [{ cor: 'var(--dv-tinta)', espessura: 3 }])
export const ETIQUETA = desenhar(recortar({ corte: 14 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: 3.5 }, { cor: 'var(--dv-alerta)', recuo: 3.5, margem: [2, 0, 0, 0] },
])
export const PLAQUINHA = desenhar(recortar({ corte: 7 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-alerta)', recuo: 2.5 },
])
export const BRACADEIRA = desenhar(recortar({ corte: 7 }), metalForte({ traco: TRACO.medio, chanfro: 4, espessura: 3 }))
export const PLAQUINHA_FOLHA = desenhar(recortar({ corte: 7 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha)', recuo: 2.5 },
])
/** A placa do tubo compacto: só contorno e folha, para não se desfazer em 24 px. */
export const PLACA_C = desenhar(recortar({ corte: 6 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha)', recuo: 2.5 },
])
export const PLACA_E = desenhar(recortar({ corte: [10, 10] }), folhaForte({ traco: TRACO.medio }))
