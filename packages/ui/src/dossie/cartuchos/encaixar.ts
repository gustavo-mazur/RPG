import { animate } from 'animejs/animation'
import { CURVA } from '../movimento/tempos'

/**
 * O cartucho desce no encaixe: recua um pouco, cai, os pinos entram e ele assenta, com um tranco no berço.
 * `de` é a altura em que ele estava, em % do cartucho; sem ela (acabou de chegar) já começa fora.
 */
export function encaixar(raiz: HTMLElement, de: number | null) {
  const cartucho = raiz.querySelector<HTMLElement>('.dv-cartuchos-assento')
  const pinos = raiz.querySelector<SVGElement>('.dv-cartuchos-pinos')
  const berco = raiz.querySelector<SVGElement>('.dv-cartuchos-berco')
  if (!cartucho || !pinos) return
  const salto = parseFloat(getComputedStyle(raiz).getPropertyValue('--salto')) || -14
  const inicio = de ?? salto
  const alto = Math.min(inicio, salto) - 3
  pinos.style.visibility = 'visible'
  // Acabou de chegar debaixo do ponteiro: não salta de novo enquanto o ponteiro e o foco não saírem.
  const soltar = () => { delete raiz.dataset.assentado }
  if (de === null) {
    raiz.dataset.assentado = ''
    raiz.addEventListener('pointerleave', soltar, { once: true })
    raiz.addEventListener('blur', soltar, { once: true })
  }
  animate(cartucho, {
    y: [
      { from: `${inicio}%`, to: `${alto}%`, duration: inicio > salto / 2 ? 140 : 80, ease: CURVA.assentar },
      { to: '2.5%', duration: 150, ease: CURVA.bater },
      { to: '-1%', duration: 70, ease: CURVA.assentar },
      { to: '0%', duration: 70, ease: CURVA.sair },
    ],
    onComplete: () => { pinos.style.visibility = '' },
  })
  if (berco) {
    animate(berco, {
      y: [{ to: 4, duration: 60, delay: inicio > salto / 2 ? 275 : 215, ease: CURVA.assentar }, { to: -1, duration: 70 }, { to: 0, duration: 60 }],
    })
  }
  return () => { pinos.style.visibility = '' }
}
