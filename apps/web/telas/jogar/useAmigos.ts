'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { ondeOuvir, type RolagemRecebida } from '../../rede/rolagens'
import { useCampanhaDaFicha } from '../rolagem'
import { chegou, noPrazo, parou, pessoa, proximoPrazo, type NaCaixa } from './amigos'

/** Os dados de quem joga junto, enquanto a aba Jogar está aberta. O navegador refaz a conexão sozinho quando ela cai. */
export function useAmigos() {
  const { id: ficha } = useFichaAberta(), { id: campanha } = useCampanhaDaFicha()
  const [lista, mudar] = useState<readonly NaCaixa[]>([])
  useEffect(() => {
    if (!campanha) return
    const conexao = new EventSource(ondeOuvir(campanha))
    conexao.onmessage = e => {
      const rolagem = JSON.parse(e.data) as RolagemRecebida
      // Os próprios dados já caíram no painel.
      if (rolagem.characterId !== ficha) mudar(l => chegou(l, rolagem, Date.now()))
    }
    return () => { conexao.close(); mudar([]) }
  }, [campanha, ficha])
  useEffect(() => {
    if (!lista.length) return
    const t = setTimeout(() => mudar(l => noPrazo(l, Date.now())), Math.max(0, proximoPrazo(lista) - Date.now()) + 20)
    return () => clearTimeout(t)
  }, [lista])
  const aoParar = useCallback((id: string, vez: string | number) => mudar(l => parou(l, id, vez)), [])
  return { pessoas: useMemo(() => lista.map(pessoa), [lista]), aoParar }
}
