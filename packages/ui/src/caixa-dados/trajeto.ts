import {Quaternion,Vector3} from 'three'
import {POR_QUADRO,type Lance} from './lance'
import {giros,solido,type Faces} from './solidos'

const giroFinal=(t:Float32Array)=>new Quaternion().fromArray(t,t.length-4)

/**
 * Giro da malha dentro do colisor: o valor sorteado ocupa a face que parou em cima.
 * O sólido fica igual por fora, então a física vale para qualquer valor. `emPe` vai de -1 a 1.
 */
export function giroDaMalha(faces:Faces,valor:number,fim:Quaternion){
  const s=solido(faces),cima=new Vector3(0,1,0).applyQuaternion(fim.clone().invert())
  const numeradas=s.faces.filter(f=>f.valor),topo=numeradas.reduce((a,b)=>b.normal.dot(cima)>a.normal.dot(cima)?b:a)
  const pedida=numeradas.find(f=>f.valor===valor)!
  return giros(s,pedida,topo)
    .map(giro=>({giro,emPe:-pedida.alto.clone().applyQuaternion(giro).applyQuaternion(fim).z}))
    .reduce((a,b)=>b.emPe>a.emPe?b:a)
}

/** O oval é igual de ponta-cabeça: se os números sairiam virados, o lance inteiro entra pelo lado oposto. */
export function endireitar(lance:Lance,dados:{faces:Faces,valor:number}[]):Lance{
  const emPe=dados.reduce((s,d,i)=>s+giroDaMalha(d.faces,d.valor,giroFinal(lance.trajetos[i])).emPe,0)
  if(emPe>=0)return lance
  return {...lance,trajetos:lance.trajetos.map(t=>{
    const v=t.slice()
    // Meia volta em torno do eixo vertical: troca o sinal de x e z, e gira o quatérnio junto.
    for(let k=0;k<v.length;k+=POR_QUADRO)v.set([-t[k],t[k+1],-t[k+2],t[k+5],t[k+6],-t[k+3],-t[k+4]],k)
    return v
  })}
}
export const malhasNoFim=(lance:Lance,dados:{faces:Faces,valor:number}[])=>
  dados.map((d,i)=>giroDaMalha(d.faces,d.valor,giroFinal(lance.trajetos[i])).giro)

const outraPos=new Vector3(),outroGiro=new Quaternion()
/** Posição e giro do colisor entre dois quadros gravados. */
export function noInstante(t:Float32Array,quadro:number,pos:Vector3,giro:Quaternion){
  const ultimo=t.length/POR_QUADRO-1,a=Math.min(ultimo,Math.floor(quadro)),b=Math.min(ultimo,a+1),k=Math.min(1,quadro-a)
  pos.fromArray(t,a*POR_QUADRO).lerp(outraPos.fromArray(t,b*POR_QUADRO),k)
  giro.fromArray(t,a*POR_QUADRO+3).slerp(outroGiro.fromArray(t,b*POR_QUADRO+3),k)
}
