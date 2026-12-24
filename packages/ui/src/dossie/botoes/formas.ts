import { noCentro, recortar, type Forma } from '../moldura/contorno'
import { chassi, foco, folha, metal } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'

/** Altura da lateral que aparece embaixo da tampa em repouso. */
const LATERAL = 7

function caixa(corte: number, altura: number, resto: Partial<Forma> = {}) {
  const contorno = recortar({ corte, ...resto })
  return { foco: desenhar(contorno, foco), chassi: desenhar(contorno, chassi(altura - 4, altura - 2)) }
}

// Principal: painel escuro dentro de uma moldura de metal com alça.
const ALCA = 11
const topoPrincipal = { degrau: 5, topo: noCentro(64, -ALCA) }
const aberturaPrincipal = recortar({ corte: 10, degrau: 4, topo: noCentro(82, 3), base: noCentro(76, 6) })
const abertura: NonNullable<Camada['margem']> = [ALCA + 8, 8, 9, 8]
const principal = {
  ...caixa(16, LATERAL, topoPrincipal),
  tampa: desenhar(recortar({ corte: 16, ...topoPrincipal, base: noCentro(60, 5) }), [
    ...metal(),
    { cor: 'var(--dv-tinta)', contorno: aberturaPrincipal, margem: abertura },
    { cor: 'var(--dv-chassi-aresta)', contorno: aberturaPrincipal, margem: abertura, recuo: 1.5 },
    { cor: 'var(--dv-chassi)', contorno: aberturaPrincipal, margem: [abertura[0] + 1, 8, 9, 8], recuo: 1.5 },
  ]),
}

const secundario = {
  ...caixa(12, LATERAL),
  tampa: desenhar(recortar({ corte: 12, base: noCentro(54, 5) }), folha({ fio: 5 })),
}
const pequeno = {
  ...caixa(9, LATERAL),
  tampa: desenhar(recortar({ corte: 9, base: noCentro(42, 4) }), folha({ fio: 4 })),
}
const metalico = {
  ...caixa(7, 5),
  tampa: desenhar(recortar({ corte: 7 }), metal()),
}
const segmentos = {
  ...caixa(12, LATERAL),
  tampa: desenhar(recortar({ corte: 12, base: noCentro(54, 4) }), metal()),
}
export const FORMAS = { principal, secundario, pequeno, metalico, segmentos }

/** Contorno do encaixe das opções. Fica por cima delas e corta o canto da escolhida. */
export const POCO = recortar({ corte: 7 })
export const POCO_FUNDO = desenhar(POCO, [{ cor: 'var(--dv-folha)' }])
export const POCO_BORDA = desenhar(POCO, [{ cor: 'var(--dv-tinta)', espessura: 1.5 }])

const barra = recortar({ corte: 3 })

export const REGUA = {
  foco: desenhar(recortar({ corte: 7 }), foco),
  barra: desenhar(barra, metal({ chanfro: 1.5 })),
}
