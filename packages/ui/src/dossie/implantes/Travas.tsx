import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { TRAVA } from './formas'

/** As duas travas laterais, meio para fora da borda. */
export const Travas = () => <>{['esq', 'dir'].map(lado => <span key={lado} className="dv-implantes-trava" data-lado={lado} aria-hidden>
  <Moldura desenho={TRAVA} /><ParafusoForte tipo="fenda" giro={-35} tamanho={14} /><ParafusoForte tipo="fenda" giro={40} tamanho={14} />
</span>)}</>
