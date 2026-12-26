'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { ouvirRolagens } from '../../rede/rolagens'
import { useCampanhaDaFicha } from '../rolagem'
import { chegou, chegouDoMestre, noPrazo, parou, pessoa, proximoPrazo, suspenseAte, type NaCaixa } from './amigos'

/** Os dados de quem joga junto e os do mestre, enquanto a aba Jogar está aberta. Os prazos não seguem o relógio do aparelho, que pode ser acertado no meio. */
export function useAmigos() {
  const { id: ficha } = useFichaAberta(), { id: campanha } = useCampanhaDaFicha()
  const [lista, mudar] = useState<readonly NaCaixa[]>([]), [ate, adiar] = useState(0)
  useEffect(() => {
    if (!campanha) return
    const fechar = ouvirRolagens(campanha, {
      // Os próprios dados já caíram no painel.
      aoRolar: r => { if (r.characterId !== ficha) mudar(l => chegou(l, r, performance.now())) },
      aoMestre: r => mudar(l => chegouDoMestre(l, r, performance.now())),
      aoSuspense: age => adiar(a => suspenseAte(a, age, performance.now())),
    })
    return () => { fechar(); mudar([]); adiar(0) }
  }, [campanha, ficha])
  useEffect(() => {
    if (!lista.length) return
    const t = setTimeout(() => mudar(l => noPrazo(l, performance.now())), Math.max(0, proximoPrazo(lista) - performance.now()) + 20)
    return () => clearTimeout(t)
  }, [lista])
  useEffect(() => {
    if (!ate) return
    const t = setTimeout(() => adiar(0), ate - performance.now())
    return () => clearTimeout(t)
  }, [ate])
  const aoParar = useCallback((id: string, vez: string | number) => mudar(l => parou(l, id, vez)), [])
  return { pessoas: useMemo(() => lista.map(pessoa), [lista]), aoParar, suspense: ate > 0 }
}
