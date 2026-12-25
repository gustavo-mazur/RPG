'use client'
import { useState } from 'react'
import type { Sheet } from '@rpg/schemas'
import type { TipoDePeca } from '../../traducao/essencia'
import { Baralho } from './Baralho'
import { Conhecidos } from './Conhecidos'
import { EscolherPeca } from './EscolherPeca'
import { Identidade } from './Identidade'
import { Manifestacoes } from './Manifestacoes'
import { SobreAPeca, type Peca } from './SobreAPeca'
import type { Montagem } from './useBancada'
import type { Mudar } from './useMudar'
import { TECNICAS } from './useVoltaDaBancada'
import './essencia.css'

/** A roleta, o que é conhecido, as manifestações e o baralho, com os popups deles. Serve à aba e à etapa da criação. */
export function PartesDaEssencia({ ficha, mudar, aoMontar, compacta }: { ficha: Sheet; mudar: Mudar; aoMontar: (montagem: Montagem) => void; compacta?: boolean }) {
  const [peca, ver] = useState<Peca | null>(null)
  const [adicionando, adicionar] = useState<TipoDePeca | null>(null)
  return <>
    <div className="essencia">
      <Identidade ficha={ficha} mudar={mudar} aoAdicionar={adicionar} compacta={compacta} />
      <Conhecidos ficha={ficha} aoVer={ver} aoAdicionar={adicionar} />
      <div className="essencia-tecnicas" id={TECNICAS} tabIndex={-1} role="group" aria-label="Manifestações da ficha"><Manifestacoes ficha={ficha} aoMontar={aoMontar} /></div>
      <Baralho ficha={ficha} mudar={mudar} />
    </div>
    <SobreAPeca ficha={ficha} mudar={mudar} peca={peca} aoFechar={() => ver(null)} />
    <EscolherPeca ficha={ficha} mudar={mudar} tipo={adicionando} aoFechar={() => adicionar(null)} />
  </>
}
