// Materiais prontos. Cada função devolve as chapas de uma peça, do fundo para a frente.
import type { Camada } from './Moldura'
import type { Contorno } from './contorno'
import { CHANFRO, CONTORNO, FIO } from './medidas'

type Margem = NonNullable<Camada['margem']>
const SEM: Margem = [0, 0, 0, 0]
const somar = (a: Margem, cima: number, baixo: number): Margem => [a[0] + cima, a[1], a[2] + baixo, a[3]]

/** Contorno, luz em cima, sombra embaixo e a face. É o chanfro em tons chapados. */
function chapa(face: string, luz: string, sombra: string, margem: Margem, chanfro: number): Camada[] {
  return [
    { cor: 'var(--dv-tinta)', margem },
    { cor: `linear-gradient(${luz} 50%, ${sombra} 0)`, recuo: CONTORNO, margem },
    { cor: face, recuo: CONTORNO, margem: somar(margem, chanfro, chanfro) },
  ]
}

/**
 * Corpo escuro que aparece embaixo e dos lados. `face` é a faixa de petróleo que acompanha a borda de baixo.
 * `desce` esconde o alto do corpo atrás da tampa: quando ela afunda, a espessura some em vez de aparecer em cima.
 */
export function chassi(face: number, desce = 0): Camada[] {
  return [
    { cor: 'var(--dv-tinta)', margem: [desce, 0, 0, 0] },
    { cor: 'var(--dv-chassi-face)', recuo: CONTORNO, margem: [desce, 0, 0, 0] },
    { cor: 'var(--dv-tinta)', recuo: CONTORNO, margem: [desce, 0, face, 0] },
  ]
}

export function folha({ margem = SEM, fio, contorno }: { margem?: Margem; fio?: number; contorno?: Contorno } = {}): Camada[] {
  return [
    ...chapa('var(--dv-folha)', 'var(--dv-folha-luz)', 'var(--dv-folha-sombra)', margem, FIO),
    ...(fio ? [{ cor: 'var(--dv-tinta)', recuo: fio, espessura: FIO, margem }] : []),
  ].map(c => ({ contorno, ...c }))
}

export function metal({ margem = SEM, contorno, chanfro = CHANFRO }: { margem?: Margem; contorno?: Contorno; chanfro?: number } = {}): Camada[] {
  return chapa('var(--dv-metal)', 'var(--dv-metal-luz)', 'var(--dv-metal-sombra)', margem, chanfro).map(c => ({ contorno, ...c }))
}

/** Anel de foco: claro junto da peça e preto por fora, sempre no contorno dela. */
export const foco: Camada[] = [
  { cor: 'var(--dv-tinta)', recuo: -6, espessura: 3 },
  { cor: 'var(--dv-folha-luz)', recuo: -3, espessura: 3.5 },
]
