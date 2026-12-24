'use client'

import type { CSSProperties } from 'react'
import { Cartucho, VagaDeCartucho } from '../cartuchos'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { ENCAIXE } from './formas'
import { colunas, type PecaDaBancada } from './tipos'

export type Alvo = 'forma' | number
type Encaixe = { alvo: Alvo; titulo: string; peca?: PecaDaBancada }

/** Os encaixes e os cabos que ligam os cartuchos aos cursores. */
export function Circuito({ encaixes, novo, disabled, aoAbrir }: {
  encaixes: Encaixe[]
  /** Encaixe que acabou de receber um cartucho. */
  novo: Alvo | null
  disabled: boolean
  aoAbrir: (alvo: Alvo) => void
}) {
  const n = colunas(encaixes.length)
  return <ul className="dv-bancada-circuito" aria-label="Cartuchos" data-muitas={n > 2 || undefined} style={{ '--colunas': n } as CSSProperties}>
    {encaixes.map(({ alvo, titulo, peca }, i) => {
      const tipo = alvo === 'forma' ? 'forma' as const : 'efeito' as const
      const papel = alvo === 'forma' ? 'forma' : alvo === 0 ? 'efeito principal' : 'efeito adicional'
      return <li key={alvo} data-alvo={alvo} data-fileira={i < n ? 'cima' : 'baixo'} data-ligado={!!peca || undefined} data-peca={peca?.id} style={{ gridColumn: i % n + 1, gridRow: i < n ? 1 : 3 }}>
        <Moldura desenho={ENCAIXE} />
        {[0, 1, 2, 3].map(p => <ParafusoForte key={p} tipo={p % 3 ? 'fenda' : 'cruz'} giro={[-35, 40, 20, -15][p]} tamanho={15} />)}
        <span className="dv-bancada-papel" aria-hidden>{titulo}</span>
        {peca
          ? <Cartucho key={peca.id} tipo={tipo} nome={peca.nome} icone={peca.icone} compacta disabled={disabled} entrando={novo === alvo}
              rotulo={`Trocar ${peca.nome}, ${papel}`} aoEscolher={() => aoAbrir(alvo)} />
          : <VagaDeCartucho tipo={tipo} compacta disabled={disabled} rotulo={`Adicionar ${papel}`} aoEscolher={() => aoAbrir(alvo)} />}
      </li>
    })}
  </ul>
}
