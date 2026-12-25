'use client'
import { useCallback, useEffect, useRef } from 'react'
import { sectionErrors } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { comVagas } from '../../traducao/personagem'
import { useTelaDaFicha } from '../ficha/contexto'

/** Recebe a ficha como está na prévia e devolve o que muda. */
export type Mudar = (mudanca: (ficha: Sheet) => Partial<Sheet>) => void

/** A aba inteira em edição: uma prévia só, que vive na sessão e sobrevive à troca de aba. */
export function useEdicao() {
  const { sessao, estado } = useFichaAberta()
  const { avisar } = useTelaDaFicha()
  const naTela = useRef(false)
  useEffect(() => { naTela.current = true; return () => { naTela.current = false } }, [])

  const previa = estado.previa?.secao === 'character' ? estado.previa : undefined
  const mudar = useCallback<Mudar>(mudanca => {
    const { ficha, previa } = sessao.estado()
    if (!ficha || !previa) return
    const parte = mudanca(previa.ficha), nova = { ...previa.ficha, ...parte }
    // Perícias já chegam encaixadas; o que mexe nas vagas é o resto.
    sessao.previa.mudar(parte.attributes || parte.chosenAspects ? comVagas(ficha, nova) : nova)
  }, [sessao])

  const salvar = async () => {
    const minha = sessao.estado().previa?.ficha
    if (!minha) return
    avisar('')
    const { aceito, mensagem, fim } = sessao.previa.salvar()
    if (!aceito) return avisar(mensagem ?? '')
    const resultado = await fim
    // Recusada pelo servidor, a edição reabre como estava. Se havia outra mudança na fila, quem resolve é o aviso da ficha.
    if (resultado.ok || resultado.motivo !== 'recusada' || sessao.estado().pendentes !== 1 || !naTela.current) return
    if (!(await sessao.descartar()).ok) return
    sessao.previa.abrir('character')
    sessao.previa.mudar(minha)
    avisar('Não salvou. ' + resultado.mensagem)
  }

  return {
    previa, mudar, salvar,
    erros: previa && estado.ficha ? sectionErrors(estado.ficha, previa.ficha, 'character') : [],
    abrir: () => { avisar(''); sessao.previa.abrir('character') },
    cancelar: () => { avisar(''); sessao.previa.cancelar() },
  }
}
