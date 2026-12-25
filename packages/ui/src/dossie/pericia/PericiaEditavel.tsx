'use client'

import { animate } from 'animejs/animation'
import { useId, useRef } from 'react'
import { Tecla } from '../identidade/Tecla'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Furo, Trinco } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { FOCO, FOCO_P, PLACA, PLACA_P } from './formas'
import { MarcaGrau } from './MarcaGrau'
import { edicao, type Grau } from './texto'

export type PropsPericiaEditavel = {
  nome: string
  /** Sigla do atributo, como "Brio". */
  atributo: string
  /** Zero é desmarcada. */
  grau: Grau
  /** Maior grau que dá para escolher agora. A regra decide. */
  maximo?: Grau
  /** Recebe o grau novo: marcar começa em 1, desmarcar volta a 0. */
  aoMudarGrau: (grau: Grau) => void
  /** Por que não dá para marcar ou subir, como "Sem vaga". Aparece na dica e para o leitor de tela. */
  motivo?: string
  /** Está marcada, mas não cabe em nenhuma vaga. O nome fica em alerta. */
  alerta?: string
  compacta?: boolean
  disabled?: boolean
}

/**
 * A placa da perícia em modo de edição, do mesmo tamanho da `Pericia`. A placa marca e desmarca;
 * as teclas, que só existem na marcada, escolhem o grau.
 */
export function PericiaEditavel({ nome, atributo, grau, maximo = 2, aoMudarGrau, motivo, alerta, compacta = false, disabled = false }: PropsPericiaEditavel) {
  const id = useId()
  const raiz = useRef<HTMLDivElement>(null)
  const { marcada, podeMarcar, podeDescer, podeSubir } = edicao(grau, maximo)
  const travada = disabled || !podeMarcar
  const aviso = [alerta, motivo].filter(Boolean).join('. ')
  const { vez } = useMudou(marcada)
  // Marcar fecha os trincos, que vêm de fora para dentro.
  useMovimento(raiz, () => {
    if (!vez || !marcada) return
    animate('.dv-trinco-e', { x: [-7, 0], duration: TEMPO.toque, ease: CURVA.bater })
    animate('.dv-trinco-d', { x: [7, 0], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vez])

  return <div ref={raiz} role="group" aria-label={`${nome}, ${atributo}`} data-marcada={marcada || undefined} data-alerta={!!alerta || undefined}
    data-compacta={compacta || undefined} title={aviso || undefined}
    className={`dv-pericia dv-pericia-editavel ${travada ? 'dv-desligada' : ''}`}>
    <div className="dv-placa">
      <Moldura desenho={compacta ? FOCO_P : FOCO} className="dv-foco" />
      <Moldura desenho={compacta ? PLACA_P : PLACA} />
      {/* O botão cobre a placa toda e fica por baixo das teclas. `aria-disabled` mantém o motivo ao alcance do teclado. */}
      <button type="button" className="dv-nativo dv-pericia-marcar" aria-pressed={marcada} aria-disabled={travada || undefined}
        aria-label={marcada ? `${nome}, treinada` : nome} aria-describedby={aviso ? id : undefined}
        onClick={() => { if (!travada) aoMudarGrau(marcada ? 0 : 1) }} />
      <Furo tamanho={compacta ? 7 : 9} />
      <MarcaGrau grau={grau} />
      <span className="dv-pericia-nome" data-longo={nome.length > 12 || undefined}><span>{nome}</span></span>
      {marcada
        ? <span className="dv-pericia-grau">
          <Tecla sinal="menos" rotulo={`Diminuir o grau de ${nome}`} disabled={disabled || !podeDescer} onClick={() => aoMudarGrau((grau - 1) as Grau)} />
          <output aria-label={`Grau de ${nome}`}>{grau}</output>
          <Tecla sinal="mais" rotulo={`Aumentar o grau de ${nome}`} disabled={disabled || !podeSubir} onClick={() => aoMudarGrau((grau + 1) as Grau)} />
        </span>
        : <><Divisoria /><span className="dv-pericia-atributo">{atributo}</span></>}
      <Furo tamanho={compacta ? 7 : 9} />
      {aviso && <span className="dv-oculto" id={id}>{aviso}</span>}
    </div>
    {marcada && <><span className="dv-trinco-e"><Trinco /></span><span className="dv-trinco-d"><Trinco /></span></>}
  </div>
}
