// Movimento das cartas e das garras. O React já desenhou o fim; aqui cada peça só percorre o caminho.
import { createTimeline, type Timeline } from 'animejs/timeline'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'

/** Altura da carta. Igual à do pilha.css. */
const ALTA = 235

type Foto = { x: number; y: number; l: number; frente: boolean; fantasma?: HTMLElement }
export type Retrato = Map<string, Foto>
type Estado = { ids: readonly string[]; frente?: string; escolhida?: string }

const lugar = (raiz: HTMLElement, el: Element) => {
  const a = raiz.getBoundingClientRect(), b = el.getBoundingClientRect()
  return { x: b.left + b.width / 2 - a.left, y: b.top + b.height / 2 - a.top, l: b.width }
}
const pecas = (raiz: HTMLElement) => raiz.querySelectorAll<HTMLElement>('li[data-carta] > .dv-baralho-peca')

export function fotografar(raiz: HTMLElement, ids: readonly string[]): Retrato {
  return new Map([...pecas(raiz)].map(p => {
    const li = p.parentElement!, id = li.dataset.carta!
    return [id, { ...lugar(raiz, p), frente: li.hasAttribute('data-frente'), fantasma: ids.includes(id) ? undefined : p.cloneNode(true) as HTMLElement }]
  }))
}

export function mover(raiz: HTMLElement, retrato: Retrato, antes: Estado, agora: Estado) {
  if (semMovimento()) return []
  const parar: (() => void)[] = []
  const tocar = (limpar: () => void, montar: (t: Timeline) => void) => {
    let t: Timeline | null = null, feito = false
    const fim = () => { if (feito) return; feito = true; t?.revert(); limpar() }
    t = createTimeline({ onComplete: fim })
    montar(t)
    parar.push(fim)
  }
  const saiu = [...retrato.values()].some(f => f.fantasma)

  const trocou = antes.frente !== agora.frente && [...retrato.keys()].includes(agora.frente!)

  for (const peca of pecas(raiz)) {
    const li = peca.parentElement!, id = li.dataset.carta!, foto = retrato.get(id), frente = li.hasAttribute('data-frente')
    const limpar = () => { peca.style.transform = li.style.zIndex = '' }
    const z = +getComputedStyle(li).zoom || 1
    if (!foto) {
      if (antes.ids.includes(id)) continue
      // Carta nova: entra por cima, passa um pouco do lugar e assenta.
      li.style.zIndex = '3'
      tocar(limpar, t => t
        .add(peca, { translateY: [-(ALTA + 130), 7], rotate: [-7, 1], duration: 400, ease: CURVA.assentar }, 0)
        .add(peca, { translateY: 0, rotate: 0, duration: 110 }, 400))
      continue
    }
    // A carta muda de tamanho quando entra ou sai da pilha: parte do tamanho antigo.
    const fim = lugar(raiz, peca), x = (foto.x - fim.x) / z, y = (foto.y - fim.y) / z, s = foto.l / fim.l, espera = saiu ? 180 : 0
    const partir = () => { peca.style.transform = `translate(${x}px, ${y}px) scale(${s})` }
    // Enquanto a escolhida é puxada, as cartas continuam empilhadas como antes: nada é cortado.
    const pilha = () => { li.style.zIndex = String(foto.frente ? 40 : antes.ids.indexOf(id) + 1) }
    if (trocou) pilha()
    if (frente && !foto.frente) {
      // Puxa para cima por trás das outras, passa para a frente, desce crescendo e assenta.
      partir()
      tocar(limpar, t => t
        .add(peca, { translateX: [x, x], translateY: [y, y - 10], scale: [s, s], duration: 150, ease: CURVA.assentar }, espera)
        .call(() => { li.style.zIndex = '50' }, espera + 150)
        .add(peca, { translateX: 0, translateY: -10, scale: 1.06, duration: 250, ease: CURVA.assentar }, espera + 150)
        .add(peca, { translateY: 3, scale: 1, duration: 90, ease: CURVA.sair }, espera + 400)
        .add(peca, { translateY: 0, duration: 80 }, espera + 490))
    } else if (!frente && foto.frente) {
      // Recua e volta para a pilha, já por trás da que chegou.
      partir()
      tocar(limpar, t => t
        .add(peca, { translateX: [x, x], translateY: [y, y], scale: [s, s * .96], duration: 150, ease: CURVA.assentar }, espera)
        .call(() => { li.style.zIndex = '' }, espera + 150)
        .add(peca, { translateX: 0, translateY: 0, scale: 1, duration: 280, ease: CURVA.assentar }, espera + 150))
    } else if (trocou || Math.abs(x) > .5 || Math.abs(y) > .5 || Math.abs(s - 1) > .01) {
      partir()
      tocar(limpar, t => t
        .call(() => { li.style.zIndex = '' }, espera + 150)
        .add(peca, { translateX: [x, 0], translateY: [y, 0], scale: [s, 1], duration: 280, ease: CURVA.assentar }, espera + 150))
    }
  }

  // Carta excluída: a cópia dela solta, levanta e cai por trás da borda de baixo.
  const poco = raiz.querySelector<HTMLElement>('.dv-baralho-poco')
  for (const { fantasma, x, y, l } of retrato.values()) {
    if (!fantasma || !poco) continue
    const v = raiz.getBoundingClientRect(), b = poco.getBoundingClientRect(), z = l / 150, caixa = document.createElement('div')
    caixa.className = 'dv-baralho-fantasma'
    caixa.inert = true
    caixa.setAttribute('aria-hidden', 'true')
    caixa.style.cssText = `zoom:${z};left:${(x - (b.left - v.left)) / z - 75}px;top:${(y - (b.top - v.top)) / z - ALTA / 2}px`
    caixa.append(fantasma)
    poco.append(caixa)
    tocar(() => caixa.remove(), t => t
      .add(caixa, { translateY: [0, -18], rotate: [0, -4], scale: [1, 1.03], duration: 140, ease: CURVA.assentar }, 0)
      .add(caixa, { translateY: ALTA + 190, rotate: 11, duration: 380, ease: CURVA.sair }, 190))
  }

  // Garras: abrem antes de a carta sair e só fecham depois que ela assentou.
  const tinha = !!antes.escolhida, tem = !!agora.escolhida
  if (antes.escolhida !== agora.escolhida) {
    const garras = [...raiz.querySelectorAll<HTMLElement>('.dv-baralho-garra')]
    const limpar = () => garras.forEach(g => { g.style.transform = g.style.visibility = '' })
    garras.forEach(g => { g.style.visibility = 'visible'; g.style.transform = `translateX(${tinha ? '0%' : '-102%'})` })
    const quando = tem && retrato.get(agora.escolhida!)?.frente ? 130 : saiu ? 750 : 570
    tocar(limpar, t => {
      if (tinha) t.add(garras, { translateX: ['0%', '-102%'], duration: 120, ease: CURVA.sair }, 0)
      if (!tem) return
      t.add(garras, { translateX: ['-102%', '-24%'], duration: 130, ease: CURVA.sair }, quando)
        .add(garras, { translateX: '3%', duration: 90, ease: CURVA.bater }, quando + 130)
        .add(garras, { translateX: '0%', duration: 90 }, quando + 220)
    })
  }
  return parar
}
