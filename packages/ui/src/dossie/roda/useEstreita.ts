'use client'

import { useLayoutEffect, useState, type RefObject } from 'react'
import { R } from './formas'

/** Largura até a qual a placa sai por baixo. Acompanha o `@container roda` de placa.css. */
const ESTREITA = 820
/** Meia largura do desenho e espessura do disco, em unidades dele. */
const MEIO = 396, ESPESSURA = 24

/**
 * Diz se a peça está estreita e, nesse caso, recorta o trilho da placa pela curva de baixo do disco
 * e mede quanto ela precisa subir para sumir atrás dele.
 */
export function useEstreita(peca: RefObject<HTMLDivElement | null>) {
  const [estreita, setEstreita] = useState(false)
  useLayoutEffect(() => {
    const raiz = peca.current
    if (!raiz) return
    const medir = () => {
      const curta = raiz.clientWidth <= ESTREITA
      setEstreita(curta)
      const trilho = raiz.querySelector<HTMLElement>('.dv-roda-trilho')
      const disco = raiz.querySelector('.dv-roda-disco-todo')
      if (!trilho || !disco) return
      if (!curta) {
        trilho.style.clipPath = ''
        trilho.style.removeProperty('--dv-some')
        return
      }
      const t = trilho.getBoundingClientRect(), d = disco.getBoundingClientRect()
      const escala = d.width / (MEIO * 2), raio = R.aro * escala
      const cx = d.left + d.width / 2 - t.left, cy = d.top + d.height / 2 - t.top
      const baixo = cy + ESPESSURA * escala
      // Só a curva de baixo do disco, da esquerda para a direita. A placa estreita não passa da
      // largura dele (placa.css), então não sobra linha reta em lugar nenhum.
      const arco = Array.from({ length: 33 }, (_, i) => {
        const a = Math.PI * (1 - i / 32)
        return `${(cx + raio * Math.cos(a)).toFixed(1)}px ${(baixo + raio * Math.sin(a)).toFixed(1)}px`
      })
      trilho.style.clipPath = `polygon(${[...arco, `${(cx + raio).toFixed(1)}px 2000px`,
        `${(cx - raio).toFixed(1)}px 2000px`].join(',')})`
      // As pontas da placa escondida precisam ficar acima da curva ali, que é mais alta que o meio.
      trilho.style.setProperty('--dv-some', `${(10 - baixo - raio * .2).toFixed(1)}px`)
    }
    medir()
    const olho = new ResizeObserver(medir)
    olho.observe(raiz)
    return () => olho.disconnect()
  }, [peca])
  return estreita
}
