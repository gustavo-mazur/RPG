'use client'

import { animate } from 'animejs/animation'
import { useEffect, useRef, useState } from 'react'
import { BotaoMetal } from '../botoes/Botao'
import { Selo } from '../conjuracao/Selo'
import { Moldura } from '../moldura/Moldura'
import { CURVA } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Impressora } from './Ferragens'
import { BOTAO, BOTAO_MENOR } from './formas'
import { Papel } from './Papel'

export type PropsRecibo = {
  nome: string
  sinal: string
  /** Total pronto. `null` quando falta algo: o papel sai em branco, com `erros`. */
  custo: number | null
  dt?: number | null
  subtotal: number | null
  /** Linhas depois do custo dos efeitos, já escritas. */
  conta: readonly { rotulo: string; valor: string }[]
  erros?: readonly string[]
  disabled?: boolean
  confirmando?: boolean
  aoMudarSubtotal: (valor: number) => void
  /** Sem ele não há onde usar ainda, e o botão some. */
  aoUsar?: () => void
  /** Sem ele não há o que excluir, e o botão some. */
  aoExcluir?: () => void
}

type Impresso = Pick<PropsRecibo, 'nome' | 'custo' | 'dt' | 'subtotal' | 'conta'> & { erros: readonly string[]; pergunta: boolean; disabled: boolean }

const Total = ({ custo, dt }: { custo: number; dt?: number | null }) => <>
  <p className="dv-bancada-total" data-longo={custo > 9 || undefined} aria-hidden><b>{custo}</b> PE</p>
  {dt != null && <p className="dv-bancada-dt" aria-hidden>DT {dt}</p>}
</>

/** Recibo que sai da impressora com o custo e a conta, mais usar e excluir. */
export function Recibo({ nome, sinal, custo, dt, subtotal, conta, erros = [], disabled = false, confirmando = false, aoMudarSubtotal, aoUsar, aoExcluir, aoPerguntar }: PropsRecibo & {
  /** Avisa quando a pergunta de exclusão abre ou fecha. */
  aoPerguntar?: (v: boolean) => void
}) {
  const raiz = useRef<HTMLElement>(null)
  const [pergunta, setPergunta] = useState(confirmando)

  // Cada papel novo é uma impressão: muda o custo, ou a pergunta entra ou sai.
  const { vez } = useMudou(`${custo}|${dt}|${pergunta}`)
  // O papel arrancado é o retrato do que estava impresso: mesmas linhas, botões e selo.
  const [velho, setVelho] = useState<(Impresso & { vez: number; alto: number }) | null>(null)
  const impresso = useRef<Impresso>(null!)
  const altura = useRef(0)
  useEffect(() => { altura.current = raiz.current?.querySelector<HTMLElement>('.dv-bancada-tira')?.offsetHeight ?? 0 })
  if (vez > 0 && velho?.vez !== vez) {
    setVelho({ ...impresso.current, vez, alto: altura.current })
  }
  const fim = () => raiz.current?.querySelector<HTMLElement>('.dv-bancada-velho')?.style.setProperty('display', 'none')

  useMovimento(raiz, () => {
    if (!vez) return
    const antigo = raiz.current!.querySelector<HTMLElement>('.dv-bancada-velho')
    if (antigo) {
      antigo.style.display = ''
      // Um puxão, o picote cede e o papel cai girando.
      animate(antigo, {
        y: [{ to: 9, duration: 90, ease: CURVA.assentar }, { to: 100, duration: 330, ease: CURVA.sair }],
        x: [{ to: 0, duration: 90 }, { to: 34, duration: 330 }],
        rotate: [{ to: -1.5, duration: 90 }, { to: 13, duration: 330, ease: CURVA.sair }],
        opacity: [{ to: 1, duration: 270 }, { to: 0, duration: 150 }],
        onComplete: fim,
      })
    }
    // A impressora solta o papel novo em cinco trancos.
    const passos = [-100, -79, -57, -36, -15, 0]
    animate(raiz.current!.querySelector('.dv-bancada-tira')!, {
      y: passos.slice(1).flatMap((p, i) => [
        { from: `${passos[i]}%`, to: `${passos[i]}%`, duration: i ? 55 : antigo ? 440 : 170 },
        { from: `${passos[i]}%`, to: `${p}%`, duration: 55, ease: CURVA.bater },
      ]),
    })
    return fim
  }, [vez], fim)

  const voltar = useRef(false)
  useEffect(() => {
    if (!voltar.current) return
    raiz.current?.querySelector<HTMLButtonElement>(pergunta ? '[data-cancelar]' : '[data-excluir]')?.focus({ preventScroll: true })
  }, [pergunta])
  const perguntar = (v: boolean) => { voltar.current = true; setPergunta(v); aoPerguntar?.(v) }

  const agora: Impresso = { custo, dt, subtotal, conta, erros, pergunta, nome, disabled }
  useEffect(() => { impresso.current = agora })
  const miolo = (m: Impresso) => m.pergunta
    ? <div className="dv-bancada-confirma" role="alertdialog" aria-label="Confirmar exclusão" onKeyDown={e => { if (e.key === 'Escape') perguntar(false) }}>
        <h4 className="dv-bancada-titulo-papel">Excluir?</h4>
        <p><b>{m.nome || 'Manifestação sem nome'}</b></p>
        <p>Não dá para desfazer.</p>
        <button type="button" className="dv-nativo dv-bancada-usar dv-bancada-perigo" onClick={() => { perguntar(false); aoExcluir?.() }}><Moldura desenho={BOTAO} />Confirmar exclusão</button>
        <button type="button" className="dv-nativo dv-bancada-usar dv-bancada-menor" data-cancelar onClick={() => perguntar(false)}><Moldura desenho={BOTAO_MENOR} />Cancelar</button>
      </div>
    : <>
        {m.custo !== null && <Total custo={m.custo} dt={m.dt} />}
        {m.erros.length > 0 && <ul className="dv-bancada-erros">{m.erros.map(e => <li key={e}>{e}</li>)}</ul>}
        <dl className="dv-bancada-conta">
          <div>
            <dt>Efeitos</dt>
            <dd>
              <BotaoMetal sinal="menos" rotulo="Diminuir o custo dos efeitos" disabled={m.disabled || m.subtotal === null || m.subtotal <= 1} onClick={() => aoMudarSubtotal(m.subtotal! - 1)} />
              <b>{m.subtotal ?? '?'}</b>
              <BotaoMetal sinal="mais" rotulo="Aumentar o custo dos efeitos" disabled={m.disabled} onClick={() => aoMudarSubtotal((m.subtotal ?? 0) + 1)} />
            </dd>
          </div>
          {m.conta.map(l => <div key={l.rotulo}><dt>{l.rotulo}</dt><dd><b>{l.valor}</b></dd></div>)}
        </dl>
        {m.custo !== null && <Selo custo={m.custo} motivo={sinal} tamanho={96} className="dv-bancada-selo" />}
      </>

  const botao = <><Moldura desenho={BOTAO} /><ParafusoForte tipo="liso" tamanho={14} /></>
  return <section ref={raiz} className="dv-bancada-recibo" aria-label="Custo">
    <Impressora />
    <div className="dv-bancada-boca">
      <div className="dv-bancada-saida">
        <div className="dv-bancada-tira" data-pronto={custo !== null || undefined}>
          <Papel />
          <p className="dv-oculto" role="status">{custo === null ? 'Custo pendente' : `Custo ${custo} PE${dt != null ? `, DT ${dt}` : ''}`}</p>
          {miolo(agora)}
        </div>
      </div>
      {velho && <div key={velho.vez} className="dv-bancada-velho" style={{ height: velho.alto, display: 'none' }} aria-hidden inert>
        <Papel rasgado />
        {miolo(velho)}
      </div>}
    </div>
    {!pergunta && <div className="dv-bancada-acoes">
      {aoUsar && <button type="button" className="dv-nativo dv-bancada-usar" disabled={disabled || custo === null} data-tipo="secundario" onClick={aoUsar}>{botao}<span>Usar em Jogar</span><ParafusoForte tipo="liso" tamanho={14} /></button>}
      {aoExcluir && <button type="button" className="dv-nativo dv-bancada-usar dv-bancada-menor" data-excluir disabled={disabled} onClick={() => perguntar(true)}><Moldura desenho={BOTAO_MENOR} />Excluir</button>}
    </div>}
  </section>
}
