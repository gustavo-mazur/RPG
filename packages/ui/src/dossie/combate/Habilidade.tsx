'use client'

import { animate } from 'animejs/animation'
import { useId, useRef, useState, type ReactNode } from 'react'
import { entrePontas, recortar } from '../moldura/contorno'
import { foco, folha } from '../moldura/materiais'
import { desenhar, Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Furo } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { IconeCombate, MarcaAspecto, NOME_ASPECTO, type Aspecto } from './icones'

const quadro = recortar({ corte: 15 })
const QUADRO = desenhar(quadro, [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-metal-luz) 50%, var(--dv-metal-sombra) 0)', recuo: 2, margem: [0, 0, 2, 0] },
  { cor: 'var(--dv-metal)', recuo: 2, margem: [1.5, 0, 3.5, 0] },
  { cor: 'var(--dv-tinta)', recuo: 6, margem: [0, 0, 2, 0] },
  { cor: 'var(--dv-folha)', recuo: 7.5, margem: [0, 0, 2, 0] },
])
const tampa = recortar({ corte: 3 })
const TAMPA = desenhar(tampa, [{ cor: 'var(--dv-tinta)' }, ...folha({ margem: [0, 0, 3, 0] })])
const FOCO = desenhar(tampa, foco)
const TRILHO = desenhar(recortar({ corte: 3, lados: entrePontas(8, 0) }), [
  { cor: 'var(--dv-tinta)' },
  { cor: 'linear-gradient(var(--dv-metal-luz) 25%, var(--dv-metal) 0 60%, var(--dv-metal-sombra) 0)', contorno: recortar({ corte: 0 }), margem: [11, 3, 13, 3] },
])

/** Botão que corre em um trilho. A área que recebe o ponteiro fica parada; só o desenho anda. */
function BotaoTrilho({ nome, habilidade, aoAcionar, usada, disabled }: { nome: string; habilidade: string; aoAcionar: () => void; usada: boolean; disabled: boolean }) {
  return <button type="button" className={`dv-nativo dv-usar ${usada || disabled ? 'dv-desligada' : ''}`} disabled={usada || disabled}
    aria-label={`${nome} ${habilidade}`} onClick={aoAcionar}>
    <Moldura desenho={TRILHO} className="dv-usar-trilho" />
    <span className="dv-usar-tampa">
      <Moldura desenho={FOCO} className="dv-foco" />
      <Moldura desenho={TAMPA} />
      <span>{nome}</span>
      {/* Pega de metal, com a borda ondulada para o dedo. */}
      <svg viewBox="0 0 13 36" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0H8L12 3.5V7L10.4 9.2L13 11.6V14.4L10.4 16.8L13 19.2V22L10.4 24.4L13 26.8V32L9 36H0Z" fill="var(--dv-tinta)" />
        <path d="M1.5 1.8H7.4L10.2 4.2V6.6L8.4 9.2L11 12V14L8.4 16.8L11 19.6V21.6L8.4 24.4L11 27.2V29.4L8.4 32H1.5Z" fill="var(--dv-metal)" />
        <path d="M1.5 1.8H7.4L9.4 3.5H1.5Z" fill="var(--dv-metal-luz)" /><path d="M1.5 30H10.4L8.4 32H1.5Z" fill="var(--dv-metal-sombra)" />
      </svg>
    </span>
  </button>
}

export type PropsHabilidade = {
  nome: string
  aspecto: Aspecto
  /** Custo e limite por extenso: "Reação, ou 1 PE", "Sempre ativa". */
  custo: string
  /** Texto inteiro da regra. */
  children: ReactNode
  /** Sem ação, não há botão. É o caso comum de "Sempre ativa". */
  acao?: { nome: string; aoAcionar: () => void; /** Só lê, sem gastar nada: o bloco inteiro responde ao toque. */ inteira?: boolean }
  /** Já usada neste turno: fura a folha e recolhe o botão. */
  usada?: boolean
  /** Por que não dá para usar agora, como "Faltam 2 PE". Desliga o botão. */
  impedimento?: string
  disabled?: boolean
  /** Uma linha só. O nome abre o texto. */
  compacta?: boolean
  /** Nível do título na página. */
  nivel?: 3 | 4 | 5
  /** Só para a galeria: `cima` ou `foco`. */
  'data-estado'?: string
}

/** Bloco de habilidade, folha 11. Use dentro de um `<li>` de `Habilidades`. */
export function Habilidade({ nome, aspecto, custo, children, acao, usada = false, impedimento, disabled = false, compacta = false, nivel = 4, 'data-estado': estado }: PropsHabilidade) {
  const raiz = useRef<HTMLDivElement>(null)
  const id = useId()
  const [aberta, setAberta] = useState(false)
  const { vez } = useMudou(usada)
  const Titulo = `h${nivel}` as const
  // O furador bate: o furo já está lá, só cresce até o tamanho.
  useMovimento(raiz, () => {
    if (vez === 0 || !usada) return
    animate('.dv-habilidade-furo', { scale: [0, 1], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vez])

  // O bloco inteiro responde; no teclado e no leitor de tela, quem age é o botão.
  const tocar = compacta ? () => setAberta(!aberta) : acao?.inteira && !disabled ? acao.aoAcionar : undefined
  return <div ref={raiz} className="dv-habilidade" data-toca={!!tocar || undefined}
    onClick={tocar && (e => { if (!(e.target as Element).closest('button, a, input, select')) tocar() })} data-compacta={compacta || undefined} data-estado={estado} data-usada={usada || undefined}>
    <span className="dv-habilidade-margem" aria-hidden><Furo tamanho={7} /><Furo tamanho={7} />{!compacta && <Furo tamanho={7} />}</span>
    <span className="dv-habilidade-marca"><MarcaAspecto aspecto={aspecto} tamanho={compacta ? 24 : 32} /><span className="dv-oculto">{NOME_ASPECTO[aspecto]}</span></span>
    <Divisoria />
    <div className="dv-habilidade-miolo">
      <div className="dv-habilidade-topo">
        <Titulo>{compacta
          ? <button type="button" className="dv-nativo dv-habilidade-abrir" aria-expanded={aberta} aria-controls={id} onClick={() => setAberta(!aberta)}><span>{nome}</span><IconeCombate nome="abrir" tamanho={12} /></button>
          : nome}</Titulo>
        <span className="dv-habilidade-custo">{custo}</span>
      </div>
      {impedimento && <strong className="dv-habilidade-impedimento">{impedimento}</strong>}
      <div id={id} hidden={compacta && !aberta} className="dv-habilidade-texto">{children}</div>
    </div>
    {usada && <span className="dv-habilidade-furo"><Furo tamanho={17} /><span className="dv-oculto">Usada neste turno</span></span>}
    {acao && <BotaoTrilho nome={acao.nome} aoAcionar={acao.aoAcionar} habilidade={nome} usada={usada} disabled={disabled || !!impedimento} />}
  </div>
}

/** Folha contínua de habilidades. Enche a altura que receber e rola por dentro. `quadro` é para uso fora do `Painel`. */
export const Habilidades = ({ rotulo, children, quadro: comQuadro = false }: { rotulo: string; children: ReactNode; quadro?: boolean }) =>
  <div className="dv-habilidades" data-quadro={comQuadro || undefined}>
    {comQuadro && <Moldura desenho={QUADRO} />}
    <ul aria-label={rotulo} className="dv-rola">{children}</ul>
  </div>
