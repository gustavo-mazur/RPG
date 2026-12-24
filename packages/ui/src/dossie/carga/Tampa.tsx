import { ParafusoForte } from '../pecas/ParafusoForte'
import { arqueado } from './arco'
import { numero } from './carga'

// Aba de chassi: tinta, lateral escura, fio de luz e face. Embaixo, a linha de tinta só existe quando abre.
const embaixo = { corteBase: 'var(--arco) * 14px', base: 'var(--arco) * 4px' }
const ABA = [
  { background: 'var(--dv-tinta)', clipPath: arqueado({ corte: 28, corteBase: 'var(--arco) * 16px' }) },
  { background: 'var(--dv-chassi-fundo)', clipPath: arqueado({ corte: 26, lado: 4, topo: 4, ...embaixo }) },
  { background: 'var(--dv-trilho)', clipPath: arqueado({ corte: 24, lado: 8, topo: 4, ...embaixo }) },
  { background: 'var(--dv-chassi-face)', clipPath: arqueado({ corte: 23, lado: 8, topo: 7, ...embaixo }) },
]
const PLACA = [
  { background: 'var(--dv-tinta)', clipPath: arqueado({ corte: 17 }) },
  { background: 'var(--dv-folha-sombra)', clipPath: arqueado({ corte: 16, lado: 3, topo: 3, base: '3px' }) },
  { background: 'var(--dv-folha)', clipPath: arqueado({ corte: 15, lado: 3, topo: 3, base: '6px' }) },
]

/** A tampa com a placa do título. Acima do limite as pontas sobem e as escoras aparecem. */
export function Tampa({ total, limite }: { total: number; limite: number | null }) {
  return <div className="dv-carga-tampa" aria-hidden>
    <span className="dv-carga-aba">{ABA.map((s, i) => <i key={i} style={s} />)}</span>
    <div className="dv-carga-placa">
      <span className="dv-carga-chapa">{PLACA.map((s, i) => <i key={i} style={s} />)}</span>
      <ParafusoForte tipo="liso" tamanho={14} />
      <p className="dv-carga-titulo">
        <span>Carga</span> <b>{numero(total)}</b>{limite !== null && <> <span className="dv-carga-de">de</span> <b>{numero(limite)}</b></>}
      </p>
      <ParafusoForte tipo="liso" tamanho={14} />
    </div>
  </div>
}
