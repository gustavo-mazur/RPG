import { CONSULTA_REDUZIR } from './tempos'

/** A pessoa pediu menos movimento: pule a animação e vá direto ao fim. Só no navegador. */
export const semMovimento = () => window.matchMedia(CONSULTA_REDUZIR).matches
