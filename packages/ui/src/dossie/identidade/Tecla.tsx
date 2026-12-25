import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { TECLA } from './formas'
import { Rebite } from './metais'

/** Tecla quadrada de metal dos medidores, folhas 04 a 06. Usa os mesmos estados de `dv-botao`. */
export function Tecla({ sinal, rotulo, disabled = false, onClick, tabIndex }: { sinal: 'mais' | 'menos'; rotulo: string; disabled?: boolean; onClick?: () => void; tabIndex?: number }) {
  return <button type="button" disabled={disabled} onClick={onClick} tabIndex={tabIndex} aria-label={rotulo} className={`dv-nativo dv-botao dv-medidor-tecla ${disabled ? 'dv-desligada' : ''}`}>
    <Moldura desenho={TECLA.foco} className="dv-foco" />
    <Moldura desenho={TECLA.lateral} />
    <span className="dv-tampa">
      <Moldura desenho={TECLA.tampa} />
      {[0, 1, 2, 3].map(i => <Rebite key={i} tamanho={4.5} />)}
      <Icone nome={sinal} tamanho={18} />
    </span>
  </button>
}
