'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { message } from '../../app/client'
import type { Lugar } from '../../app/_rotas/enderecos'
import { useIr } from '../../app/_rotas/Ir'

/**
 * Uma ação por vez, com a frase do que está acontecendo e o erro em texto.
 * Se a tarefa devolve um lugar, a pessoa vai para lá, e a tela continua ocupada até sair: assim ninguém cria duas vezes.
 */
export function useAcao() {
  const ir = useIr()
  const [erro, falhar] = useState('')
  const [ocupado, ocupar] = useState('')
  const rodando = useRef(false)
  const soltar = useCallback(() => { rodando.current = false; ocupar('') }, [])

  // Voltar do site antigo pode devolver esta página como ela estava, ainda ocupada.
  useEffect(() => {
    const voltou = (e: PageTransitionEvent) => { if (e.persisted) soltar() }
    window.addEventListener('pageshow', voltou)
    return () => window.removeEventListener('pageshow', voltou)
  }, [soltar])

  const fazer = useCallback(async (frase: string, tarefa: () => Promise<Lugar | void>) => {
    if (rodando.current) return
    rodando.current = true
    falhar(''); ocupar(frase)
    try {
      const destino = await tarefa()
      if (destino) ir(destino); else soltar()
    } catch (e) { falhar(message(e)); soltar() }
  }, [ir, soltar])
  return { erro, ocupado, fazer, limpar: useCallback(() => falhar(''), []) }
}
export type Acao = ReturnType<typeof useAcao>
