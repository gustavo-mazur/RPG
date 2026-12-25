'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import { Icone } from '../icones/Icone'
import { Guias, Quadro } from '../janela/Quadro'
import { useJanela } from '../janela/useJanela'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BotaoPlaca } from './BotaoPlaca'
import { FOLHA, PROCURA } from './formas'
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

/** Com escolha, a placa afunda antes de a janela sair. Igual ao css. */
const AFUNDAR = 170

function Miolo({ titulo, idTitulo, opcoes, valor, aoEscolher, aoFechar, rotuloBusca = 'Buscar' }: Omit<PropsDaJanela, 'aberta'> & { idTitulo: string }) {
  const grupo = useId()
  const [consulta, setConsulta] = useState('')
  const [marcada, setMarcada] = useState(valor)
  const [confirmada, setConfirmada] = useState<string>()
  const visiveis = filtrar(opcoes, consulta)
  const pode = visiveis.some(o => o.id === marcada && !o.indisponivel)
  const confirmar = (id: string) => { if (confirmada) return; setMarcada(id); setConfirmada(id); aoEscolher(id); aoFechar() }
  return <Quadro titulo={titulo} idTitulo={idTitulo} escolheu={!!confirmada} acoes={<>
    <BotaoPlaca tom="escuro" presilha disabled={!pode} onClick={() => confirmar(marcada!)}>Escolher</BotaoPlaca>
    <BotaoPlaca presilha onClick={aoFechar}>Cancelar</BotaoPlaca>
  </>}>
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
    <div className="dv-janela-folha">
      <Moldura desenho={FOLHA} />
      {/* Sem `fieldset`: o Chrome não deixa a grade dele rolar dentro de um flex. */}
      <div role="radiogroup" aria-labelledby={idTitulo} className="dv-campos-grade dv-campos-rola">
        {visiveis.map(o => <Opcao key={o.id} opcao={o} grupo={grupo} escolhida={o.id === marcada} afundada={o.id === confirmada}
          aoMarcar={() => setMarcada(o.id)} aoConfirmar={() => confirmar(o.id)} />)}
      </div>
      <p role="status" className="dv-campos-nada">{visiveis.length === 0 && (consulta ? `Nada encontrado para “${consulta}”.` : 'Nada para escolher.')}</p>
    </div>
  </Quadro>
}

/** Escolher uma entre muitas opções, com busca. A janela desce pelo trilho e sobe por ele. */
export function JanelaDeEscolha({ aberta, ...resto }: PropsDaJanela) {
  const id = useId()
  const { montada, vez, dialogo } = useJanela({
    aberta, aoFechar: resto.aoFechar,
    espera: d => d.querySelector('[data-escolheu]') ? AFUNDAR : 0,
    // No toque, focar a busca levantaria o teclado em cima das opções.
    foco: d => matchMedia('(pointer: coarse)').matches ? null : d.querySelector('input[type=search]'),
  })
  // Enter na busca não pode enviar um formulário que esteja em volta.
  const teclar = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault()
    dialogo.onKeyDown(e)
  }
  return <dialog {...dialogo} onKeyDown={teclar} className="dv dv-janela" aria-labelledby={id}>
    {montada && <><Guias /><Miolo key={vez} {...resto} idTitulo={id} /></>}
  </dialog>
}
