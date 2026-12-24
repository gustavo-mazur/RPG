import { entrePontas, recortar, type Contorno, type Medida } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar } from '../moldura/Moldura'

const m = (f: number, px: number): Medida => ({ f, px })

/** Folha com degrau nos quatro cantos, que abre lugar para os parafusos do chassi. */
function comDegraus(quina: number, reto: number, corte: number): Contorno {
  const v = quina + corte, h = quina + reto + corte
  // Um canto, da lateral para o alto, como distâncias até as duas bordas.
  const canto = [[0, v], [quina, corte], [quina + reto, corte], [h, 0]] as const
  const em = (dir: 0 | 1, baixo: 0 | 1) => canto.map(([x, y]) => ({ x: m(dir, dir ? -x : x), y: m(baixo, baixo ? -y : y) }))
  return [...em(0, 0), ...em(1, 0).reverse(), ...em(1, 1), ...em(0, 1).reverse()]
}

const chapa = recortar({ corte: 20, lados: { de: m(0, 46), ate: m(1, -46), fundo: 4 }, base: { de: m(.5, -78), ate: m(.5, 78), fundo: 4 } })
const papel = comDegraus(5, 12, 9)
const MARGEM = [12, 13, 13, 13] as const
export const PRANCHETA = desenhar(chapa, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-metal-luz) 50%, var(--dv-metal-sombra) 0)', recuo: 3.5, margem: [0, 0, 1.5, 0] },
  { cor: 'var(--dv-metal)', recuo: 3.5, margem: [1.5, 0, 3.5, 0] },
  { cor: 'var(--dv-metal-sombra)', recuo: 8, espessura: 1, margem: [0, 0, 1.5, 0] },
  { cor: 'var(--dv-tinta)', contorno: papel, margem: MARGEM },
  { cor: 'var(--dv-folha-luz)', contorno: papel, recuo: 1.5, margem: MARGEM },
  { cor: 'var(--dv-folha)', contorno: papel, recuo: 1.5, margem: [13, 13, 13, 13] },
])

const caixa = recortar({ corte: 5 })
export const QUADRO = desenhar(caixa, [{ cor: 'var(--dv-tinta)' }, { cor: 'var(--f-quadro)', recuo: 1.5 }])

const botao = recortar({ corte: 8 })
/** Botão da ficha: placa escura com filete claro por dentro do contorno. */
export const ACAO = {
  foco: desenhar(botao, foco),
  lateral: desenhar(botao, [{ cor: 'var(--dv-tinta)', margem: [4, 0, 0, 0] }, { cor: 'var(--dv-chassi-face)', recuo: 1.5, margem: [4, 0, 0, 0] }]),
  tampa: desenhar(botao, [
    { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-folha-luz)', recuo: 1.5 }, { cor: 'var(--dv-tinta)', recuo: 3.5 },
    { cor: 'var(--f-acao-luz)', recuo: 4.5 }, { cor: 'var(--f-acao)', recuo: 4.5, margem: [1, 0, 0, 0] },
  ]),
}

const dado = recortar({ corte: 6, base: entrePontas(12, 2) })
export const DADO_CONTA = desenhar(dado, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-folha-sombra)', recuo: 2, margem: [0, 0, 2, 0] },
  { cor: 'var(--dv-folha-luz)', recuo: 2, margem: [0, 0, 4, 0] },
])
