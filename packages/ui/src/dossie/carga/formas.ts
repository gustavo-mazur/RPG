import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'
import { poco, TRACO } from '../moldura/nanquim'

// Folha 25: estojo de chassi grosso, bandeja de encaixes fundos e blocos encaixados.
// O corpo tem o alto reto: a tampa o cobre quando fechada.
export const ESTOJO = desenhar(recortar({ corte: [7, 28] }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-fundo)', recuo: TRACO.grosso },
  { cor: 'var(--dv-tinta)', recuo: TRACO.grosso, margem: [0, 4, 13, 4] },
  { cor: 'var(--dv-chassi-face)', recuo: TRACO.grosso, margem: [0, 4, 16, 4] },
])

export const BANDEJA = desenhar(recortar({ corte: 12 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.medio },
])

/** Encaixe ocupado: o anel escuro em volta do bloco. */
export const ENCAIXE = desenhar(recortar({ corte: 11 }), poco({ traco: TRACO.medio, fundo: 4 }))
/** Encaixe vazio: paredes e fundo em dois tons, com tinta entre eles. */
export const VAGA = desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-fundo)', recuo: TRACO.medio },
  { cor: 'var(--dv-tinta)', recuo: 8, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-chassi-face)', recuo: 9.75, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-chassi)', recuo: 9.75, margem: [2, 0, 3, 0] },
])

const bloco = recortar({ corte: 9 })
/** A face muda por `--face`; luz em cima e espessura embaixo. */
export const BLOCO = desenhar(bloco, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--face-sombra)', recuo: TRACO.plano },
  { cor: 'var(--face-luz)', recuo: TRACO.plano, margem: [0, 0, 4, 0] },
  { cor: 'var(--face)', recuo: TRACO.plano, margem: [3, 0, 4, 0] },
])
/** Tampão sobre o trecho da bandeja que passa da capacidade. */
export const CEGO = desenhar(recortar({ corte: 11 }), [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-aresta)', recuo: TRACO.medio }, { cor: 'var(--dv-tinta)', recuo: 9 }, { cor: 'var(--dv-chassi-face)', recuo: 10.75 },
])
export const FOCO = desenhar(bloco, foco)

/** Plaqueta do aviso, em alerta, com espessura. */
export const AVISO = desenhar(recortar({ corte: 10 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-alerta-tinta)', recuo: TRACO.medio },
  { cor: 'var(--dv-alerta)', recuo: TRACO.medio, margem: [0, 0, 4, 0] },
])
