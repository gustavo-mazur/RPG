// Os três movimentos da pasta. O React desenha o fim; aqui só se chega até ele.
import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { CONSULTA_REDUZIR, CURVA } from '../movimento/tempos'

export const semMovimento = () => matchMedia(CONSULTA_REDUZIR).matches
const um = (raiz: HTMLElement, classe: string) => raiz.querySelector<HTMLElement>(`.dv-campanha-${classe}`)

/** A capa parte de onde está (levantada ou não) e vira até ficar de perfil na dobradiça. */
export function abrirCapa(raiz: HTMLElement, depois: () => void) {
  const capa = um(raiz, 'capa')
  if (!capa || semMovimento()) return depois()
  const alta = raiz.matches(':hover') || !!raiz.querySelector(':focus-visible') ? 1 : 0
  const t = { p: 0 }
  const pintar = () => {
    const giro = 11 * alta * (1 - t.p) - 90 * t.p
    const torto = -2.6 * alta * (1 - t.p) - 4 * Math.sin(Math.PI * t.p)
    // De perfil a capa vira um risco: some nesse instante.
    capa.style.visibility = t.p > .93 ? 'hidden' : ''
    capa.style.transform = `perspective(${1600 + 2600 * t.p}px) skewY(${torto}deg) rotateY(${giro}deg)`
  }
  raiz.dataset.abrindo = ''
  pintar()
  animate(t, {
    p: 1, duration: 460, ease: 'inOutSine', onUpdate: pintar,
    onComplete: () => {
      depois()
      // Se a tela não mudou, a capa volta pelo mesmo caminho e assenta.
      animate(t, {
        p: 0, delay: 260, duration: 380, ease: CURVA.assentar, onUpdate: pintar,
        onComplete: () => { capa.style.transform = ''; delete raiz.dataset.abrindo },
      })
    },
  })
}

/** A pergunta é um papel puxado para cima: sai por baixo da borda da folha, sem passar dela. */
export function puxarPergunta(raiz: HTMLElement, depois: () => void) {
  const papel = um(raiz, 'confirma')
  if (!papel || semMovimento()) return depois()
  animate(papel, { translateY: ['0%', '-100%'], clipPath: ['inset(0% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'], duration: 220, ease: CURVA.sair, onComplete: depois })
}

/** Presilha abre, a foto é puxada e cai; com `some`, a pasta sai depois. */
export function arrancarFoto(raiz: HTMLElement, some: boolean, depois: () => void) {
  const foto = um(raiz, 'arrancado'), grampo = foto?.parentElement?.querySelector<HTMLElement>('.dv-campanha-grampo')
  if (!foto || !grampo || semMovimento()) return depois()
  const linha = createTimeline({ onComplete: depois })
    .add(grampo, { translateY: -9, rotate: -13, duration: 180, ease: CURVA.assentar })
    .add(foto, { translateY: 9, rotate: 3, duration: 160, ease: CURVA.sair })
    .add(foto, { translateY: 230, translateX: 18, rotate: 19, duration: 440, ease: CURVA.bater })
    .add(grampo, { translateY: 0, rotate: 0, duration: 160, ease: CURVA.assentar }, '-=60')
  if (some) linha.add(raiz, { translateY: 14, opacity: 0, duration: 260, ease: CURVA.sair }, '+=160')
  else linha.add({}, { duration: 200 })
}

/** A aba vira como plaquinha: fecha com o texto velho (`trocar`) e abre com o novo. */
export function virarAba(raiz: HTMLElement, trocar: () => void) {
  const aba = um(raiz, 'aba')
  if (!aba || semMovimento()) return trocar()
  animate(aba, {
    scaleY: 0, duration: 150, ease: CURVA.sair,
    onComplete: () => { trocar(); animate(aba, { scaleY: [0, 1], duration: 240, ease: 'outBack(2)' }) },
  })
}

/** O nome digitado sai da linha e sobe até virar o título; o resto da folha aparece depois. */
export function subirTitulo(raiz: HTMLElement, de: { x: number; y: number }) {
  const titulo = um(raiz, 'titulo')?.querySelector('span')
  if (!titulo || semMovimento()) return
  // Centro do que está escrito, não da linha inteira: a régua fica parada e só o nome viaja.
  const texto = document.createRange()
  texto.selectNodeContents(titulo)
  const para = texto.getBoundingClientRect()
  animate(titulo, { translateX: [de.x - (para.left + para.width / 2), 0], translateY: [de.y - (para.top + para.height / 2), 0], duration: 420, ease: CURVA.assentar })
  const resto = raiz.querySelectorAll('.dv-campanha-linha, .dv-campanha-resumo, .dv-campanha-gente')
  animate(resto, { opacity: [0, 1], translateY: [8, 0], delay: 240, duration: 240, ease: CURVA.assentar })
}
