import { useCallback, useSyncExternalStore } from 'react'

// A escolha entre celular e computador é feita aqui, em código: só uma versão é desenhada por vez.
// No servidor (e na hidratação) vale o celular; o cliente corrige logo em seguida, sem erro.
export function useMedia(query:string){
  const subscribe=useCallback((changed:()=>void)=>{
    const media=window.matchMedia(query)
    media.addEventListener('change',changed)
    return ()=>media.removeEventListener('change',changed)
  },[query])
  return useSyncExternalStore(subscribe,()=>window.matchMedia(query).matches,()=>false)
}
/** Lateral fixa e conteúdo em colunas. */
export const useDesktop=()=>useMedia('(min-width: 1024px)')
/** A Mesa fica fixa à direita; abaixo disso ela abre por cima. */
export const useWide=()=>useMedia('(min-width: 1280px)')
