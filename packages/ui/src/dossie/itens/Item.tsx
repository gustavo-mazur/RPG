'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef, type ComponentProps, type ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Cinta } from './Cinta'
import type { TipoDeItem } from './desenhos'
import { ARO, ESPUMA, FICHA, FICHA_ESCOLHIDA, FOCO_ITEM, PLACA, PLACA_ALERTA, PLACA_EM_USO, TRAVA } from './formas'
import { ObjetoDoTipo } from './ObjetoDoTipo'
import { descreverItem, textoDosEspacos } from './texto'

/** `data-estado` força um estado visual (`cima`, `apertado` ou `foco`). Só a galeria usa. */
type Nativo = Omit<ComponentProps<'button'>, 'children' | 'ref' | 'aria-label' | 'aria-pressed'> & { 'data-estado'?: string }

export type PropsItem = {
  nome: string
  tipo: TipoDeItem
  descricao?: string
  /** Total ocupado, já contando a quantidade. `null` = o jogador não definiu. */
  espacos: number | null
  quantidade?: number
  /** Fica só o recorte na espuma. */
  emUso?: boolean
  /** Só avisa; aparece na placa quando o item está em uso. */
  semProficiencia?: boolean
  escolhido?: boolean
  /** Só o estojo e a placa, sem nome nem descrição à vista. */
  compacto?: boolean
}

const Rebite = () => <ParafusoForte tipo="liso" tamanho={13} />

/** A caixa de metal com as travas e os parafusos, igual no item e na vaga. */
export const Estojo = ({ children }: { children: ReactNode }) => <>
  <Moldura desenho={FOCO_ITEM} className="dv-foco" />
  <span className="dv-itens-caixa">
    <Moldura desenho={ARO} />
    {[0, 1, 2, 3].map(i => <Rebite key={i} />)}
    {children}
  </span>
  <span className="dv-itens-travas" aria-hidden>{[0, 1].map(i => <span key={i}><Moldura desenho={TRAVA} /><i /><i /></span>)}</span>
</>

/** Um item da mochila, folha 26: a cinta abre e o objeto sai da espuma. */
export function Item({ nome, tipo, descricao, espacos, quantidade = 1, emUso = false, semProficiencia = false, escolhido = false, compacto = false, disabled, className = '', ...nativo }: PropsItem & Nativo) {
  const raiz = useRef<HTMLButtonElement>(null)
  const titulo = nome.trim() || 'Sem nome'
  const longo = titulo.length > 28 || titulo.split(/\s+/).some(p => p.length > 13)
  const { vez } = useMudou(emUso)

  // Pôr em uso tira o objeto do cartão; guardar o traz de volta. A cinta e o repouso são do CSS.
  useMovimento(raiz, () => {
    if (vez === 0) return
    const alvo = '.dv-itens-solto'
    if (emUso) createTimeline()
      .add(alvo, { y: [0, 6], duration: TEMPO.toque, ease: CURVA.assentar })
      .add(alvo, { y: [6, -92], rotate: [0, -7], duration: TEMPO.medio, ease: CURVA.sair })
      .add(alvo, { opacity: [1, 0], duration: TEMPO.toque, ease: CURVA.sair }, TEMPO.medio)
    else createTimeline()
      .add(alvo, { y: [-92, 0], rotate: [-7, 0], duration: TEMPO.medio, ease: CURVA.assentar })
      .add(alvo, { opacity: [0, 1], duration: TEMPO.toque }, 0)
  }, [vez])

  const alerta = emUso && semProficiencia
  const placa = alerta ? 'Sem proficiência' : emUso ? 'Em uso' : textoDosEspacos(espacos, quantidade)
  return <button type="button" {...nativo} ref={raiz} disabled={disabled} aria-pressed={escolhido}
    aria-label={descreverItem({ nome: titulo, tipo, descricao, espacos, quantidade, emUso, semProficiencia })}
    data-tipo={tipo} data-uso={emUso || undefined} data-compacto={compacto || undefined}
    className={`dv-nativo dv-itens ${disabled ? 'dv-desligada' : ''} ${className}`}>
    <Estojo>
      <span className="dv-itens-espuma">
        <Moldura desenho={ESPUMA} />
        <ObjetoDoTipo tipo={tipo} buraco><Cinta tipo={tipo} /></ObjetoDoTipo>
        {!compacto && <><Rebite /><Rebite /></>}
      </span>
      {!compacto && <span className="dv-itens-ficha">
        <Moldura desenho={escolhido ? FICHA_ESCOLHIDA : FICHA} />
        <strong data-longo={longo || undefined} data-medio={(!longo && titulo.length > 16) || undefined}>{titulo}</strong>
        {descricao && <span>{descricao}</span>}
      </span>}
      <span className="dv-itens-placa" data-escura={(emUso && !alerta) || undefined} data-alerta={alerta || undefined}>
        <Moldura desenho={alerta ? PLACA_ALERTA : emUso ? PLACA_EM_USO : PLACA} />
        <ParafusoForte tipo="liso" tamanho={11} /><b>{placa}</b><ParafusoForte tipo="liso" tamanho={11} />
      </span>
    </Estojo>
  </button>
}
