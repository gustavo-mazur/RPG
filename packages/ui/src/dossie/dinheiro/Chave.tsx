import { useId } from 'react'
import { Moldura } from '../moldura/Moldura'
import type { Tipo } from './conta'
import { CHAVE, CHAVE_POCO, CURSOR, FOCO_CHAVE } from './formas'

const TIPOS = [{ id: 'saida', nome: 'Saída' }, { id: 'entrada', nome: 'Entrada' }] as const

/** Saída ou entrada: dois rádios nativos numa placa de metal, com o cursor embaixo. */
export function Chave({ valor, aoMudar, disabled }: { valor: Tipo; aoMudar: (tipo: Tipo) => void; disabled: boolean }) {
  const nome = useId()
  return <fieldset className="dv-nativo dv-dinheiro-chave" data-tipo={valor} disabled={disabled}>
    <legend className="dv-oculto">Movimentação</legend>
    <Moldura desenho={FOCO_CHAVE} className="dv-foco" />
    <Moldura desenho={CHAVE} />
    <div className="dv-dinheiro-chave-poco">
      <Moldura desenho={CHAVE_POCO} />
      <i className="dv-dinheiro-chave-marca" aria-hidden />
      {TIPOS.map(t => <label key={t.id}>
        <input type="radio" className="dv-oculto" name={nome} value={t.id} checked={t.id === valor} onChange={() => aoMudar(t.id)} />
        <span>{t.nome}</span>
      </label>)}
    </div>
    <b className="dv-dinheiro-rebite" /><b className="dv-dinheiro-rebite" />
    <span className="dv-dinheiro-cursor" aria-hidden><Moldura desenho={CURSOR} /></span>
  </fieldset>
}
