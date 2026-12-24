import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

const carta = recortar({ corte: 13 })
/** Borda grossa. Embaixo ela continua: é a espessura da carta. */
const ESPESSURA = 5
export const BASE = desenhar(carta, [{ cor: 'var(--dv-tinta)' }])
export const FRENTE = desenhar(carta, [
  { cor: 'var(--dv-folha-luz)', recuo: 4, margem: [0, 0, ESPESSURA, 0] },
  { cor: 'var(--dv-folha)', recuo: 4, margem: [1, 0, ESPESSURA, 0] },
  { cor: 'var(--c-naipe)', recuo: 6.5, espessura: 1, margem: [0, 0, ESPESSURA, 0] },
])
export const VERSO = desenhar(carta, [
  { cor: 'var(--dv-folha)', recuo: 4, espessura: 1.75, margem: [0, 0, ESPESSURA, 0] },
  { cor: 'var(--dv-chassi)', recuo: 5.75, margem: [0, 0, ESPESSURA, 0] },
  { cor: 'var(--dv-folha)', recuo: 7.25, espessura: 1, margem: [0, 0, ESPESSURA, 0] },
])
export const FOCO_CARTA = desenhar(carta, foco)
