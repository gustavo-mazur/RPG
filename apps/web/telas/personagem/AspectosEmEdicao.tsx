'use client'
import { useState, type ReactNode } from 'react'
import { aspectLimit, calculate } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { RodaDeAspectos, type Aspecto } from '@rpg/ui/src/dossie'
import { mudarAspecto, rodaDeAspectos } from '../../traducao/atributos'
import { maiorAspecto } from './AspectosDaFicha'
import { Treinamento } from './Treinamento'
import type { Mudar } from './useEdicao'

/** A roda com as teclas, os pontos que restam e o desempate do treinamento. */
export function AspectosEmEdicao({ ficha, mudar, rodape }: { ficha: Sheet; mudar: Mudar; /** O que fica embaixo da placa. Sem ele, o desempate do treinamento. */ rodape?: (aspecto: Aspecto | null) => ReactNode }) {
  const [escolhido, escolher] = useState<Aspecto | null>(() => maiorAspecto(ficha))
  const livres = calculate(ficha).aspectsLeft
  return <section className="personagem-roda" aria-label="Distribuir aspectos">
    <RodaDeAspectos {...rodaDeAspectos(ficha, escolhido)} editavel aoEscolher={escolher}
      aoMudar={(aspecto, valor) => mudar(s => mudarAspecto(s, aspecto, valor))} />
    <div className="personagem-roda-alto">
      <h2>Aspectos</h2>
      <p role="status" data-falta={livres !== 0 || undefined}><b>Pontos livres: {livres}</b>, até {aspectLimit} por aspecto</p>
    </div>
    <div className="personagem-roda-baixo">
      {rodape ? rodape(escolhido) : <Treinamento ficha={ficha} mudar={mudar} />}
    </div>
  </section>
}
