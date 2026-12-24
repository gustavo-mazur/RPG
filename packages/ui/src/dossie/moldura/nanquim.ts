// Materiais com o traço das folhas: contorno grosso por fora, médio no metal, e tinta entre os planos.
import type { Contorno } from './contorno'
import type { Camada } from './Moldura'

/** Espessuras em px. Grosso: silhueta de peça grande. Medio: metal e peça sobre peça. Plano: quina entre dois tons. */
export const TRACO = { grosso: 4, medio: 3, plano: 1.75, fio: 1.25 } as const

type Margem = NonNullable<Camada['margem']>
type Opcoes = { margem?: Margem; contorno?: Contorno; traco?: number }
const SEM: Margem = [0, 0, 0, 0]
const mais = (a: Margem, b: Margem): Margem => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
const vestir = (camadas: Camada[], contorno?: Contorno) => contorno ? camadas.map(c => ({ ...c, contorno })) : camadas

/** Corpo escuro com quina iluminada em volta e espessura embaixo. `borda` é a largura do chassi à vista. */
export function chassiForte({ margem = SEM, contorno, traco = TRACO.grosso, espessura = 10 }: Opcoes & { espessura?: number } = {}): Camada[] {
  const tampa = mais(margem, [0, 0, espessura, 0])
  return vestir([
    { cor: 'var(--dv-tinta)', margem },
    { cor: 'var(--dv-chassi-aresta)', margem, recuo: traco },
    { cor: 'var(--dv-tinta)', margem: tampa },
    { cor: 'var(--dv-trilho)', margem: tampa, recuo: traco },
    { cor: 'var(--dv-chassi-aresta)', margem: mais(tampa, [2.5, 0, 0, 0]), recuo: traco },
    { cor: 'var(--dv-chassi)', margem: mais(tampa, [1, 0, 0, 0]), recuo: traco + 2.5 },
  ], contorno)
}

/** Metal: luz no alto, face, chanfro escuro embaixo e a espessura da chapa. */
export function metalForte({ margem = SEM, contorno, traco = TRACO.medio, chanfro = 4, espessura = 4 }: Opcoes & { chanfro?: number; espessura?: number } = {}): Camada[] {
  const tampa = mais(margem, [0, 0, espessura, 0])
  return vestir([
    { cor: 'var(--dv-tinta)', margem },
    { cor: 'var(--dv-trilho-sombra)', margem, recuo: traco },
    { cor: 'var(--dv-metal-luz)', margem: tampa, recuo: traco },
    { cor: 'var(--dv-metal-sombra)', margem: mais(tampa, [chanfro, 0, 0, 0]), recuo: traco },
    { cor: 'var(--dv-metal)', margem: mais(tampa, [chanfro * 0.75, 0, chanfro, 0]), recuo: traco },
  ], contorno)
}

/** Folha clara encaixada: tinta em volta, luz em cima, sombra embaixo e, com `fio`, a linha interna. */
export function folhaForte({ margem = SEM, contorno, traco = TRACO.medio, fio }: Opcoes & { fio?: number } = {}): Camada[] {
  return vestir([
    { cor: 'var(--dv-tinta)', margem },
    { cor: 'var(--dv-folha-luz)', margem, recuo: traco },
    { cor: 'var(--dv-folha-sombra)', margem: mais(margem, [4, 0, 0, 0]), recuo: traco },
    { cor: 'var(--dv-folha)', margem: mais(margem, [2, 0, 2, 0]), recuo: traco },
    ...(fio ? [{ cor: 'var(--dv-tinta)', margem, recuo: traco + fio, espessura: TRACO.fio }] : []),
  ], contorno)
}

/** Buraco fundo: a sombra fica em cima e a luz embaixo, ao contrário das peças. */
export function poco({ margem = SEM, contorno, traco = TRACO.medio, fundo = 6 }: Opcoes & { fundo?: number } = {}): Camada[] {
  return vestir([
    { cor: 'var(--dv-tinta)', margem },
    { cor: 'var(--dv-chassi-fundo)', margem, recuo: traco },
    { cor: 'var(--dv-chassi)', margem: mais(margem, [fundo, 0, 0, 0]), recuo: traco },
  ], contorno)
}
