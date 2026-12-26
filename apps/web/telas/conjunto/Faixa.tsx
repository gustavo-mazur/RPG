'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconeDado } from '@rpg/ui/src/dossie'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { ETIQUETA } from '../moldura/formas'
import { semOutraCena } from './cena'

const ABERTA = 'dialog[open]:not([data-fase=saindo])'
/** A janela de cima, ou a página. Fora de uma janela aberta, nada responde ao toque nem é lido em voz alta. */
function emCima(): HTMLElement {
  const abertas = document.querySelectorAll<HTMLElement>(ABERTA)
  return document.activeElement?.closest<HTMLElement>(ABERTA) ?? abertas[abertas.length - 1] ?? document.body
}

type Props = { texto: string; botao: string; aoTocar: () => void }
/** Uma linha sempre à vista, em qualquer aba e por cima do painel aberto, que leva ao chamado sem interromper ninguém. */
export function Faixa({ texto, botao, aoTocar }: Props) {
  const [lugar, por] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const olhar = () => por(emCima()), observar = new MutationObserver(olhar)
    olhar()
    observar.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open', 'data-fase'] })
    return () => observar.disconnect()
  }, [])
  return lugar && createPortal(<div className="dv conjunto-faixa">
    <Moldura desenho={ETIQUETA} />
    <IconeDado faces={20} tamanho={20} /><p>{texto}</p>
    <button type="button" className="dv-nativo" onClick={aoTocar}>{botao}</button>
    <Fala texto={texto} />
  </div>, lugar)
}
/** A faixa some enquanto a janela que ela abriu está aberta. Depois de fechar, o foco volta para ela, se não achou outro dono. */
export function focarFaixa() {
  const focar = () => { if (document.activeElement === document.body) document.querySelector<HTMLElement>('body > .conjunto-faixa button')?.focus() }
  // A janela só começa a sair no próximo desenho, e a faixa muda de lugar logo depois de ela sumir.
  setTimeout(() => semOutraCena(() => setTimeout(focar, 60)))
}
/** O leitor de tela só fala o que entra em uma região que já estava lá. */
function Fala({ texto }: { texto: string }) {
  const [dito, dizer] = useState('')
  useEffect(() => { const t = setTimeout(() => dizer(texto), 150); return () => clearTimeout(t) }, [texto])
  return <span role="status" className="dv-oculto">{dito}</span>
}
