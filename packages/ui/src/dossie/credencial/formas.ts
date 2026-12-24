import { cheio, noCentro, recortar, recuar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { chassiForte, folhaForte, metalForte } from '../moldura/nanquim'
import { ESCADA, MORDIDO, semMordida } from './contornos'

// Mordida no meio da lateral de fora, como na folha.
const corpo = recortar({ corte: 28, lados: noCentro(150, 6) })
const papel = recortar({ corte: 18 })
const metade = (dobra: 0 | 1) => {
  const c = semMordida(corpo, dobra)
  return desenhar(c, [...chassiForte({ contorno: c, traco: 5, espessura: 14 }), ...folhaForte({ contorno: papel, margem: [18, 19, 33, 19], fio: 7 })])
}
/** A do retrato dobra pela direita; a dos dados, pela esquerda. */
export const METADE_RETRATO = metade(1)
export const METADE_DADOS = metade(0)

const tampa = semMordida(corpo, 0)
export const CAPA = desenhar(tampa, [
  ...chassiForte({ contorno: tampa, traco: 5, espessura: 14 }),
  { cor: 'var(--dv-folha)', contorno: recortar({ corte: 16, degrau: 16 }), margem: [30, 34, 46, 34], espessura: 4 },
])
export const FOCO_CAPA = desenhar(tampa, foco)

/** Placa do nível: chapa escura com aro de metal. */
export const PLACA_NIVEL = desenhar(recortar({ corte: 19 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-metal-sombra)', recuo: 3 },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [3, 0, 4, 0] },
  { cor: 'var(--dv-tinta)', recuo: 9, margem: [0, 0, 3, 0] },
  { cor: 'var(--dv-chassi)', recuo: 11.5, margem: [0, 0, 3, 0] },
])
/** Aba lateral da placa, onde vai o parafuso. */
export const ABA_LATERAL = desenhar(recortar({ corte: 11 }), metalForte({ chanfro: 4, espessura: 4 }))
export const TAMPA_NIVEL = desenhar(recortar({ corte: 9 }), [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi)', recuo: 2 }])
export const TAMPA_VERSO = desenhar(recortar({ corte: 9 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-aresta)', recuo: 3 }, { cor: 'var(--dv-chassi-face)', recuo: 3, margem: [0, 0, 3, 0] },
])

/** Botão da foto: aro de metal em volta da face escura, com espessura embaixo. */
const octogono = recortar({ corte: 17 })
export const BOTAO_FOTO = desenhar(octogono, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-trilho-sombra)', recuo: 3 },
  { cor: 'var(--dv-metal-luz)', recuo: 3, margem: [0, 0, 5, 0] },
  { cor: 'var(--dv-metal)', recuo: 3, margem: [3, 0, 5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 8.5, margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-chassi)', recuo: 11, margem: [0, 0, 4, 0] },
])
export const FOCO_BOTAO = desenhar(octogono, foco)

/** Janela da foto: linha fina por fora, grossa por dentro e a folha entre as duas. */
export const MOLDURA_ESCADA = desenhar(ESCADA, [
  { cor: 'var(--dv-folha)', espessura: 10 },
  { cor: 'var(--dv-tinta)', espessura: 2.5 },
  { cor: 'var(--dv-tinta)', recuo: 7.5, espessura: 5 },
])
export const FOCO_ESCADA = desenhar(ESCADA, foco)
export const RECORTE_ESCADA = cheio(recuar(ESCADA, 11))

export const PLACA_MOTIVO = desenhar(recortar({ corte: 13 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-trilho)', recuo: 3 },
  { cor: 'var(--dv-tinta)', recuo: 6.5 },
  { cor: 'var(--dv-chassi)', recuo: 8.25 },
])

/** Folha de texto: um contorno só e o canto mordido. */
export const FOLHA_TEXTO = desenhar(MORDIDO, [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: 3 }, { cor: 'var(--dv-folha)', recuo: 3, margem: [2, 0, 0, 0] }])
export const BARRA = desenhar(recortar({ corte: 4 }), metalForte({ chanfro: 3, espessura: 2 }))
export const ETIQUETA = desenhar(recortar({ corte: 3 }), [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha)', recuo: 3 }])
