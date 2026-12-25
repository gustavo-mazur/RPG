'use client'
import { useState } from 'react'
import { aspectLimit, calculate } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { Botao, RodaDeAspectos, type Aspecto } from '@rpg/ui/src/dossie'
import { mudarAspecto, rodaDeAspectos } from '../../traducao/atributos'
import { alternarTreino, treinamento } from '../../traducao/personagem'
import { maiorAspecto } from './AspectosDaFicha'
import type { Mudar } from './useEdicao'

/** A roda com as teclas, os pontos que restam e o desempate do treinamento. */
export function AspectosEmEdicao({ ficha, mudar }: { ficha: Sheet; mudar: Mudar }) {
  const [escolhido, escolher] = useState<Aspecto | null>(() => maiorAspecto(ficha))
  const livres = calculate(ficha).aspectsLeft, { fixos, empatados, faltam } = treinamento(ficha)
  return <section className="personagem-roda" aria-label="Distribuir aspectos">
    <RodaDeAspectos {...rodaDeAspectos(ficha, escolhido)} editavel aoEscolher={escolher}
      aoMudar={(aspecto, valor) => mudar(s => mudarAspecto(s, aspecto, valor))} />
    <div className="personagem-roda-alto">
      <h2>Aspectos</h2>
      <p role="status" data-falta={livres !== 0 || undefined}><b>Pontos livres: {livres}</b>, até {aspectLimit} por aspecto</p>
    </div>
    <div className="personagem-roda-baixo">
      <p data-falta={faltam > 0 || undefined}>Treinam perícias: {fixos.length > 0 && <b>{fixos.join(', ')}</b>}
        {empatados.length > 0 && <>{fixos.length > 0 && ' e '}{faltam ? `escolha mais ${faltam}` : 'no empate'}</>}</p>
      {empatados.length > 0 && <div role="group" aria-label="Desempate dos aspectos de treinamento" className="personagem-empate">
        {empatados.map(({ aspecto, nome, escolhido, pode }) => <Botao key={aspecto} tipo="pequeno" aria-pressed={escolhido} disabled={!pode}
          onClick={() => mudar(s => alternarTreino(s, aspecto))}>{escolhido ? '✓ ' : ''}{nome}</Botao>)}
      </div>}
    </div>
  </section>
}
