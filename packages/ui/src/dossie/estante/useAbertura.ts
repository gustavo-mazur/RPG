'use client'

import { animate } from 'animejs/animation'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from '../movimento/tempos'

export const semMovimento = () => window.matchMedia(CONSULTA_REDUZIR).matches

/** Cada pasta empurra as de baixo pela soma do que ainda falta abrir nas de cima. */
function empurrar(lista: Element) {
  let soma = 0
  for (const item of Array.from(lista.children) as HTMLElement[]) {
    item.style.translate = soma ? `0 ${-soma}px` : ''
    soma += Number(item.dataset.falta ?? 0)
  }
}

/**
 * Abre e fecha o texto da pasta. O React já o desenhou inteiro; aqui o pé da moldura (`--dv-falta`)
 * e as pastas de baixo percorrem o caminho. Um clique no meio parte de onde estava.
 */
export function useAbertura(raiz: RefObject<HTMLLIElement | null>, aberta: boolean, aoFechar: () => void) {
  const falta = useRef<number | null>(null)
  const antes = useRef(aberta)

  useLayoutEffect(() => {
    if (antes.current === aberta) return
    antes.current = aberta
    const li = raiz.current, texto = li?.querySelector<HTMLElement>('.dv-estante-texto')
    const lista = li?.parentElement, armario = lista?.closest<HTMLElement>('.dv-estante-armario')
    if (!li || !texto || !lista || semMovimento()) return void (aberta || aoFechar())

    const total = texto.offsetHeight
    // Quanto o móvel cresce junto; zero quando a lista rola por dentro.
    const comTexto = armario?.offsetHeight ?? 0
    texto.hidden = true
    const cresce = comTexto - (armario?.offsetHeight ?? 0)
    texto.hidden = false

    const aplicar = (v: number) => {
      falta.current = v
      li.dataset.falta = String(v)
      li.style.setProperty('--dv-falta', `${v}px`)
      texto.style.clipPath = `inset(0 0 ${v}px 0)`
      armario?.style.setProperty('--dv-falta', `${v * cresce / total}px`)
      empurrar(lista)
    }
    const obj = { v: falta.current ?? (aberta ? total : 0) }
    aplicar(obj.v)
    const terminar = () => {
      if (!aberta) aoFechar()
      aplicar(0)
      texto.style.clipPath = ''
      falta.current = null
    }
    const duracao = aberta ? TEMPO.longo : TEMPO.medio
    const animacoes = [animate(obj, {
      v: aberta ? 0 : total, duration: duracao, ease: CURVA.assentar,
      onRender: () => aplicar(obj.v), onComplete: terminar,
    })]
    // Fechando perto do fim da lista, a rolagem recua junto em vez de saltar no último quadro.
    const fim = Math.max(0, lista.scrollHeight - total - lista.clientHeight)
    if (!aberta && lista.scrollTop > fim) animacoes.push(animate(lista, { scrollTop: fim, duration: duracao, ease: CURVA.assentar }))
    return () => animacoes.forEach(a => a.cancel())
    // Só a troca de `aberta` move a pasta.
  }, [aberta])
}
