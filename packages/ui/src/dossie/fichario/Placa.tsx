import { Moldura } from '../moldura/Moldura'
import { PLACA, PLACA_ESCURA, PLACA_FOCO } from './formas'
import { PEDACOS, TRACO_DO_RASGO } from './mover'
import { nomeDaNota, type NotaDoFichario } from './logica'
import { Prendedor } from './Prendedor'

export function Placa({ nota, escolhida, aoEscolher, estado }: {
  nota: NotaDoFichario
  escolhida: boolean
  aoEscolher: () => void
  /** Só para a galeria: `cima`, `foco` ou `rasgada`. */
  estado?: 'cima' | 'foco' | 'rasgada'
}) {
  const miolo = <>
    <span className="dv-fichario-furos" aria-hidden><i /><i /></span>
    <span className="dv-fichario-titulo">{nomeDaNota(nota)}</span>
  </>
  // A placa já rasgada, parada: os mesmos pedaços que a animação separa.
  if (estado === 'rasgada') return <li className="dv-fichario-item" data-rasgando data-estado={estado} aria-label={`${nomeDaNota(nota)}, excluída`}>
    <span className="dv-fichario-placa" aria-hidden />
    {PEDACOS.map(([classe, recorte]) => <span key={classe} className={`dv-fichario-parte ${classe}`} aria-hidden>
      <span className="dv-fichario-placa" style={{ clipPath: recorte }}><Moldura desenho={PLACA} />{miolo}</span>
      <svg className="dv-fichario-rasgo" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={TRACO_DO_RASGO} /></svg>
    </span>)}
  </li>
  return <li className="dv-fichario-item" data-nota={nota.id} data-fixada={nota.fixada || undefined} data-estado={estado}>
    <button type="button" className="dv-nativo dv-fichario-placa" data-escolhida={escolhida || undefined} aria-current={escolhida || undefined} onClick={aoEscolher}>
      <Moldura desenho={PLACA_FOCO} className="dv-foco" />
      <Moldura desenho={escolhida ? PLACA_ESCURA : PLACA} />
      {miolo}
      {nota.fixada && <span className="dv-oculto">, fixada</span>}
    </button>
    <Prendedor fixada={!!nota.fixada} />
  </li>
}
