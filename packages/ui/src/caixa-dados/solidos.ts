import {Matrix3,Matrix4,Quaternion,Vector3} from 'three'

export const TIPOS=[4,6,8,10,12,20] as const
export type Faces=typeof TIPOS[number]
export const ehTipo=(n:number):n is Faces=>(TIPOS as readonly number[]).includes(n)

/** Face plana. `valor` é 0 nas quatro faces grandes do d4, que não têm número. `alto` é o topo do algarismo. */
export type Face={normal:Vector3,dist:number,valor:number,cantos:number[],centro:Vector3,alto:Vector3}
export type Solido={tipo:Faces,faces:Face[],vertices:Vector3[],raio:number}

const FI=(1+Math.sqrt(5))/2
const sinais=[-1,1]
const cubo=sinais.flatMap(x=>sinais.flatMap(y=>sinais.map(z=>new Vector3(x,y,z))))
/** As doze posições de (0, ±a, ±b) nas três permutações cíclicas. */
const ciclo=(a:number,b:number)=>sinais.flatMap(s=>sinais.flatMap(t=>[
  new Vector3(0,s*a,t*b),new Vector3(s*a,t*b,0),new Vector3(t*b,0,s*a)]))
const opostos=(lista:Vector3[])=>[...lista,...lista.map(v=>v.clone().negate())]
const tetra=[new Vector3(1,1,1),new Vector3(1,-1,-1),new Vector3(-1,1,-1),new Vector3(-1,-1,1)]
const pipa=Array.from({length:5},(_,i)=>new Vector3(Math.cos(i*Math.PI*.4),.94,Math.sin(i*Math.PI*.4)))

// O d4 é truncado: cada ponta vira uma face pequena com o número. Parado, só o vencedor aparece.
const PONTA=1.52

// `valores` segue a ordem de `normais`. Faces opostas somam faces + 1. O d20 repete a vizinhança dos dados de mesa.
const planos:Record<Faces,{normais:Vector3[],valores:number[],raio:number,ponta?:number}>={
  4:{normais:opostos(tetra),valores:[0,0,0,0,1,2,3,4],raio:1.42,ponta:PONTA},
  6:{normais:[0,1,2].flatMap(i=>sinais.map(s=>new Vector3().setComponent(i,s))),valores:[1,6,2,5,3,4],raio:1.42},
  8:{normais:cubo,valores:[8,2,3,5,4,6,7,1],raio:1.32},
  10:{normais:opostos(pipa),valores:[1,7,3,9,5,10,4,8,2,6],raio:1.34},
  12:{normais:ciclo(1,FI),valores:[12,10,8,7,11,9,6,2,4,1,3,5],raio:1.24},
  20:{normais:[...cubo,...ciclo(FI,1/FI)],valores:[20,18,10,15,6,11,3,1,14,2,8,4,12,16,17,9,5,7,19,13],raio:1.3},
}

/** Encontros de três planos que ficam dentro de todos os outros. */
function verticesDe(normais:Vector3[],dist:number[]){
  const achados:Vector3[]=[],m=new Matrix3()
  for(let i=0;i<normais.length;i++)for(let j=i+1;j<normais.length;j++)for(let k=j+1;k<normais.length;k++){
    const [a,b,c]=[normais[i],normais[j],normais[k]]
    m.set(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    if(Math.abs(m.determinant())<1e-6)continue
    const p=new Vector3(dist[i],dist[j],dist[k]).applyMatrix3(m.invert())
    if(normais.every((n,q)=>n.dot(p)<dist[q]+1e-6)&&!achados.some(v=>v.distanceTo(p)<1e-5))achados.push(p)
  }
  return achados
}

function criar(tipo:Faces):Solido{
  const {normais:brutas,valores,raio,ponta}=planos[tipo]
  const normais=brutas.map(n=>n.clone().normalize()),dist=valores.map(v=>ponta&&v?ponta:1)
  const crus=verticesDe(normais,dist),escala=raio/Math.max(...crus.map(v=>v.length()))
  const vertices=crus.map(v=>v.multiplyScalar(escala))
  const faces=normais.map((normal,i):Face=>{
    const d=dist[i]*escala
    const cantos=vertices.map((_,k)=>k).filter(k=>Math.abs(normal.dot(vertices[k])-d)<1e-4)
    const centro=cantos.reduce((s,k)=>s.add(vertices[k]),new Vector3()).divideScalar(cantos.length)
    // No d6 o topo é um lado. No d10 é o polo, o canto mais distante. Nos outros, qualquer canto serve.
    const ref=tipo===6?vertices[cantos[0]].clone().add(vertices[cantos.find(k=>vertices[k].distanceTo(vertices[cantos[0]])<raio*1.2&&k!==cantos[0])!]).divideScalar(2)
      :vertices[cantos.reduce((a,b)=>vertices[b].distanceTo(centro)>vertices[a].distanceTo(centro)+1e-4?b:a)]
    const alto=ref.clone().sub(centro).normalize(),lado=normal.clone().cross(alto)
    const angulo=(k:number)=>{const p=vertices[k].clone().sub(centro);return Math.atan2(p.dot(lado),p.dot(alto))}
    return {normal,dist:d,valor:valores[i],cantos:cantos.sort((a,b)=>angulo(a)-angulo(b)),centro,alto}
  })
  return {tipo,faces,vertices,raio}
}

const prontos=new Map<Faces,Solido>()
export function solido(tipo:Faces){
  if(!prontos.has(tipo))prontos.set(tipo,criar(tipo))
  return prontos.get(tipo)!
}

const base=(z:Vector3,y:Vector3)=>new Matrix4().makeBasis(y.clone().cross(z),y,z)
const direcao=(s:Solido,f:Face,k:number)=>s.vertices[k].clone().sub(f.centro).normalize()

/** Rotações que levam a face `de` até a face `para` e deixam o sólido igual por fora. */
export function giros(s:Solido,de:Face,para:Face){
  const inversa=base(de.normal,direcao(s,de,de.cantos[0])).invert()
  return para.cantos
    .map(k=>new Quaternion().setFromRotationMatrix(base(para.normal,direcao(s,para,k)).multiply(inversa)))
    .filter(q=>s.vertices.every(v=>{const p=v.clone().applyQuaternion(q);return s.vertices.some(w=>w.distanceTo(p)<1e-3)}))
}

/** Face numerada virada para cima, ou nada quando o dado está inclinado. */
export function faceDeCima(s:Solido,q:Quaternion){
  const cima=new Vector3(0,1,0).applyQuaternion(q.clone().invert())
  return s.faces.find(f=>f.valor>0&&f.normal.dot(cima)>.9998)
}
