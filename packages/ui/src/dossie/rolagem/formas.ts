// Painel de rolagem, proposta 1: base de metal, placa do título, duas folhas presas por barras e as fichas dos dados.
import { entrePontas, noCentro, recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte, poco, TRACO } from '../moldura/nanquim'

const TINTA = 'var(--dv-tinta)'

/** A base inteira, de metal, com o sulco de tinta acompanhando a borda. */
export const BASE = desenhar(recortar({ corte: 34, base: entrePontas(150, 8) }), [
  { cor: TINTA },
  ...metalForte({ margem: [0, 0, 9, 0], traco: TRACO.grosso, chanfro: 5, espessura: 5 }),
  { cor: 'var(--dv-trilho-sombra)', margem: [0, 0, 14, 0], recuo: 12, espessura: TRACO.plano },
])
/** No celular a base ocupa a largura toda. */
export const BASE_P = desenhar(recortar({ corte: 14 }), [{ cor: TINTA }, ...metalForte({ margem: [0, 0, 4, 0], chanfro: 3, espessura: 3 })])

const folha = recortar({ corte: 26 })
export const FOLHA = desenhar(folha, [{ cor: TINTA }, ...folhaForte({ margem: [0, 0, 6, 0], fio: 5 })])
export const FOLHA_P = desenhar(recortar({ corte: 12 }), [{ cor: TINTA }, ...folhaForte({ margem: [0, 0, 5, 0] })])
export const TITULO = desenhar(recortar({ corte: 18 }), [{ cor: TINTA }, ...folhaForte({ margem: [0, 0, 7, 0], traco: TRACO.grosso, fio: 4 })])
/** Barra que prende a folha na base. */
export const BARRA = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 5, espessura: 4 }))

/** Placa do resultado e o lugar dela enquanto não há nenhum. */
export const PLACA = desenhar(recortar({ corte: 14, lados: noCentro(40, 6) }), [{ cor: TINTA }, ...folhaForte({ margem: [0, 0, 6, 0], fio: 4 }).map(c => ({ ...c, contorno: recortar({ corte: 14, lados: noCentro(40, 6) }) }))])
export const VAGA = desenhar(recortar({ corte: 14 }), poco({ fundo: 5 }))

const ficha = recortar({ corte: 11 })
/** Ficha de um dado. As cores mudam no CSS quando ele é mantido. */
export const FICHA = desenhar(ficha, [
  { cor: TINTA },
  { cor: 'var(--r-luz)', margem: [0, 0, 5, 0], recuo: TRACO.medio },
  { cor: 'var(--r-face)', margem: [2, 0, 6, 0], recuo: TRACO.medio },
  { cor: 'var(--r-fio)', margem: [0, 0, 5, 0], recuo: 6, espessura: TRACO.fio },
])
export const FICHA_FOCO = desenhar(ficha, foco)
export const JANELA = desenhar(recortar({ corte: 7 }), poco({ traco: TRACO.plano, fundo: 4 }))
export const ENTRADA = desenhar(recortar({ corte: 7 }), [{ cor: TINTA }, { cor: 'var(--dv-folha-sombra)', recuo: 2 }, { cor: 'var(--dv-folha-luz)', recuo: 2, margem: [4, 0, 0, 0] }])

/** Mostrador do alvo: aro de metal e fundo escuro. */
export const MOSTRADOR = desenhar(recortar({ corte: 14 }), [
  { cor: TINTA },
  ...metalForte({ margem: [0, 0, 4, 0], chanfro: 3, espessura: 3 }),
  { cor: TINTA, contorno: recortar({ corte: 9 }), margem: [9, 9, 14, 9] },
  { cor: 'var(--dv-chassi)', contorno: recortar({ corte: 9 }), margem: [13, 11, 16, 11] },
])
/** Total em PE, na cor do esforço. */
export const TOTAL = desenhar(recortar({ corte: 11 }), [
  { cor: TINTA },
  { cor: 'var(--dv-pe-claro)', recuo: TRACO.medio, margem: [0, 0, 5, 0] },
  { cor: 'var(--r-total)', recuo: TRACO.medio, margem: [2.5, 0, 5, 0] },
])
export const LINHA = desenhar(recortar({ corte: 5 }), [{ cor: TINTA }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.fio }])
export const ETIQUETA = desenhar(recortar({ corte: 5 }), [{ cor: TINTA }, { cor: 'var(--dv-alerta)', recuo: TRACO.fio }])
const opcao = recortar({ corte: 8 })
export const OPCAO = desenhar(opcao, [
  { cor: TINTA },
  { cor: 'var(--r-luz)', margem: [0, 0, 4, 0], recuo: 2.25 },
  { cor: 'var(--r-face)', margem: [2, 0, 5, 0], recuo: 2.25 },
])
export const OPCAO_FOCO = desenhar(opcao, foco)

/** Uma rolagem na lista do dia. */
export const REGISTRO = desenhar(recortar({ corte: 9, base: entrePontas(26, 3) }), [{ cor: TINTA }, ...folhaForte({ margem: [0, 0, 6, 0], contorno: recortar({ corte: 9 }) })])

/** Aviso no meio da caixa vazia: placa escura com o fio claro por dentro. */
const aviso = recortar({ corte: 14, lados: noCentro(22, 5) })
export const AVISO = desenhar(aviso, [...chassiForte({ espessura: 7 }), { cor: 'var(--dv-metal)', margem: [0, 0, 7, 0], recuo: 11, espessura: TRACO.fio }])
/** O mesmo aviso em uma linha, embaixo da caixa com dados. */
export const AVISO_BAIXO = desenhar(recortar({ corte: 7 }), chassiForte({ traco: TRACO.plano, espessura: 3 }))

/** Uma pessoa chamada para a rolagem em conjunto. O quadro escuro da ponta guarda o dado na cor dela. */
export const CHAMADA = desenhar(recortar({ corte: 8 }), [
  { cor: TINTA }, ...folhaForte({ margem: [0, 0, 5, 0] }),
  { cor: 'linear-gradient(90deg, var(--dv-chassi) 0 40px, var(--dv-tinta) 0 42px, transparent 0)', recuo: 2, margem: [0, 0, 5, 0] },
])
/** "Pronto" ou "Preparando". As cores mudam no CSS. */
export const SITUACAO = desenhar(recortar({ corte: 5 }), [{ cor: TINTA }, { cor: 'var(--r-face)', recuo: TRACO.fio }])
