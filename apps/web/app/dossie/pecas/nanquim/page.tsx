import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import '@rpg/ui/src/dossie'
import { recortar } from '@rpg/ui/src/dossie/moldura/contorno'
import { desenhar, Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { chassiForte, folhaForte, metalForte, poco } from '@rpg/ui/src/dossie/moldura/nanquim'
import { ParafusoForte } from '@rpg/ui/src/dossie/pecas/ParafusoForte'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · nanquim', robots: { index: false } }
const PAINEL = desenhar(recortar({ corte: 24 }), [...chassiForte(), ...folhaForte({ margem: [15, 15, 25, 15], contorno: recortar({ corte: 16 }), fio: 6 })])
const PLACA = desenhar(recortar({ corte: 14 }), metalForte())
const BURACO = desenhar(recortar({ corte: 12 }), poco())

/** Materiais com o traço das folhas. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><h1>Nanquim</h1>
    <div id="amostra" style={{ position: 'relative', isolation: 'isolate', width: 620, height: 300, display: 'flex', gap: 20, padding: 50, boxSizing: 'border-box' }}>
      <Moldura desenho={PAINEL} />
      {[PLACA, BURACO].map((d, i) => <div key={i} style={{ position: 'relative', isolation: 'isolate', flex: 1, display: 'flex', justifyContent: 'space-between', padding: 14 }}>
        <Moldura desenho={d} /><ParafusoForte /><ParafusoForte tipo="fenda" giro={-40} /><ParafusoForte tipo="liso" /></div>)}
    </div>
  </main>
}
