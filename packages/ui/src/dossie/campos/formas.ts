// Molduras da folha 42: placa encaixada, contorno grosso e tinta entre os planos.
import { entrePontas, recortar, type Contorno } from '../moldura/contorno'
import { foco } from '../moldura/materiais'
import { desenhar, type Camada } from '../moldura/Moldura'
import { folhaForte, metalForte, TRACO } from '../moldura/nanquim'

const TINTA = 'var(--dv-tinta)'
const anel = (c: Contorno) => desenhar(c, foco)

/** Folha grossa com espessura embaixo. As cores aceitam troca (`--c-face`, `--c-luz`, `--c-fio`). */
const chapa = (baixo: number, fio?: number, traco: number = TRACO.grosso): Camada[] => {
  const margem = [0, 0, baixo, 0] as const
  return [
    { cor: TINTA },
    { cor: 'var(--c-luz, var(--dv-folha-luz))', margem, recuo: traco },
    { cor: 'var(--c-sombra, var(--dv-folha-sombra))', margem: [4, 0, baixo, 0], recuo: traco },
    { cor: 'var(--c-face, var(--dv-folha))', margem: [2.5, 0, baixo + 2.5, 0], recuo: traco },
    ...(fio ? [{ cor: 'var(--c-fio, var(--dv-tinta))', margem, recuo: traco + fio, espessura: TRACO.plano }] : []),
  ]
}

const campo = recortar({ corte: 12 })
const campoP = recortar({ corte: 8 })
export const CAMPO = desenhar(campo, chapa(4))
/** Segundo aro que aparece no ponteiro. */
export const ARO = desenhar(campo, [{ cor: TINTA, recuo: 7, espessura: TRACO.fio, margem: [0, 0, 4, 0] }])
export const FOCO = anel(campo)
/** A placa de dentro, encaixada na de fora: fio de tinta e luz logo abaixo dele. */
export const ENCAIXE = desenhar(recortar({ corte: 8 }), [
  { cor: TINTA }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.plano }, { cor: 'var(--dv-folha)', recuo: TRACO.plano, margem: [2.5, 0, 0, 0] },
])
export const ERRO = desenhar(recortar({ corte: 8 }), [{ cor: TINTA }, { cor: 'var(--dv-alerta)', recuo: TRACO.medio, margem: [0, 0, 2, 0] }])
export const PRESILHA = desenhar(recortar({ corte: 3 }), metalForte({ chanfro: 3, espessura: 2 }))
export const LINGUETA = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 4, espessura: 3 }))
/** Caixa dos passos e cada tecla dela. */
export const PASSOS = desenhar(recortar({ corte: 6 }), [{ cor: TINTA }, { cor: 'var(--dv-metal-sombra)', recuo: TRACO.medio }])
export const TECLA = desenhar(recortar({ corte: 4 }), metalForte({ traco: TRACO.plano, chanfro: 3, espessura: 3 }))
export const MARCA = desenhar(recortar({ corte: 5 }), folhaForte({ fio: 3 }))
export const SELETOR = desenhar(recortar({ corte: 12 }), [{ cor: TINTA }, ...metalForte({ margem: [0, 0, 4, 0], traco: TRACO.grosso, chanfro: 3 })])

// Tamanho compacto: as mesmas chapas, com corte e traço menores. Saem primeiro o aro e a folga, nunca o contorno e a espessura.
export const CAMPO_P = desenhar(campoP, chapa(3, undefined, TRACO.medio))
export const ARO_P = desenhar(campoP, [{ cor: TINTA, recuo: 5, espessura: TRACO.fio, margem: [0, 0, 3, 0] }])
export const FOCO_P = anel(campoP)
export const ENCAIXE_P = desenhar(recortar({ corte: 5 }), [
  { cor: TINTA }, { cor: 'var(--dv-folha-luz)', recuo: TRACO.fio }, { cor: 'var(--dv-folha)', recuo: TRACO.fio, margem: [2, 0, 0, 0] },
])
export const PASSOS_P = desenhar(recortar({ corte: 4 }), [{ cor: TINTA }, { cor: 'var(--dv-metal-sombra)', recuo: TRACO.plano }])
export const TECLA_P = desenhar(recortar({ corte: 3 }), metalForte({ traco: TRACO.fio, chanfro: 2, espessura: 1.5 }))
export const MARCA_P = desenhar(recortar({ corte: 4 }), folhaForte({ traco: 2.25 }))
export const SELETOR_P = desenhar(campoP, [{ cor: TINTA }, ...metalForte({ margem: [0, 0, 3, 0], chanfro: 2, espessura: 3 })])

// Janela: aro de metal com orelhas nos cantos, chassi dentro e o trilho correndo em volta.
const quadro = recortar({ corte: 18, topo: entrePontas(54, 5), lados: entrePontas(58, 5), base: entrePontas(96, 5) })
const miolo = recortar({ corte: 14 })
export const QUADRO = desenhar(quadro, [
  { cor: TINTA },
  ...metalForte({ margem: [0, 0, 6, 0], traco: TRACO.grosso, chanfro: 4 }),
  { cor: TINTA, contorno: miolo, margem: [19, 20, 25, 20] },
  { cor: 'var(--dv-chassi)', contorno: miolo, margem: [19, 20, 25, 20], recuo: TRACO.medio },
])
export const TRILHO = desenhar(miolo, [
  { cor: TINTA, margem: [27, 28, 33, 28], espessura: 14 },
  { cor: 'var(--dv-metal)', margem: [27, 28, 33, 28], recuo: 3, espessura: 8 },
  { cor: 'var(--dv-metal-luz)', margem: [27, 28, 33, 28], recuo: 3, espessura: 3 },
])
export const PRESA = desenhar(recortar({ corte: 5 }), metalForte({ chanfro: 4, espessura: 4 }))
const placa = recortar({ corte: 14 })
export const PLACA = desenhar(placa, chapa(5, 6))
export const PROCURA = desenhar(recortar({ corte: 10 }), chapa(4, 5, TRACO.medio))
export const FOLHA = desenhar(recortar({ corte: 12 }), folhaForte())
export const OPCAO = desenhar(placa, chapa(5, 5))
export const OPCAO_FOCO = anel(placa)
export const RESERVA = desenhar(recortar({ corte: 6 }), metalForte({ chanfro: 4, espessura: 3 }))
export const BOTAO = desenhar(recortar({ corte: 10 }), [{ cor: TINTA }])
export const BOTAO_FACE = desenhar(recortar({ corte: 10 }), chapa(0, 5, TRACO.medio))
export const BOTAO_FOCO = anel(recortar({ corte: 10 }))

// Excluir: os dois lados da tampa e a caixa que ela protege.
const tampa = recortar({ corte: 10 })
export const TAMPA = desenhar(tampa, [
  { cor: TINTA },
  ...metalForte({ margem: [0, 0, 4, 0], traco: TRACO.grosso }),
  { cor: TINTA, margem: [1, 0, 6, 0], recuo: 9, espessura: TRACO.plano },
])
export const TAMPA_FOCO = anel(tampa)
export const VERSO = desenhar(tampa, [
  { cor: TINTA },
  ...metalForte({ traco: TRACO.grosso, chanfro: 3 }),
  { cor: TINTA, recuo: 11, margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-trilho-sombra)', recuo: 13.5, margem: [0, 0, 4, 0] },
  { cor: 'var(--dv-metal-sombra)', recuo: 13.5, margem: [5, 0, 4, 0] },
])
export const CAIXA = desenhar(recortar({ corte: 16 }), [
  { cor: TINTA },
  ...metalForte({ margem: [0, 0, 5, 0], traco: TRACO.grosso }),
  { cor: TINTA, recuo: 11, margem: [0, 0, 5, 0] },
  { cor: 'var(--dv-folha)', recuo: 14, margem: [0, 0, 5, 0] },
])
export const DOBRADICA = desenhar(recortar({ corte: 3 }), metalForte({ chanfro: 4, espessura: 5 }))
