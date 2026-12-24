import { recortar } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

const corpo = recortar({ corte: 16 })
const folha = recortar({ corte: 10 })
export const CARTAO = desenhar(corpo, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-chassi-aresta)', recuo: 2 },
  { cor: 'var(--dv-chassi)', margem: [3, 0, 3, 0], recuo: 2 },
  { cor: 'var(--dv-tinta)', contorno: folha, margem: [9, 9, 12, 9] },
  { cor: 'var(--dv-folha-luz)', contorno: folha, margem: [9, 9, 12, 9], recuo: 1.5 },
  { cor: 'var(--dv-folha)', contorno: folha, margem: [10, 9, 12, 9], recuo: 1.5 },
])
export const FOCO_CARTAO = desenhar(corpo, foco)

/** Vidro trincado no canto da foto, em 100 × 100. O primeiro caminho é o furo. */
export const VIDRO = {
  furo: 'M20 15L27 19L33 14L31 23L38 28L29 29L26 37L21 30L12 31L17 24Z',
  riscos: 'M27 19L24 0M33 14L45 0M38 28L64 21L78 25M31 34L46 52L49 74M24 34L20 56L25 70M12 31L0 37M17 22L0 13M36 9L48 24L46 44L28 53L9 45L6 20',
}
