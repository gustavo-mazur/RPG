'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { CONSULTA_REDUZIR } from '../movimento/tempos'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BotaoPlaca } from './BotaoPlaca'
import { FOLHA, PLACA, PRESA, PROCURA, QUADRO, TRILHO } from './formas'
import { filtrar, type OpcaoDeEscolha } from './logica'
import { Opcao } from './Opcao'

export type PropsDaJanela = {
  aberta: boolean
  titulo: string
  opcoes: readonly OpcaoDeEscolha[]
  /** A opção que já vem marcada. */
  valor?: string
  /** Recebe o id. A janela pede para fechar logo depois. */
  aoEscolher: (id: string) => void
  /** Esc, Cancelar ou depois de escolher. Ponha `aberta={false}`. */
  aoFechar: () => void
  rotuloBusca?: string
}

/** Quanto dura a saída (presas soltam e a janela sobe); com escolha, a placa afunda antes. Igual ao css. */
const SAIDA = 300, AFUNDAR = 170

function Miolo({ titulo, idTitulo, opcoes, valor, aoEscolher, aoFechar, rotuloBusca = 'Buscar' }: Omit<PropsDaJanela, 'aberta'> & { idTitulo: string }) {
  const grupo = useId()
  const [consulta, setConsulta] = useState('')
  const [marcada, setMarcada] = useState(valor)
  const [confirmada, setConfirmada] = useState<string>()
  const visiveis = filtrar(opcoes, consulta)
  const pode = visiveis.some(o => o.id === marcada && !o.indisponivel)
  const confirmar = (id: string) => { if (confirmada) return; setMarcada(id); setConfirmada(id); aoEscolher(id); aoFechar() }
  return <div className="dv-campos-quadro-janela" data-escolheu={confirmada ? true : undefined}>
    <Moldura desenho={QUADRO} />
    <Moldura desenho={TRILHO} className="dv-campos-trilho" />
    {(['e', 'd'] as const).flatMap(l => [1, 2].map(n => <span key={l + n} className="dv-campos-presa" data-lado={l} data-n={n} aria-hidden>
      <Moldura desenho={PRESA} /><ParafusoForte tipo="fenda" tamanho={18} giro={n === 1 ? -30 : 25} />
    </span>))}
    <div className="dv-campos-titulo">
      <Moldura desenho={PLACA} />
      <ParafusoForte tipo="liso" tamanho={15} /><h2 id={idTitulo} tabIndex={-1}>{titulo}</h2><ParafusoForte tipo="liso" tamanho={15} />
    </div>
    <div className="dv-campos-procura">
      <Moldura desenho={PROCURA} />
      <ParafusoForte tipo="liso" tamanho={13} />
      <label className="dv-campos-lupa">
        <Icone nome="buscar" tamanho={26} />
        <span className="dv-oculto">{rotuloBusca}</span>
        <input type="search" className="dv-nativo" value={consulta} placeholder={rotuloBusca} autoComplete="off" onChange={e => setConsulta(e.target.value)} />
      </label>
      <ParafusoForte tipo="liso" tamanho={13} />
    </div>
    <div className="dv-campos-folha">
      <Moldura desenho={FOLHA} />
      {/* Sem `fieldset`: o Chrome não deixa a grade dele rolar dentro de um flex. */}
      <div role="radiogroup" aria-labelledby={idTitulo} className="dv-campos-grade dv-campos-rola">
        {visiveis.map(o => <Opcao key={o.id} opcao={o} grupo={grupo} escolhida={o.id === marcada} afundada={o.id === confirmada}
          aoMarcar={() => setMarcada(o.id)} aoConfirmar={() => confirmar(o.id)} />)}
      </div>
      <p role="status" className="dv-campos-nada">{visiveis.length === 0 && (consulta ? `Nada encontrado para “${consulta}”.` : 'Nada para escolher.')}</p>
    </div>
    <div className="dv-campos-acoes">
      <BotaoPlaca tom="escuro" presilha disabled={!pode} onClick={() => confirmar(marcada!)}>Escolher</BotaoPlaca>
      <BotaoPlaca presilha onClick={aoFechar}>Cancelar</BotaoPlaca>
    </div>
  </div>
}

/** Mantém o Tab dentro da janela. */
function prender(e: KeyboardEvent<HTMLDialogElement>) {
  // Enter na busca não pode enviar um formulário que esteja em volta.
  if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault()
  if (e.key !== 'Tab') return
  const alvos = [...e.currentTarget.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)')]
  const radios = alvos.filter(a => (a as HTMLInputElement).type === 'radio')
  // Um grupo de rádios é uma só parada do Tab: a marcada, ou a primeira.
  const parada = radios.find(a => (a as HTMLInputElement).checked) ?? radios[0]
  const fila = alvos.filter(a => !radios.includes(a) || a === parada)
  const i = fila.indexOf(document.activeElement as HTMLElement)
  if (e.shiftKey ? i === 0 : i === fila.length - 1) { e.preventDefault(); fila.at(e.shiftKey ? -1 : 0)?.focus() }
}

/** Escolher uma entre muitas opções, com busca. A janela desce pelo trilho e sobe por ele. */
export function JanelaDeEscolha({ aberta, ...resto }: PropsDaJanela) {
  const id = useId()
  const dialogo = useRef<HTMLDialogElement>(null)
  const quemAbriu = useRef<HTMLElement | null>(null)
  const [montada, setMontada] = useState(false)
  if (aberta && !montada) setMontada(true)
  // Cada abertura começa limpa, mesmo que a anterior ainda estivesse saindo.
  const [abertura, setAbertura] = useState({ aberta, vez: 0 })
  if (abertura.aberta !== aberta) setAbertura({ aberta, vez: abertura.vez + (aberta ? 1 : 0) })

  const desligar = () => { const d = dialogo.current; if (d?.open) { d.close(); quemAbriu.current?.focus() } }

  useLayoutEffect(() => {
    const d = dialogo.current!
    if (!montada) return
    if (aberta) {
      if (!d.open) {
        quemAbriu.current = document.activeElement as HTMLElement | null
        d.showModal()
        // No toque, focar a busca levantaria o teclado em cima das opções.
        d.querySelector<HTMLElement>(matchMedia('(pointer: coarse)').matches ? 'h2' : 'input[type=search]')?.focus({ preventScroll: true })
      }
      void d.offsetHeight // o navegador precisa ver a janela em cima antes de ela descer
      d.dataset.fase = 'dentro'
      return
    }
    d.dataset.fase = 'saindo'
    const escolheu = !!d.querySelector('[data-escolheu]')
    const espera = matchMedia(CONSULTA_REDUZIR).matches ? 0 : SAIDA + (escolheu ? AFUNDAR : 0)
    const t = setTimeout(() => { desligar(); setMontada(false) }, espera)
    return () => clearTimeout(t)
  }, [aberta, montada])

  // Quem desmonta a janela aberta também devolve o foco.
  useEffect(() => desligar, [])

  return <dialog ref={dialogo} className="dv dv-campos-janela" aria-labelledby={`${id}t`} onKeyDown={prender}
    onCancel={e => { e.preventDefault(); resto.aoFechar() }} onClose={() => { if (aberta && !dialogo.current?.open) resto.aoFechar() }}>
    {montada && <>
      <i className="dv-campos-guia" data-lado="e" aria-hidden /><i className="dv-campos-guia" data-lado="d" aria-hidden />
      <Miolo key={abertura.vez} {...resto} idTitulo={`${id}t`} />
    </>}
  </dialog>
}
