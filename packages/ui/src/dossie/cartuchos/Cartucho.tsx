'use client'

import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { encaixar } from './encaixar'
import { ALTURA, CONTATO, LARGURA, type TipoDeCartucho } from './formas'
import { IconeEssencia } from './IconeEssencia'
import type { NomeIconeEssencia } from './icones'
import { Berco, Corpo, Pinos } from './Silhueta'

/** Força um estado visual. Só a galeria usa. */
type Estado = 'cima' | 'foco' | 'apertado'
type Comum = {
  tipo?: TipoDeCartucho
  /** Menor, sem a frase. */
  compacta?: boolean
  /** Desenha o berço de metal em volta. */
  berco?: boolean
  disabled?: boolean
  /** Nome acessível no lugar do padrão, como "Tirar Dano". */
  rotulo?: string
  className?: string
  'data-estado'?: Estado
}
export type PropsCartucho = Comum & {
  nome: string
  frase?: string
  icone: NomeIconeEssencia
  escolhido?: boolean
  /** Desce e assenta ao aparecer na tela, como quem acabou de ser encaixado. */
  entrando?: boolean
  /** Sem ele, o cartucho é só desenho: não recebe foco nem salta. */
  aoEscolher?: () => void
}
export type PropsVagaDeCartucho = Comum & { aoEscolher?: () => void }

const medidas = (tipo: TipoDeCartucho, compacta: boolean) => {
  const tamanho = compacta ? 'compacta' : 'normal'
  return { h: ALTURA[tamanho], w: LARGURA[tipo][tamanho] }
}

/** Caixa comum: botão quando há ação, e o berço quando pedido. */
function Caixa({ props, escolhido, aoEscolher, nome, children, raiz, vaga }: {
  props: Comum; escolhido?: boolean; aoEscolher?: () => void; nome: string; children: ReactNode
  raiz?: React.RefObject<HTMLElement | null>; vaga?: boolean
}) {
  const { tipo = 'efeito', compacta = false, berco = false, disabled = false, rotulo, className = '' } = props
  const { h, w } = medidas(tipo, compacta)
  const comuns = {
    ref: raiz as never, 'data-tipo': tipo, 'data-compacta': compacta || undefined, 'data-berco': berco || undefined,
    'data-vaga': vaga || undefined, 'data-escolhido': escolhido || undefined, 'data-estado': props['data-estado'],
    className: `dv-nativo dv-cartuchos-cartucho ${disabled ? 'dv-desligada' : ''} ${className}`,
    style: { '--h': h, '--w': w, '--contato': CONTATO } as CSSProperties,
  }
  const miolo = <>
    {berco && <Berco h={h} w={w} />}
    <span className="dv-cartuchos-encaixe">{children}</span>
  </>
  return aoEscolher
    ? <button type="button" {...comuns} disabled={disabled} aria-pressed={escolhido} aria-label={rotulo ?? nome} onClick={aoEscolher} data-vivo>{miolo}</button>
    : <span {...comuns} role="img" aria-label={rotulo ?? nome}>{miolo}</span>
}

/** Cartucho de forma (hexágono) ou de efeito (octógono), folha 22. */
export function Cartucho(props: PropsCartucho) {
  const { tipo = 'efeito', nome, frase, icone, escolhido, entrando = false, compacta = false, aoEscolher } = props
  const { h, w } = medidas(tipo, compacta)
  const raiz = useRef<HTMLElement>(null)
  /** Altura em que o cartucho estava quando foi clicado, para o assentar partir dali. */
  const saiuDe = useRef(0)
  const { vez } = useMudou(!!escolhido)
  useMovimento(raiz, () => entrando ? encaixar(raiz.current!, null) : undefined, [entrando])
  useMovimento(raiz, () => vez > 0 && escolhido ? encaixar(raiz.current!, saiuDe.current) : undefined, [vez])

  const clicar = aoEscolher && (() => {
    const salto = raiz.current?.querySelector('.dv-cartuchos-salto')
    saiuDe.current = salto ? parseFloat(getComputedStyle(salto).translate.split(' ')[1] ?? '0') || 0 : 0
    aoEscolher()
  })
  const descricao = `${nome}, ${tipo}${frase ? `: ${frase}` : ''}`
  return <Caixa props={props} raiz={raiz} escolhido={escolhido} aoEscolher={clicar} nome={descricao}>
    <Pinos h={h} w={w} />
    <span className="dv-cartuchos-salto">
      <span className="dv-cartuchos-assento">
        <Corpo tipo={tipo} h={h} w={w} />
        <span className="dv-cartuchos-texto" data-cheio={(!compacta && frase && frase.length > 40) || undefined} data-duas={(!compacta && frase && frase.length > 16) || undefined}>
          <IconeEssencia nome={icone} className="dv-cartuchos-icone" />
          <strong data-longo={nome.length > 22 ? 'muito' : nome.length > 12 ? 'mais' : nome.length > 9 || undefined}>{nome}</strong>
          {!compacta && frase && <span>{frase}</span>}
        </span>
      </span>
    </span>
  </Caixa>
}

/** Encaixe vazio, no formato do que cabe ali. */
export function VagaDeCartucho(props: PropsVagaDeCartucho) {
  const { tipo = 'efeito', compacta = false, aoEscolher } = props
  return <Caixa props={props} vaga aoEscolher={aoEscolher} nome={aoEscolher ? `Adicionar ${tipo}` : `Vaga de ${tipo}`}>
    <Corpo tipo={tipo} {...medidas(tipo, compacta)} vaga />
  </Caixa>
}
