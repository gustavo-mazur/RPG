import type { Timeline } from 'animejs/timeline'
import { stagger } from 'animejs/utils'
import { CURVA, PASSO, TEMPO } from '../movimento/tempos'
import { fios, type NomeNaipe } from './naipes'

/** Gesto curto de cada naipe, do instante zero até `DURACAO_GESTO`. Todos acabam no desenho parado. */
export const DURACAO_GESTO = TEMPO.longo
const meio = DURACAO_GESTO / 2

export const GESTOS: Record<NomeNaipe, (tl: Timeline, raiz: HTMLElement) => void> = {
  // O corte: as lâminas atravessam e as metades do círculo escorregam uma contra a outra.
  espadas: tl => {
    tl.add('.dv-carta-laminas-cima', { x: [-150, 0], y: [190, 0], duration: meio, ease: CURVA.bater }, 0)
      .add('.dv-carta-laminas-baixo', { x: [150, 0], y: [-190, 0], duration: meio, ease: CURVA.bater }, 0)
      .add('.dv-carta-metade-cima', { x: [0, 26, 0], y: [0, -30, 0], duration: meio }, meio)
      .add('.dv-carta-metade-baixo', { x: [0, -26, 0], y: [0, 30, 0], duration: meio }, meio)
  },
  // Os fios apertam e as âncoras seguram.
  copas: (tl, raiz) => {
    const linhas = [...raiz.querySelectorAll('.dv-carta-fio')], estado = { aperto: 0 }
    const riscar = () => fios(estado.aperto).forEach((d, i) => linhas[i]?.setAttribute('d', d))
    tl.add(estado, { aperto: [0, 1, 0], duration: DURACAO_GESTO, onUpdate: riscar, onComplete: riscar }, 0)
      .add('.dv-carta-ancora', { scale: [1, 1.25, 1], duration: DURACAO_GESTO }, 0)
  },
  // As ondas saem do centro.
  paus: tl => {
    tl.add('.dv-carta-onda', { scale: [.3, 1], opacity: [0, 1], duration: meio, delay: stagger(PASSO.curto, { from: 'last' }) }, 0)
  },
  // O ajuste corre no trilho e o mostrador acompanha.
  ouros: tl => {
    tl.add('.dv-carta-ajuste', { y: [0, -190, 0], duration: DURACAO_GESTO }, 0)
      .add('.dv-carta-escala', { rotate: [0, -36, 0], duration: DURACAO_GESTO }, 0)
  },
}
