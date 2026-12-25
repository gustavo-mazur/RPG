'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import { DistribuirAtributos } from '@rpg/ui/src/dossie'
import { distribuicao, escolherSobrecarga, mudarAtributo } from '../../traducao/atributos'
import { AspectosEmEdicao } from './AspectosEmEdicao'
import { EscolherHabilidade } from './EscolherHabilidade'
import { EscolherPericias } from './EscolherPericias'
import { HabilidadesEmEdicao } from './HabilidadesEmEdicao'
import { PericiasEmEdicao } from './PericiasEmEdicao'
import type { Mudar } from './useEdicao'

/** A aba inteira em edição. `ficha` é a prévia: tudo o que aparece já está recalculado. */
export function Edicao({ ficha, mudar }: { ficha: Sheet; mudar: Mudar }) {
  const [popup, abrir] = useState<'pericias' | 'habilidade' | null>(null)
  const fechar = () => abrir(null)
  return <>
    <div className="personagem-lado">
      <div className="personagem-distribuir">
        <DistribuirAtributos {...distribuicao(ficha)} aoMudar={(atributo, valor) => mudar(s => mudarAtributo(s, atributo, valor))}
          aoEscolherSobrecarga={atributo => mudar(() => escolherSobrecarga(atributo))} />
      </div>
      <PericiasEmEdicao ficha={ficha} mudar={mudar} aoEscolher={() => abrir('pericias')} />
    </div>
    <div className="personagem-lado">
      <AspectosEmEdicao ficha={ficha} mudar={mudar} />
      <HabilidadesEmEdicao ficha={ficha} mudar={mudar} aoEscolher={() => abrir('habilidade')} />
    </div>
    <EscolherPericias ficha={ficha} mudar={mudar} aberta={popup === 'pericias'} aoFechar={fechar} />
    <EscolherHabilidade ficha={ficha} mudar={mudar} aberta={popup === 'habilidade'} aoFechar={fechar} />
  </>
}
