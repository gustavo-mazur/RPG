'use client'
import { useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { emptySheet } from '@rpg/rules'
import { comDados, NENHUM } from '../../../../telas/rolagem/livre'
import { LIVRE, RolagemLivre } from '../../../../telas/rolagem/RolagemLivre'

const FICHA = { ...emptySheet(), name: 'Mesa de teste' }
const INICIO = { ...LIVRE, escolha: comDados(comDados(NENHUM, 20, 1), 6, 2) }

/** A rolagem livre sozinha, já aberta e com dados escolhidos. */
export function MesaDeDados() {
  const [aberto, abrir] = useState(true)
  const [livre, mudar] = useState(INICIO)
  return <main className="dv" style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh' }}>
    <Botao onClick={() => abrir(true)}>Abrir a mesa de dados</Botao>
    <RolagemLivre s={FICHA} aberto={aberto} aoFechar={() => abrir(false)} livre={livre} mudar={mudar} />
  </main>
}
