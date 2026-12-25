'use client'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { Bancada } from '../essencia/Bancada'
import { useBancada } from '../essencia/useBancada'

/** A bancada de manifestações no lugar da etapa e do trilho: ela precisa da tela inteira. */
export function BancadaDaCriacao() {
  return <Bancada ficha={useFichaAberta().estado.ficha!} aberta={useBancada()} />
}
