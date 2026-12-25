import {Vector3} from 'three'
import {enquadrar} from './enquadro'

/** Um círculo dentro do disco de raio 1. Esticado para o oval da caixa, vira um oval igual a ela, só que menor. */
export type Lugar={x:number,z:number,raio:number}
export const INTEIRO:Lugar={x:0,z:0,raio:1}
/** Um respiro entre os vizinhos. */
const FOLGA=.97
const PARTIDA:Record<number,number>={2:Math.PI,4:-Math.PI*.75,6:Math.PI}

/** Onde cabem os dados de cada pessoa: em roda e, a partir de sete, com uma no meio. Os círculos não se tocam. */
export function lugares(n:number):Lugar[]{
  if(n<2)return n?[INTEIRO]:[]
  const naRoda=n<7?n:n-1,s=Math.sin(Math.PI/naRoda),raio=s/(1+s),de=PARTIDA[n]??-Math.PI/2
  const roda=Array.from({length:naRoda},(_,i)=>{const a=de+i/naRoda*Math.PI*2;return {x:(1-raio)*Math.cos(a),z:(1-raio)*Math.sin(a),raio:raio*FOLGA}})
  return n<7?roda:[{x:0,z:0,raio:raio*FOLGA},...roda]
}

/** Onde escrever embaixo de cada lugar, em porcentagem da caixa. */
export function rotulos(aspecto:number,n:number){
  const {camera,arena}=enquadrar(aspecto),p=new Vector3()
  return lugares(n).map(l=>{
    const x=l.x*arena.x,z=l.z*arena.z,meio=p.set(x,0,z+l.raio*arena.z*(n<2?.9:.8)).project(camera),em={esquerda:(meio.x+1)*50,topo:(1-meio.y)*50}
    return {...em,largura:(p.set(x+l.raio*arena.x,0,z).project(camera).x+1)*100-em.esquerda*2}
  })
}
