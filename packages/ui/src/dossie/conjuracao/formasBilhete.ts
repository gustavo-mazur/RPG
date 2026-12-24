import { recortar, type Contorno, type Entalhe } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { CONTORNO } from '../moldura/medidas'
import { desenhar, type Camada } from '../moldura/Moldura'

/** Largura do canhoto em px. Repetida em manifestacao.css como `--canhoto`. */
const CANHOTO = 76, CANHOTO_COMPACTO = 52

/** Recorte em V do picote, no alto e embaixo. */
const picote = (canhoto: number, meia: number, fundo: number): Entalhe =>
  ({ de: { f: 1, px: -canhoto - meia }, ate: { f: 1, px: meia - canhoto }, fundo })

/** Aro de metal com contorno dos dois lados. As cores `--m-*` mudam em manifestacao.css conforme o estado. */
function bilhete(contorno: Contorno, aro: number, lateral: number) {
  const dentro = CONTORNO + aro, folha = dentro + 1.5
  const camadas: Camada[] = [
    { cor: 'var(--dv-tinta)' },
    { cor: `linear-gradient(90deg,var(--m-aro-lado) ${lateral}px,transparent 0 calc(100% - ${lateral}px),var(--m-aro-lado) 0),linear-gradient(var(--m-aro-luz) 50%,var(--m-aro) 0)`, recuo: CONTORNO, margem: [0, 0, 1, 0] },
    { cor: `linear-gradient(90deg,transparent ${lateral}px,var(--m-aro-fio) 0 calc(100% - ${lateral}px),transparent 0)`, recuo: CONTORNO, espessura: 1, margem: [0, 0, 1, 0] },
    { cor: 'var(--dv-tinta)', recuo: dentro, margem: [0, 0, 1, 0] },
    { cor: 'var(--m-luz)', recuo: folha, margem: [0, 0, 1, 0] },
    { cor: 'var(--m-face)', recuo: folha, margem: [1, 0, 1, 0] },
  ]
  return { desenho: desenhar(contorno, camadas), foco: desenhar(contorno, foco) }
}

export const BILHETE = bilhete(recortar({
  corte: 17, topo: picote(CANHOTO, 10, 7), base: picote(CANHOTO, 10, 7), lados: { de: { f: 0, px: 35 }, ate: { f: 1, px: -35 }, fundo: 4 },
}), 4, 9)
export const COMPACTO = bilhete(recortar({ corte: 10, topo: picote(CANHOTO_COMPACTO, 7, 5), base: picote(CANHOTO_COMPACTO, 7, 5) }), 2.5, 5)

/** Borda rasgada: px a partir do picote e altura em porcentagem. */
const RASGO: readonly (readonly [number, number])[] =
  [[-1, 5], [-5, 10], [-2, 16], [-6, 23], [-1, 32], [-6, 41], [0, 49], [-5, 56], [-3, 62], [2, 69], [-5, 76], [-2, 83], [-6, 89], [-1, 95]]
/** Recorte do corpo que ficou sem canhoto. */
export const RECORTE_RASGADO = `polygon(-12px -12px,calc(100% - var(--canhoto) - 1px) -12px,${
  RASGO.map(([x, y]) => `calc(100% - var(--canhoto) + ${x}px) ${y}%`).join(',')},calc(100% - var(--canhoto) - 1px) calc(100% + 12px),-12px calc(100% + 12px))`
/** Traço do rasgo em caixa de 12 × 100, com o picote em x = 8. */
export const TRACO_RASGADO = RASGO.map(([x, y]) => `${x + 8},${y}`).join(' ')
