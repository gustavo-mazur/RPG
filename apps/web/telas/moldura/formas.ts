import { entrePontas, recortar } from '@rpg/ui/src/dossie/moldura/contorno'
import { folha } from '@rpg/ui/src/dossie/moldura/materiais'
import { desenhar } from '@rpg/ui/src/dossie/moldura/Moldura'

/** Área útil: aro de metal preso no chassi e a mesa por dentro, como em volta da Tela A. */
export const MESA = desenhar(recortar({ corte: 26, base: entrePontas(120, 6) }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-metal) calc(100% - 26px), var(--dv-trilho) 0)', recuo: 2.5 },
  { cor: 'var(--dv-trilho-sombra)', recuo: 5, margem: [2, 0, 0, 0] },
  { cor: 'var(--dv-tinta)', recuo: 9 },
  { cor: 'var(--dv-mesa)', recuo: 11.5 },
])

const papel = recortar({ corte: 14 })
export const FOLHA = desenhar(papel, [{ cor: 'var(--dv-tinta)' }, ...folha({ margem: [0, 0, 7, 0], fio: 7 })])

/** Etiqueta âmbar de aviso. */
export const ETIQUETA = desenhar(recortar({ corte: 9 }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'var(--dv-alerta)', recuo: 2, margem: [0, 0, 4, 0] },
])
