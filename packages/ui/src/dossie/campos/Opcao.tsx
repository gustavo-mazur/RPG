import { useId } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Trava } from './Ferragens'
import { OPCAO, OPCAO_FOCO, RESERVA } from './formas'
import type { OpcaoDeEscolha } from './logica'

/** Uma opção da janela: é um rádio nativo, então as setas já funcionam. */
export function Opcao({ opcao, grupo, escolhida, afundada, aoMarcar, aoConfirmar, 'data-estado': estado }: {
  opcao: OpcaoDeEscolha
  grupo: string
  escolhida: boolean
  /** Escolha confirmada: a placa afunda e escurece antes de a janela subir. */
  afundada?: boolean
  aoMarcar: () => void
  /** Duplo clique ou Enter. */
  aoConfirmar: () => void
  'data-estado'?: string
}) {
  const id = useId()
  const { nome, frase, icone, indisponivel } = opcao
  return <label className={`dv-campos-opcao ${indisponivel ? 'dv-campos-falta' : ''}`} data-escolhida={escolhida || undefined}
    data-afundada={afundada || undefined} data-estado={estado} onDoubleClick={indisponivel ? undefined : aoConfirmar}>
    <input type="radio" className="dv-oculto" name={grupo} value={opcao.id} checked={escolhida} disabled={!!indisponivel}
      aria-labelledby={`${id}n`} aria-describedby={`${frase ? `${id}f ` : ''}${indisponivel ? `${id}i` : ''}` || undefined}
      onChange={aoMarcar} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); aoConfirmar() } }} />
    <Moldura desenho={OPCAO_FOCO} className="dv-foco" />
    <Moldura desenho={OPCAO} />
    {indisponivel ? <ParafusoForte tipo="liso" tamanho={13} className="dv-campos-rebite" /> : <Trava lado="e" />}
    {icone && <span className="dv-campos-opcao-icone" aria-hidden>{icone}</span>}
    <span className="dv-campos-opcao-texto">
      <strong id={`${id}n`}>{nome}</strong>
      {frase && <span id={`${id}f`}>{frase}</span>}
    </span>
    {indisponivel
      ? <span className="dv-campos-reserva" id={`${id}i`}><Moldura desenho={RESERVA} />
        <ParafusoForte tipo="liso" tamanho={11} /><b>{indisponivel}</b><ParafusoForte tipo="liso" tamanho={11} /></span>
      : <Trava lado="d" />}
  </label>
}
