import { useSyncExternalStore } from 'react'

// Preferência do aparelho: a Mesa fechada nas telas largas. Só "Fechar Mesa" e o botão da lateral a
// gravam; uma ação, Compartilhar ou Histórico abrem a coluna sem mudá-la.
const storage='rpg:mesa'
const listeners=new Set<()=>void>()
function subscribe(changed:()=>void){
  listeners.add(changed)
  window.addEventListener('storage',changed)
  return ()=>{listeners.delete(changed);window.removeEventListener('storage',changed)}
}
function choose(hidden:boolean){
  localStorage.setItem(storage,hidden?'fechada':'aberta')
  listeners.forEach(run=>run())
}

export function useMesaHidden():[boolean,(hidden:boolean)=>void]{
  return [useSyncExternalStore(subscribe,()=>localStorage.getItem(storage)==='fechada',()=>false),choose]
}
