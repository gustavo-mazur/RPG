'use client'

import '@rpg/ui/src/dossie'
import { useState } from 'react'
import type { Faces, NomeAtributo } from '@rpg/ui/src/dossie'
import { DistribuirAtributos } from '@rpg/ui/src/dossie/distribuir'

import { Estados } from './Estados'
import '../../galeria.css'
import './distribuir.css'

type Valores = Record<Exclude<NomeAtributo, 'ser'>, number>
// Contas de exemplo, de regras/01_personagem. A peça não sabe nenhuma delas.
const DADOS: (Faces | null)[] = [null, null, 4, 6, 8, 10]
const SER = (v: Valores) => Math.ceil((v.brio + v.cognicao + Math.max(v.forca, v.destreza, v.vigor)) / 3)

function Viva({ inicio, total, maximo = 3, minimo = 1, sobre = 'vigor', id }: { inicio: Valores; total: number; maximo?: number; minimo?: number; sobre?: NomeAtributo | null; id: string }) {
  const [v, setV] = useState(inicio)
  const [sobrecarga, setSobrecarga] = useState<NomeAtributo | null>(sobre)
  const nomes = Object.keys(v) as (keyof Valores)[]
  const ser = SER(v), maior = Math.max(v.forca, v.destreza, v.vigor)
  return <div id={id}>
    <DistribuirAtributos atributos={nomes.map(n => ({ atributo: n, valor: v[n], dado: DADOS[v[n]] ?? null }))}
      ser={{ valor: ser, dado: DADOS[ser] ?? null, nota: `Ser ${ser} = (Brio ${v.brio} + Cognição ${v.cognicao} + maior físico ${maior}) ÷ 3, arredondado para cima.` }}
      livres={total - nomes.reduce((s, n) => s + v[n], 0)} minimo={minimo} maximo={maximo}
      sobrecarga={sobrecarga} aoEscolherSobrecarga={setSobrecarga} aoMudar={(n, valor) => setV(a => ({ ...a, [n]: valor }))} />
  </div>
}

export function GaleriaDistribuir() {
  return <main className="dv gal">
    <div className="gal-distribuir">
      <h1>Distribuir atributos</h1>
      <section className="gal-bloco">
        <h2>Para mexer: nível 1, 4 pontos, de 1 a 3</h2>
        <Viva id="viva" inicio={{ forca: 2, destreza: 1, vigor: 3, cognicao: 1, brio: 1 }} total={9} />
      </section>
      <section className="gal-bloco" id="estados">
        <h2>Estados da folha</h2>
        <Estados />
      </section>
      <section className="gal-bloco">
        <h2>Máximo do nível 10: todos em 5</h2>
        <Viva id="alto" inicio={{ forca: 5, destreza: 5, vigor: 5, cognicao: 4, brio: 5 }} total={25} maximo={5} />
      </section>
      <section className="gal-bloco">
        <h2>Tudo em zero, com mínimo 0</h2>
        <Viva id="zero" inicio={{ forca: 0, destreza: 0, vigor: 0, cognicao: 0, brio: 0 }} total={14} minimo={0} sobre={null} />
      </section>
    </div>
  </main>
}
