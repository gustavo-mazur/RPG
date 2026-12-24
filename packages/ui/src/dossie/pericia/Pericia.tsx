'use client'

import { animate } from 'animejs/animation'
import type { ReactNode } from 'react'
import { IconeDado } from '../icones/Icone'
import type { Faces } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useDeslize } from '../movimento/useDeslize'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Furo, Plaqueta, Trinco } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { BERCO, FOCO, GAVETA, PLACA } from './formas'
import { MarcaGrau } from './MarcaGrau'
import { comSinal, descrever, type Grau } from './texto'
import { useGaveta } from './useGaveta'

export type PropsPericia = {
  nome: string
  /** Sigla do atributo, como "Brio". */
  atributo: string
  grau: Grau
  /** Todos os dados do teste, de 0 a 5, já com o do atributo. */
  dados: readonly Faces[]
  /** Bônus ou penalidade em vigor. Zero não aparece. */
  ajuste?: number
  escolhida?: boolean
  /** Total do último teste. */
  resultado?: number | null
  aoEscolher: () => void
  disabled?: boolean
  /** Prende a gaveta aberta ou fechada. Sem valor, ela obedece ao ponteiro, ao foco e ao toque. */
  aberta?: boolean
}

/**
 * Perícia em gaveta, folha 12. A gaveta sai de baixo da placa e passa por cima do que estiver depois:
 * a altura da peça na página nunca muda.
 */
export function Pericia({ nome, atributo, grau, dados, ajuste = 0, escolhida = false, resultado = null, aoEscolher, disabled = false, aberta: presa }: PropsPericia) {
  const { aberta: solta, eventos } = useGaveta('.dv-gaveta', escolhida, aoEscolher)
  const aberta = !disabled && (presa ?? solta)
  const { vez } = useMudou(resultado)
  const raiz = eventos.ref

  useDeslize(raiz, '.dv-gaveta', aberta)
  useDeslize(raiz, '.dv-trinco-e', `${aberta} ${escolhida}`)
  useDeslize(raiz, '.dv-trinco-d', `${aberta} ${escolhida}`)
  useMovimento(raiz, () => {
    if (vez === 0 || resultado === null) return
    animate('.dv-plaqueta', { scale: [1.35, 1], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vez])

  const mostraResultado = escolhida && resultado !== null
  // Escolhida e aberta, os dados descem para os berços. Fechada, a placa mostra o que importa agora.
  const naPlaca = !escolhida || !aberta
  return <button type="button" {...eventos} disabled={disabled} aria-pressed={escolhida}
    aria-label={descrever({ nome, ajuste, atributo, grau, dados, resultado: mostraResultado ? resultado : null })}
    data-aberta={aberta || undefined} data-muitos={dados.length > 3 || undefined}
    className={`dv-nativo dv-pericia ${disabled ? 'dv-desligada' : ''}`}>
    <span className="dv-gaveta">
      <Moldura desenho={GAVETA} />
      <i className="dv-corredica" /><i className="dv-corredica" />
      {mostraResultado && <><Plaqueta>{resultado}</Plaqueta><Divisoria /></>}
      <span className="dv-bercos">
        {dados.map((faces, i) => <span key={i} className="dv-berco"><Moldura desenho={BERCO} /><IconeDado faces={faces} tamanho={23} /></span>)}
        {!dados.length && <span className="dv-sem-dados">Sem dados</span>}
      </span>
    </span>
    <span className="dv-placa">
      <Moldura desenho={FOCO} className="dv-foco" />
      <Moldura desenho={PLACA} />
      <Furo tamanho={9} />
      <MarcaGrau grau={grau} />
      <span className="dv-pericia-nome" data-longo={nome.length > 12 || undefined}><span>{nome}</span>{ajuste !== 0 && <b>{comSinal(ajuste)}</b>}</span>
      <Divisoria />
      <span className="dv-pericia-atributo">{atributo}</span>
      <span className="dv-pericia-dados">
        {naPlaca && (mostraResultado ? <Plaqueta>{resultado}</Plaqueta> : dados.map((faces, i) => <IconeDado key={i} faces={faces} tamanho={dados.length > 3 ? 15 : 18} />))}
      </span>
      <Furo tamanho={9} />
    </span>
    {escolhida && <><span className="dv-trinco-e"><Trinco /></span><span className="dv-trinco-d"><Trinco /></span></>}
  </button>
}

/** Grade de perícias: duas colunas, ou uma quando o espaço é estreito. Cada filho é um `<li>`. */
export const Pericias = ({ rotulo, children }: { rotulo: string; children: ReactNode }) =>
  <div className="dv-pericias"><ul aria-label={rotulo}>{children}</ul></div>
