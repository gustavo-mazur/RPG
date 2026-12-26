'use client'
import { useCallback, useMemo, useRef, useState } from 'react'
import type { MesaDaRolagem } from '@rpg/ui/src/dossie'
import type { Dado } from '@rpg/ui/src/caixa-dados/CaixaDeDados'

type NaMesa = {
  /** Cresce a cada jogada. */
  vez: number | string
  dados: readonly { faces: number; valor: number; mantido: boolean }[]
}

/**
 * Quando os dados correm e quando já pararam. Numa rerrolagem só aquele dado cai na bandeja, e depois volta para
 * junto dos outros. Dados que já estavam jogados ao abrir o painel, ou que chegam sem correr, aparecem parados.
 */
export function useMesa({ vez, dados }: NaMesa) {
  const [corrida, mudar] = useState<{ so: number | null } | null>(null)
  const [direto, porDireto] = useState(dados.length > 0)
  // Os da rolagem em conjunto já caíram na caixa: se o painel está aberto, eles só aparecem.
  const naBandeja = dados.length ? vez : null, [vista, ver] = useState(naBandeja)
  if (vista !== naBandeja) {
    ver(naBandeja)
    if (naBandeja !== null && !corrida) porDireto(true)
  }
  // O estado só muda no próximo desenho: a trava vale já, para o segundo toque não jogar de novo.
  const correndo = useRef(false)

  /** Falso quando os dados ainda correm. Chame antes de mudar os valores. */
  const correr = useCallback((so: number | null = null) => {
    if (correndo.current) return false
    correndo.current = true
    porDireto(false); mudar({ so })
    return true
  }, [])
  const aoTerminar = useCallback(() => {
    correndo.current = false
    mudar(null)
    porDireto(!!corrida && corrida.so !== null)
  }, [corrida])

  const so = corrida?.so ?? null
  const chave = JSON.stringify(dados)
  const lance = useMemo(() => {
    const todos = JSON.parse(chave) as Dado[]
    if (!todos.length) return null
    return so === null ? { id: vez, dados: todos } : { id: vez + ':' + so, dados: [{ ...todos[so], mantido: true }] }
  }, [chave, vez, so])
  const mesa = { lance, rolando: !!corrida, direto, aoTerminar } satisfies MesaDaRolagem
  return { mesa, rolando: !!corrida, so, correr }
}
