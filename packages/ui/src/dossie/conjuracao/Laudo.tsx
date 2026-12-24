import type { Faces } from '../icones/geometria'
import { IconeDado } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { comSinal } from '../pericia/texto'
import { DADO_CONTA } from './formasFicha'

export type LaudoDeTeste = {
  /** Muda a cada teste, para o mesmo resultado repetido também ser anunciado e animado. */
  id: string | number
  nome: string
  dados: readonly { faces: Faces; valor: number; /** Entra no total. */ conta: boolean }[]
  /** Bônus ou penalidade. Zero não aparece. */
  ajuste?: number
  total: number
  /** Conclusão em texto, como "Passou na DT 12". */
  veredito?: string
}

export const descreverLaudo = ({ nome, dados, ajuste = 0, total, veredito }: LaudoDeTeste) => {
  const lista = (conta: boolean) => dados.filter(d => d.conta === conta).map(d => `${d.valor} no d${d.faces}`).join(', ')
  return [`${nome}: total ${total}`, lista(true) && `contam ${lista(true)}`, lista(false) && `não contam ${lista(false)}`, ajuste !== 0 && `ajuste ${comSinal(ajuste)}`, veredito].filter(Boolean).join('. ')
}

/** Miolo da ficha quando ela mostra um teste. */
export const MioloDoLaudo = ({ dados, ajuste = 0, total, veredito }: LaudoDeTeste) => <>
  <ul className="dv-laudo-dados" data-muitos={dados.length > 5 || undefined}>
    {dados.map((d, i) => <li key={i} data-fora={!d.conta || undefined}>
      <span className="dv-laudo-dado">{d.conta && <Moldura desenho={DADO_CONTA} />}{d.valor}</span>
      <small><IconeDado faces={d.faces} tamanho={13} />{d.conta ? `d${d.faces}` : dados.length > 5 ? 'Fora' : 'Não conta'}</small>
    </li>)}
    {!dados.length && <li className="dv-laudo-sem">Sem dados</li>}
  </ul>
  <p className="dv-laudo-total">
    {ajuste !== 0 && <span>Ajuste <b>{comSinal(ajuste)}</b></span>}
    <span>Total <strong>{total}</strong></span>
    {veredito && <em>{veredito}</em>}
  </p>
</>
