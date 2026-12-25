// Os dois movimentos que precisam de cópias da peça: a folha que vira e a placa que rasga nos furos.
import { animate } from 'animejs/animation'
import { CURVA } from '../movimento/tempos'

const semIds = (el: Element) => [el, ...el.querySelectorAll('[id]')].forEach(e => e.removeAttribute('id'))
const caixa = (classe: string) => Object.assign(document.createElement('span'), { className: classe })

/** Cópia da folha aberta, com a rolagem onde estava. Tire antes de trocar de nota. */
export function copiarFolha(folha: HTMLElement) {
  const copia = folha.cloneNode(true) as HTMLElement
  semIds(copia)
  return { copia, rolou: folha.querySelector('textarea.dv-fichario-texto')?.scrollTop ?? 0 }
}

/** A folha antiga gira nos furos e some por trás da régua. A nova já está desenhada embaixo. */
export function virarFolha(pagina: HTMLElement, { copia, rolou }: ReturnType<typeof copiarFolha>) {
  pagina.querySelector(':scope > .dv-fichario-vao')?.remove()
  const vao = caixa('dv-fichario-vao'), virada = caixa('dv-fichario-virada'), verso = caixa('dv-fichario-verso')
  vao.setAttribute('aria-hidden', 'true')
  vao.inert = true
  const chapa = copia.querySelector(':scope > .dv-moldura')
  if (chapa) verso.append(chapa.cloneNode(true))
  virada.append(copia, verso)
  vao.append(virada)
  pagina.append(vao)
  const texto = copia.querySelector('textarea.dv-fichario-texto')
  if (texto) texto.scrollTop = rolou
  animate(virada, {
    rotateY: [{ from: 0, to: -90, duration: 400, ease: 'in(1.7)' }, { to: -180, duration: 220, ease: 'out(2)' }],
    onComplete: () => vao.remove(),
  })
}

/** Onde a placa rasga: a borda em zigue-zague, logo depois dos furos. `y` em %, `x` em px. */
const RASGO = [[0, 50], [13, 56], [24, 49], [38, 58], [50, 51], [63, 57], [74, 48], [88, 55], [100, 50]] as const

const LINHA = RASGO.map(([y, x]) => `${x}px ${y}%`)
/** Os dois pedaços: a classe e o recorte de cada um. */
export const PEDACOS = [
  ['dv-fichario-tira', `polygon(-20px -60px, 50px -60px, ${LINHA.join(',')}, 50px 160%, -20px 160%)`],
  ['dv-fichario-resto', `polygon(50px -60px, 130% -60px, 130% 160%, 50px 160%, ${[...LINHA].reverse().join(',')})`],
] as const
/** O traço da borda rasgada, num quadro de 100 × 100 esticado na altura da placa. */
export const TRACO_DO_RASGO = `M${RASGO.map(([y, x]) => `${x} ${Math.min(97, Math.max(2, y))}`).join('L')}`

/**
 * A tira dos furos fica um instante nas argolas; o resto cai. Devolve a promessa do fim e como desfazer.
 * As duas partes são cópias recortadas da própria placa, com a borda rasgada contornada.
 */
export function rasgar(item: HTMLElement) {
  const placa = item.querySelector<HTMLElement>('.dv-fichario-placa')!
  const partes = PEDACOS.map(([classe, recorte]) => {
    const parte = caixa(`dv-fichario-parte ${classe}`)
    parte.setAttribute('aria-hidden', 'true')
    const copia = placa.cloneNode(true) as HTMLElement
    semIds(copia)
    copia.inert = true
    copia.style.clipPath = recorte
    const prendedor = item.querySelector('.dv-fichario-prendedor')
    parte.append(copia)
    if (prendedor && classe === 'dv-fichario-resto') parte.append(prendedor.cloneNode(true))
    // O traço do rasgo acompanha a altura da placa.
    parte.insertAdjacentHTML('beforeend', `<svg class="dv-fichario-rasgo" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${TRACO_DO_RASGO}"/></svg>`)
    item.append(parte)
    return parte
  })
  item.toggleAttribute('data-rasgando', true)
  const [tira, resto] = partes
  const animacoes = [
    animate(resto, {
      x: [{ from: 0, to: 5, duration: 90 }, { to: 6, duration: 540 }],
      y: [{ from: 0, to: 0, duration: 90 }, { to: 5, duration: 120 }, { to: 280, duration: 440, ease: CURVA.sair }],
      rotate: [{ from: 0, to: 1.5, duration: 90 }, { to: 3, duration: 120 }, { to: 8, duration: 440, ease: CURVA.sair }],
      opacity: { from: 1, to: 0, delay: 560, duration: 90 },
    }),
    animate(tira, {
      x: [{ from: 0, to: -4, duration: 90 }, { to: -4, duration: 540 }],
      rotate: { from: 0, to: -9, delay: 330, duration: 220 },
      y: { from: 0, to: 34, delay: 450, duration: 250, ease: CURVA.sair },
      opacity: { from: 1, to: 0, delay: 570, duration: 130 },
    }),
  ]
  return {
    fim: new Promise<void>(pronto => setTimeout(pronto, 720)),
    desfazer: () => { animacoes.forEach(a => a.revert()); partes.forEach(p => p.remove()); item.removeAttribute('data-rasgando') },
  }
}
