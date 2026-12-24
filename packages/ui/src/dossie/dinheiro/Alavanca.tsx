import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Carro, Punho } from './Artes'
import { FOCO_ALAVANCA, PLACA_ALAVANCA, TRAVA } from './formas'

/** Alavanca que confirma. É o botão de envio do formulário: Enter e clique fazem o mesmo.
    Travada, ela ainda aceita o puxão: tenta descer e volta, sem confirmar. */
export function Alavanca({ nome, travada, disabled, estado }: { nome: string; travada: boolean; disabled: boolean; estado?: string }) {
  return <button type="submit" className="dv-nativo dv-dinheiro-alavanca" aria-label={nome} title={nome}
    disabled={disabled} aria-disabled={travada || undefined} data-travada={travada || undefined} data-estado={estado}>
    <Moldura desenho={FOCO_ALAVANCA} className="dv-foco" />
    <Moldura desenho={PLACA_ALAVANCA} />
    {[0, 1, 2, 3].map(i => <b key={i} className="dv-dinheiro-rebite" />)}
    <i className="dv-dinheiro-fenda" />
    <i className="dv-dinheiro-haste" />
    <Carro />
    {travada && <span className="dv-dinheiro-trava" aria-hidden>
      <Moldura desenho={TRAVA} /><ParafusoForte tipo="fenda" giro={-40} tamanho={12} /><ParafusoForte tipo="fenda" giro={35} tamanho={12} />
    </span>}
    <Punho />
  </button>
}
