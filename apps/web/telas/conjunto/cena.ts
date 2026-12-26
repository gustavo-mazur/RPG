'use client'
import { createContext, useContext, useEffect, useState } from 'react'

/** Quanto um painel ou uma caixa ainda fica na tela depois de fechado, com folga. */
const SAINDO = 360, OLHAR = 40

export const ContextoDaBandeja = createContext(false)
/** O painel ou a caixa em conjunto está na tela, com a bandeja 3D dela. Quem mostra outra bandeja deve largá-la: basta uma cena 3D por vez. */
export const useBandejaOcupada = () => useContext(ContextoDaBandeja)

/** Verdadeiro enquanto está aberto e até acabar de sair. */
export function useNaTela(aberto: boolean) {
  const [saindo, sair] = useState(false)
  useEffect(() => {
    if (aberto) { sair(true); return }
    const t = setTimeout(() => sair(false), SAINDO)
    return () => clearTimeout(t)
  }, [aberto, saindo])
  return aberto || saindo
}

const NO_CAMINHO = 'dialog[open] canvas, dialog[open][data-fase=saindo]'
/** Espera sair a janela que tem uma cena 3D e a que está fechando, que ainda vai devolver o foco. Devolve como desistir. */
export function semOutraCena(fazer: () => void) {
  let t: ReturnType<typeof setTimeout> | undefined
  const olhar = () => { if (document.querySelector(NO_CAMINHO)) t = setTimeout(olhar, OLHAR); else fazer() }
  olhar()
  return () => clearTimeout(t)
}
