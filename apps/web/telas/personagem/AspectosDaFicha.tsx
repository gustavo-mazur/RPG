'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { Botao, RodaDeAspectos, type Aspecto } from '@rpg/ui/src/dossie'
import { rodaDeAspectos } from '../../traducao/atributos'
import { textoDoAspecto, treinamento } from '../../traducao/personagem'
import { ASPECTOS_DA_PECA } from '../../traducao/vocabulario'

/** O aspecto mais alto, que já vem escolhido na roda. */
export const maiorAspecto = (s: Sheet): Aspecto =>
  ASPECTOS_DA_PECA.daPeca.reduce((maior, a) => s.aspects[ASPECTOS_DA_PECA.de(a)] > s.aspects[ASPECTOS_DA_PECA.de(maior)] ? a : maior)

/** A roda para ler. Ao lado da placa ficam os três aspectos de treinamento e a porta para o que o escolhido abre. */
export function AspectosDaFicha({ ficha, aoVer }: { ficha: Sheet; aoVer: (aspecto: Aspecto) => void }) {
  const [escolhido, escolher] = useState<Aspecto | null>(() => maiorAspecto(ficha))
  const { todos } = treinamento(ficha)
  const { valores, limite } = rodaDeAspectos(ficha)
  return <section className="personagem-roda" aria-label="Aspectos">
    <RodaDeAspectos valores={valores} limite={limite} escolhido={escolhido} aoEscolher={escolher} />
    <div className="personagem-roda-alto">
      <h2>Aspectos</h2>
      <p>Treinam perícias: <b>{todos.join(', ') || 'nenhum'}</b></p>
    </div>
    <div className="personagem-roda-baixo">
      {escolhido ? <Botao onClick={() => aoVer(escolhido)}>Sobre {textoDoAspecto(escolhido).nome}</Botao> : <p>Escolha um aspecto na roda.</p>}
    </div>
  </section>
}
