'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import type { Aspecto, NomeAtributo } from '@rpg/ui/src/dossie'
import { AspectosDaFicha } from './AspectosDaFicha'
import { Explicacao, type Assunto } from './Explicacao'
import { HabilidadesDaFicha } from './HabilidadesDaFicha'
import { Identidade } from './Identidade'
import { PericiasDaFicha } from './PericiasDaFicha'

/** A aba só para ler. Tocar em um atributo, uma perícia ou um aspecto abre o que o livro diz dele. */
export function Leitura({ ficha }: { ficha: Sheet }) {
  const [assunto, explicar] = useState<Assunto | null>(null)
  return <div className="personagem">
    <Identidade ficha={ficha} />
    <AspectosDaFicha ficha={ficha} aoVer={(aspecto: Aspecto) => explicar({ tipo: 'aspecto', aspecto })} />
    <HabilidadesDaFicha ficha={ficha} />
    <PericiasDaFicha ficha={ficha} aoVerPericia={id => explicar({ tipo: 'pericia', id })}
      aoVerAtributo={(atributo: NomeAtributo) => explicar({ tipo: 'atributo', atributo })} />
    <Explicacao ficha={ficha} assunto={assunto} aoFechar={() => explicar(null)} />
  </div>
}
