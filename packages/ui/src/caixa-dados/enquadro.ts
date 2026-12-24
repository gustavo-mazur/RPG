import {PerspectiveCamera,Vector3} from 'three'
import type {Arena} from './arremesso'
import {ALTO_CHASSI,FOLGA,PLACA,pocoDe} from './desenho'

const INCLINA=10*Math.PI/180
const MARGEM=.988

/** Caixa e câmera para a proporção pedida. A caixa toma a forma do retângulo e os dados mantêm o tamanho na tela. */
export function enquadrar(aspecto:number){
  const fundo=10*Math.min(1.9,Math.max(.86,Math.sqrt(2.08/aspecto))),z=fundo/2
  const camera=new PerspectiveCamera(22,aspecto,1,200),abre=Math.tan(11*Math.PI/180)
  const mira=new Vector3(0,ALTO_CHASSI,0),ponto=new Vector3()
  let dist=fundo/abre/2
  const situar=()=>{
    camera.position.set(0,mira.y+dist*Math.cos(INCLINA),mira.z+dist*Math.sin(INCLINA))
    camera.lookAt(mira);camera.updateMatrixWorld()
  }
  for(let i=0;i<24;i++){
    situar()
    const perto=ponto.set(0,ALTO_CHASSI,z).project(camera).y,longe=ponto.set(0,ALTO_CHASSI,-z).project(camera).y
    dist*=(longe-perto)/2/MARGEM
    mira.z-=(longe+perto)/2*dist*abre
  }
  situar()
  const ponta=ponto.set(1,ALTO_CHASSI,0).project(camera).x,canto=ponto.set(PLACA.x,ALTO_CHASSI,z*PLACA.z).project(camera).x
  const oval={x:MARGEM/Math.max(ponta,canto),z}
  const poco=pocoDe(oval),arena:Arena={x:poco.x-FOLGA,z:poco.z-FOLGA}
  return {camera,oval,poco,arena}
}
export type Enquadro=ReturnType<typeof enquadrar>
