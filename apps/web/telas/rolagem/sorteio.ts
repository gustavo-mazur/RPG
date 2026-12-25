/** Um número de 0 a 2³² − 1. */
type Fonte = () => number
const doAparelho: Fonte = () => crypto.getRandomValues(new Uint32Array(1))[0]
const FAIXA = 2 ** 32

/**
 * Um dado justo. O resto da divisão favoreceria os números baixos quando as faces não dividem 2³²:
 * o que passa do último múltiplo inteiro é sorteado de novo.
 */
export function sortear(faces: number, fonte: Fonte = doAparelho) {
  const teto = FAIXA - FAIXA % faces
  let n = fonte()
  while (n >= teto) n = fonte()
  return n % faces + 1
}
export const sortearTodos = (faces: readonly number[], fonte?: Fonte) => faces.map(f => sortear(f, fonte))
