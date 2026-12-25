'use client'

import { animate } from 'animejs/animation'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { CURVA } from '../movimento/tempos'
import { Acoes, Plaquinha, type Avisos, type Situacao } from './Acoes'
import { Carta, type PropsCarta } from './Carta'
import { Aba, Bolso, Costas, Espiada } from './Envelope'
import { ESTREITA, LARGA } from './formas'
import { Lacre } from './Lacre'
import { aoAbrir, aoEntrar as entrada, usePercurso } from './movimento'

export type PropsConvocacao = Omit<PropsCarta, 'recado' | 'torto'> & Avisos & {
  aberta: boolean
  situacao?: Situacao
  /** A pessoa pediu para romper o lacre. Sem ação, o envelope não abre. */
  aoAbrir?: () => void
  /** Força o estado de ponteiro da folha. Só a galeria usa. */
  'data-estado'?: 'cima'
}

const RECADOS: Partial<Record<Situacao, string>> = {
  invalido: 'Convite inválido ou trocado pelo mestre.',
  falha: 'O convite não pôde ser aberto.',
}

const definir = (el: HTMLElement, v: Record<string, number>) => {
  for (const [nome, valor] of Object.entries(v)) el.style.setProperty(`--${nome}`, valor.toFixed(4))
}

function pintarAbertura(el: HTMLElement, p: number) {
  const q = aoAbrir(p)
  definir(el, { aperto: q.aperto, afasta: q.afasta, cai: q.cai, baque: q.baque, aba: q.aba, carta: q.carta, botoes: q.botoes })
  el.toggleAttribute('data-partido', q.partido)
  el.toggleAttribute('data-atras', q.aba >= 90)
}

function pintarEntrada(el: HTMLElement, r: number) {
  const q = entrada(r)
  definir(el, { puxa: q.puxa, solta: q.solta, sai: q.sai, sobe: Math.min(1, q.sai * 3), entra: q.desce })
  el.toggleAttribute('data-rasgado', q.rasgado)
}

/** Onde a carta pode aparecer: solta acima da boca; abaixo dela, só entre as laterais do envelope. */
function boca({ w, h, x0, x1, lado, base }: typeof LARGA) {
  const x = (v: number) => `${v / w * 100}%`, y = (v: number) => `${v / h * 100}%`
  return `polygon(-20% -20%, 120% -20%, 120% ${y(lado)}, ${x(x1 - 8)} ${y(lado)}, ${x(x1 - 8)} ${y(base - 8)}, ${x(x0 + 8)} ${y(base - 8)}, ${x(x0 + 8)} ${y(lado)}, -20% ${y(lado)})`
}

/** Convocação de campanha, folha 37: envelope lacrado, carta e canhoto com o código. Não decide nada sozinha. */
export function Convocacao({ aberta: pedida, situacao = 'pronta', campanha, mestre, codigo, aoAbrir: abrir, 'data-estado': estado, ...avisos }: PropsConvocacao) {
  const aberta = pedida || ['invalido', 'falha', 'entrando', 'entrou'].includes(situacao)
  const raiz = useRef<HTMLElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const [largura, setLargura] = useState(0)
  const estreita = largura > 0 && largura < 560
  const m = estreita ? ESTREITA : LARGA
  const { vez } = useMudou(aberta)
  const { anterior, vez: troca } = useMudou(situacao)

  useLayoutEffect(() => {
    const el = raiz.current!
    const medir = () => el.clientWidth && setLargura(el.clientWidth)
    medir()
    const olho = new ResizeObserver(medir)
    olho.observe(el)
    return () => olho.disconnect()
  }, [])

  const abrindo = usePercurso(raiz, aberta ? 1 : 0, aberta ? 1000 : 800, pintarAbertura)
  const entrando = usePercurso(raiz, situacao === 'entrou' ? 1 : situacao === 'entrando' ? .45 : 0, 1200, pintarEntrada)

  // A etiqueta cai e os roletes desalinham quando o convite deixa de valer diante da pessoa.
  useMovimento(raiz, () => {
    if (troca === 0 || anterior === 'abrindo' || (situacao !== 'invalido' && situacao !== 'falha')) return
    animate('.dv-convocacao-etiqueta', { y: [-46, 0], rotate: [-7, 0], opacity: [0, 1], duration: 420, ease: CURVA.carta })
    if (situacao === 'invalido') animate('.dv-convocacao-rolos > span', {
      y: [0, 0], x: [{ to: -3, duration: 60 }, { to: 3, duration: 60 }, { to: 0, duration: 80 }],
    })
  }, [troca])

  // O botão usado some com a troca; o foco segue para o lado de lá, sem rolar a página.
  useEffect(() => {
    if (vez === 0) return
    if (aberta) raiz.current?.focus({ preventScroll: true })
    else botao.current?.focus({ preventScroll: true })
  }, [vez, aberta])

  return <section ref={raiz} tabIndex={-1} className="dv-convocacao" aria-label={campanha ? `Convocação para ${campanha}` : 'Convite de campanha'}
    data-aberta={aberta} data-inteiro={(situacao === 'invalido' && !pedida) || undefined} data-situacao={situacao} data-estado={estado} data-medida={estreita ? 'estreita' : 'larga'}
    data-movendo={abrindo || entrando || undefined}
    // Altura escrita em px: dentro de grade alinhada ao fim, a que vem do conteúdo ficava com a medida antiga.
    style={largura ? { height: Math.min(largura, estreita ? 440 : 1080) * m.h / m.w } : undefined}>
    <div className="dv-convocacao-palco" style={{ '--w': m.w, '--h': m.h, '--desce': m.desce, '--fundo': m.fundo, '--picote': m.carta.picote } as CSSProperties}>
      <Costas m={m} />
      <Aba m={m} />
      <div className="dv-convocacao-janela-carta" inert={!aberta} style={{ clipPath: boca(m) }}>
        <Carta m={m} campanha={campanha} mestre={mestre} codigo={codigo} recado={RECADOS[situacao]} torto={situacao === 'invalido'} />
      </div>
      <Bolso m={m} />
      <div className="dv-convocacao-acoes" inert={!aberta}>
        <Acoes m={m} situacao={situacao} {...avisos} />
      </div>
      {situacao === 'abrindo' && <Plaquinha onde={m.etiqueta}>Abrindo convite…</Plaquinha>}
      <Espiada m={m} />
      <Lacre m={m} />
      {!aberta && <button ref={botao} type="button" className="dv-nativo dv-convocacao-abrir" aria-label="Abrir a convocação"
        disabled={situacao === 'abrindo'} onClick={abrir}
        style={{ top: `${m.topo / m.h * 100}%`, bottom: `${(m.h - m.base) / m.h * 100}%`, left: `${m.x0 / m.w * 100}%`, right: `${(m.w - m.x1) / m.w * 100}%` }} />}
    </div>
    <p className="dv-oculto" role="status">
      {situacao === 'abrindo' ? 'Abrindo convite…' : situacao === 'entrando' ? 'Entrando na campanha…' : situacao === 'entrou' ? 'Você entrou na campanha.'
        : situacao === 'mestre' ? 'Você é o mestre desta campanha.' : situacao === 'pronta' ? '' : RECADOS[situacao]}
    </p>
  </section>
}
