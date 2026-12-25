import type { EstadoFicha } from '../../ficha/sessao'
import { rascunhoAberto, rascunhoMudou } from '../essencia/rascunho'
import { edicaoAberta, edicaoMudou } from '../mochila/edicao'

/** As abas com uma edição aberta que ainda não foi salva. */
export const edicoesAbertas = ({ previa, espera }: Pick<EstadoFicha, 'previa' | 'espera'>) => [
  ...previa?.mudou ? [{ aba: 'personagem' as const, nome: 'Personagem' }] : [],
  ...rascunhoMudou(rascunhoAberto(espera)) ? [{ aba: 'essencia' as const, nome: 'Essência' }] : [],
  ...edicaoMudou(edicaoAberta(espera)) ? [{ aba: 'mochila' as const, nome: 'Mochila' }] : [],
]
