import type { EstadoFicha } from '../../ficha/sessao'
import { rascunhoAberto, rascunhoMudou } from '../essencia/rascunho'

/** As abas com uma edição aberta que ainda não foi salva. */
export const edicoesAbertas = ({ previa, espera }: Pick<EstadoFicha, 'previa' | 'espera'>) => [
  ...previa?.mudou ? [{ aba: 'personagem' as const, nome: 'Personagem' }] : [],
  ...rascunhoMudou(rascunhoAberto(espera)) ? [{ aba: 'essencia' as const, nome: 'Essência' }] : [],
]
