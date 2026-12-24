'use client'

import { animate } from 'animejs/animation'
import { useRef, type RefObject } from 'react'
import { CURVA, PASSO, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

type Raiz = RefObject<HTMLElement | null>
const todos = (raiz: Raiz, seletor: string) => [...raiz.current?.querySelectorAll<HTMLElement>(seletor) ?? []]

/** Item entrando cai no encaixe com peso; o que sai sobe; quem troca de lugar desliza. */
export function useBlocos(raiz: Raiz, chave: string, concluir: (id: string) => void, saindo: readonly string[]) {
  const lugares = useRef<Map<string, [number, number]> | null>(null)
  const medir = () => new Map(todos(raiz, '.dv-carga-grade li[data-id]').map(li => [li.dataset.id!, [li.offsetLeft, li.offsetTop] as [number, number]]))

  useMovimento(raiz, () => {
    const antes = lugares.current, agora = lugares.current = medir()
    if (antes) for (const li of todos(raiz, '.dv-carga-grade li[data-id]')) {
      const de = antes.get(li.dataset.id!), para = agora.get(li.dataset.id!)!
      const bloco = li.querySelector('button')!
      if (!de) {
        // Aparece no alto, acelera até bater, amassa e assenta.
        animate(bloco, { opacity: [0, 1], duration: 70, ease: 'linear' })
        animate(bloco, { y: [{ from: -46, to: 0, duration: 230, ease: CURVA.bater }, { to: -5, duration: 90 }, { to: 0, duration: 110, ease: CURVA.bater }],
          scaleX: [{ from: .94, to: .97, duration: 230 }, { to: 1.07, duration: 60 }, { to: 1, duration: 150 }],
          scaleY: [{ from: 1.1, to: 1.06, duration: 230 }, { to: .86, duration: 60 }, { to: 1, duration: 150 }] })
        animate(li, { y: [{ from: 0, to: 0, duration: 230 }, { to: 3, duration: 60 }, { to: 0, duration: TEMPO.curto }] })
      } else if (de[0] !== para[0] || de[1] !== para[1]) {
        animate(li, { x: [de[0] - para[0], 0], y: [de[1] - para[1], 0], delay: TEMPO.curto, duration: TEMPO.medio })
      }
    }
  }, [chave], () => { lugares.current = medir(); saindo.forEach(concluir) })

  useMovimento(raiz, () => {
    for (const li of todos(raiz, '.dv-carga-grade li[data-saindo]')) {
      // Solta do encaixe (afunda um nada) e sobe.
      animate(li.querySelector('button')!, {
        y: [{ from: 0, to: 3, duration: 80 }, { to: -48, duration: 240, ease: CURVA.sair }],
        scale: [{ from: 1, to: 1, duration: 80 }, { to: 1.08, duration: 240 }],
        opacity: [{ from: 1, to: 1, duration: 200 }, { to: 0, duration: 120 }],
        onComplete: () => concluir(li.dataset.saindo!),
      })
    }
  }, [saindo.join('|')], () => saindo.forEach(concluir))
}

/** Para onde a alça voa, em px: o mesmo `translate: 160% 30%` do CSS. */
const voo = (alca: HTMLElement, volta = false): [number, number] =>
  volta || getComputedStyle(alca).translate !== 'none' ? [alca.offsetWidth * 1.6, alca.offsetHeight * .3] : [0, 0]

/** Passar do limite: a tampa treme, arqueia, a fivela estala e voa, os blocos sobram. Voltar: o inverso. */
export function useTampa(raiz: Raiz, acima: boolean, fora: string, concluir: (id: string) => void, saindo: readonly string[]) {
  const { vez } = useMudou(acima)
  useMovimento(raiz, () => {
    if (!vez) return
    const el = raiz.current!
    const voa = '.dv-carga-fivela[data-fecha] .dv-carga-voa', alca = '.dv-carga-fivela[data-fecha] .dv-carga-alca'
    if (acima) {
      animate(el, { '--arco': [{ from: 0, to: .2, duration: 70 }, { to: .04, duration: 50 }, { to: .3, duration: 60 }, { to: .16, duration: 40 },
        { to: 1.3, duration: 130, ease: CURVA.bater }, { to: .86, duration: 110 }, { to: 1.06, duration: 90 }, { to: 1, duration: 80 }] })
      animate('.dv-carga-tampa', { x: [0, -3, 3, -3, 3, -2, 0], duration: 220, ease: 'linear' })
      // A alça estica, estala e voa em arco até onde o React a desenhou.
      const [x, y] = voo(el.querySelector(voa)!)
      animate(voa, { x: [{ from: -x, to: -x, duration: 220 }, { to: 0, duration: 300, ease: 'out(2)' }],
        y: [{ from: -y, to: -y + 4, duration: 220 }, { to: -y - 26, duration: 130, ease: 'out(2)' }, { to: 0, duration: 190, ease: 'in(2)' }, { to: -5, duration: 70 }, { to: 0, duration: 70 }] })
      animate(alca, { rotate: [{ from: -46, to: -46, duration: 220 }, { to: 0, duration: 320, ease: 'out(2)' }] })
      animate('.dv-carga-riscos', { opacity: [{ from: 0, to: 0, duration: 240 }, { to: 1, duration: 60 }] })
    } else {
      // Primeiro os blocos entram, depois a tampa assenta e por último a fivela trava.
      animate(el, { '--arco': [{ from: 1, to: 1, duration: 220 }, { to: -.14, duration: 190, ease: CURVA.bater }, { to: .05, duration: 80 }, { to: 0, duration: 90 }] })
      const [sx, sy] = voo(el.querySelector(voa)!, true)
      animate(voa, { x: [{ from: sx, to: sx, duration: 300 }, { to: 0, duration: 240, ease: 'in(2)' }],
        y: [{ from: sy, to: sy, duration: 300 }, { to: -14, duration: 150, ease: 'out(2)' }, { to: 5, duration: 90, ease: CURVA.bater }, { to: 0, duration: 110 }] })
      animate(alca, { rotate: [{ from: 58, to: 58, duration: 300 }, { to: 0, duration: 240, ease: 'in(2)' }] })
      animate('.dv-carga-fivela[data-fecha]', { y: [{ from: 0, to: 0, duration: 540 }, { to: 3, duration: 50 }, { to: 0, duration: 120 }] })
    }
  }, [vez])

  useMovimento(raiz, () => {
    // Sobram de trás da tampa, um depois do outro; na volta, mergulham.
    todos(raiz, '.dv-carga-fora li:not([data-saindo]) button').forEach((b, i) => {
      if (vistos.current && !vistos.current.has(b.parentElement!.dataset.id!)) animate(b, { y: [{ from: 62, to: 62, duration: 220 + i * PASSO.medio }, { to: -8, duration: 170, ease: 'out(2)' }, { to: 0, duration: 110 }],
        opacity: [{ from: 0, to: 0, duration: 220 + i * PASSO.medio }, { to: 1, duration: 40 }] })
    })
    vistos.current = new Set(fora.split('|'))
  }, [fora], () => { vistos.current = new Set(fora.split('|')) })
  const vistos = useRef<Set<string> | null>(null)

  useMovimento(raiz, () => {
    for (const li of todos(raiz, '.dv-carga-fora li[data-saindo]')) animate(li.querySelector('button')!, {
      y: [{ from: 0, to: -10, duration: 80 }, { to: 62, duration: 180, ease: CURVA.sair }],
      opacity: [{ from: 1, to: 1, duration: 220 }, { to: 0, duration: 40 }],
      onComplete: () => concluir(li.dataset.saindo!),
    })
  }, [saindo.join('|')], () => saindo.forEach(concluir))
}
