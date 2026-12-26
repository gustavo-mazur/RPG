import {Vector3} from 'three'
import {enquadrar} from './enquadro'

/** Um círculo dentro do disco de raio 1. Esticado para o oval da caixa, vira um oval igual a ela, só que menor. */
export type Lugar={x:number,z:number,raio:number}
export const INTEIRO:Lugar={x:0,z:0,raio:1}
/** Um respiro entre os vizinhos. */
const FOLGA=.97
const PARTIDA:Record<number,number>={2:Math.PI,4:-Math.PI*.75}

/** Onde cabem os dados de cada pessoa: em roda e, a partir de sete, com uma no meio. Os círculos não se tocam. */
export function lugares(n:number):Lugar[]{
  if(n<2)return n?[INTEIRO]:[]
  const naRoda=n<7?n:n-1,s=Math.sin(Math.PI/naRoda),raio=s/(1+s),de=PARTIDA[n]??-Math.PI/2
  const roda=Array.from({length:naRoda},(_,i)=>{const a=de+i/naRoda*Math.PI*2;return {x:(1-raio)*Math.cos(a),z:(1-raio)*Math.sin(a),raio:raio*FOLGA}})
  return n<7?roda:[{x:0,z:0,raio:raio*FOLGA},...roda]
}

/** Meio da borda clara, a partir do espaço dos dados. */
const BORDA=.55
/** O canto direito de cima é do botão de ampliar. */
const EM_CIMA=88

export type Rotulo={esquerda:number,topo:number,/** Quanto cabe na faixa. */largura:number}
/**
 * Onde escrever o nome de cada um, em porcentagem da caixa. São duas faixas, na borda de cima e na de baixo, onde não há
 * dados: cada etiqueta fica na faixa mais perto dos dados dela e na mesma ordem. A de quem está no meio fica no vão entre
 * os dados dele e os da roda.
 */
export function rotulos(aspecto:number,n:number):Rotulo[]{
  const {camera,arena}=enquadrar(aspecto),p=new Vector3(),altura=(z:number)=>(1-p.set(0,0,z).project(camera).y)*50
  const nos=lugares(n).map((l,i)=>({...l,i})),saida:Rotulo[]=[]
  const meio=n>=7?nos.shift():undefined
  if(meio)saida[0]={esquerda:50,topo:altura((1-meio.raio/FOLGA)/2*arena.z),largura:34}
  const cima=nos.filter(l=>l.z<-1e-6),baixo=nos.filter(l=>l.z>=-1e-6)
  for(const [faixa,z,total] of [[cima,-1,EM_CIMA],[baixo,1,100]] as const)
    faixa.toSorted((a,b)=>a.x-b.x).forEach((l,k)=>{
      saida[l.i]={esquerda:(k+.5)/faixa.length*total,topo:altura(z*(arena.z+BORDA)),largura:Math.min(faixa.length<2?70:46,total/faixa.length-1.5)}
    })
  return saida
}
