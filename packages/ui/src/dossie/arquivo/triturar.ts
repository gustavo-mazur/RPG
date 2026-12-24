/**
 * Triturador da folha 36. A boca de metal sobe de trás da frente da gaveta, trava, e o papel entra por ela.
 * Acima da boca, o papel inteiro; abaixo, tiras. Cada tira é uma cópia da peça recortada na sua coluna,
 * por isso mostra o pedaço real. `desenhar(t)` é função só do tempo: a animação e a foto parada usam a mesma.
 */
import { desenharBoca, FENDA } from './boca'

const TRAVA = 280, DESCE = 900, CORTE = 150, QUEDA = 420, TIRA = 1180, VOLTA = 1500
export const FIM = 1800

// Uma linha por tira: sobra em relação à frente, giro, desvio na queda, atraso.
const TIRAS = [
  [-46, -13, -16, 110], [-22, -5, -7, 30], [-8, -16, -12, 160], [-52, 4, -3, 0], [-4, -7, -5, 130],
  [-36, 9, 4, 60], [-12, -3, 2, 180], [-48, 14, 9, 20], [-18, 6, 8, 140], [-30, 17, 17, 80],
] as const

const entre = (v: number) => Math.min(1, Math.max(0, v))
const suave = (p: number) => p * p * (3 - 2 * p)
const no = (classe: string, pai: Element) => pai.appendChild(Object.assign(document.createElement('span'), { className: classe }))

export function montarTrituradora(peca: HTMLElement, papel: HTMLElement) {
  const base = peca.getBoundingClientRect()
  const { offsetWidth: l, offsetHeight: h } = papel
  const frente = peca.closest('.dv-arquivo')?.querySelector('.dv-arquivo-frente')?.getBoundingClientRect().top
  const fundo = Math.min(h, frente === undefined ? h : frente - base.top)
  const sobra = Math.min(200, fundo * .6, Math.max(96, fundo * .36))
  const boca = fundo - sobra, altura = h - boca, curso = boca + 4

  const palco = no('dv-arquivo-trituradora', peca)
  palco.setAttribute('aria-hidden', 'true')
  const copia = (pai: Element) => {
    const c = pai.appendChild(papel.cloneNode(true) as HTMLElement)
    c.querySelectorAll('.dv-foco, .dv-arquivo-presilha').forEach(e => e.remove())
    Object.assign(c.style, { position: 'absolute', top: '0', left: '0', width: `${l}px`, height: `${h}px`, margin: '0', translate: 'none', transition: 'none' })
    return c
  }
  const alto = no('dv-arquivo-inteiro', palco)
  alto.style.height = `${boca}px`
  const inteiro = copia(alto)
  const largura = l / TIRAS.length
  const tiras = TIRAS.map((dados, i) => {
    const tira = no('dv-arquivo-tira', palco)
    Object.assign(tira.style, { left: `${i * largura}px`, top: `${boca}px`, width: `${largura}px`, height: `${altura}px` })
    const dentro = copia(tira)
    dentro.style.left = `${-i * largura}px`
    const bordas = [0, 1, 2].map(n => no(`dv-arquivo-borda dv-arquivo-borda${n}`, tira))
    const comprimento = Math.min(altura, sobra + dados[0] * sobra / 160)
    return { tira, dentro, bordas, apara: altura - comprimento, giro: dados[1], desvio: dados[2], atraso: dados[3] }
  })
  const barra = no('dv-arquivo-boca', palco)
  barra.style.top = `${boca - FENDA}px`
  barra.innerHTML = desenharBoca(l)
  const presilha = papel.querySelector<HTMLElement>('.dv-arquivo-presilha')
  const solta = presilha && palco.appendChild(presilha.cloneNode(true) as HTMLElement)
  papel.style.visibility = 'hidden'

  const desenhar = (t: number) => {
    const travada = t >= TRAVA
    const corte = entre((t - TRAVA) / CORTE)
    const p = entre((t - TRAVA) / DESCE)
    // Arranca, puxa em passo quase constante e engole o fim.
    const y = curso * (p * .6 + suave(p) * .4)
    const tremor = p > 0 && p < 1 ? Math.sin(t / 17) * 1.3 : 0
    // A barra sobe, passa um nada do ponto e trava; no fim desce para trás da frente.
    const sobe = entre(t / TRAVA), volta = entre((t - VOLTA) / (FIM - VOLTA)), fora = h - boca + FENDA + 6
    barra.style.transform = `translate(${tremor * .4}px, ${fora * ((1 - sobe) ** 2 - Math.sin(Math.PI * entre((sobe - .7) / .3)) * .03 + volta * volta)}px)`
    // Antes de travar, a barra passa na frente do crachá; depois, o crachá entra na fenda.
    barra.style.zIndex = travada ? '2' : '5'
    alto.style.height = `${travada ? boca : h}px`
    inteiro.style.transform = `translate(${tremor}px, ${y}px)`
    tiras.forEach(({ tira, dentro, bordas, apara, giro, desvio, atraso }, i) => {
      const q = entre((t - TIRA - atraso * .66) / QUEDA), aberto = suave(p)
      const b = apara * entre(p * 1.8) * corte, vao = 2.5 * corte
      tira.style.visibility = travada ? 'visible' : 'hidden'
      tira.style.clipPath = `inset(0px ${vao}px ${b}px ${vao}px)`
      tira.style.transform = `translate(${tremor * (i % 2 ? -1 : 1) + (i - 4.5) * 2 * aberto + desvio * q}px, ${q * q * (altura + 40)}px) rotate(${-(i - 4.5) * .65 * aberto + giro * q}deg)`
      dentro.style.transform = `translateY(${y - boca}px)`
      bordas.forEach(e => { e.style.opacity = `${corte}` })
      bordas[2].style.transform = `translateY(${-b}px)`
    })
    if (solta) {
      // Salta para o lado e, já fora do alto do crachá, cai por trás dele.
      const salto = entre(t / 190), cai = entre((t - 190) / 520), s = 1 - (1 - salto) ** 2
      solta.style.zIndex = salto < .7 ? '10' : '0'
      solta.style.visibility = cai < 1 ? 'visible' : 'hidden'
      solta.style.transform = `translate(${-l * (.3 * s + .2 * cai)}px, ${-38 * s + cai * cai * (h * .8)}px) rotate(${-32 * s - 100 * cai}deg)`
    }
  }
  desenhar(0)
  return { desenhar, desfazer: () => { palco.remove(); papel.style.visibility = '' } }
}
