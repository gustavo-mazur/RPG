import {CanvasTexture,SRGBColorSpace} from 'three'
import type {Traco} from './escrita'

function tela(largura:number,altura:number){
  const c=document.createElement('canvas')
  c.width=largura;c.height=altura
  return {c,x:c.getContext('2d')!}
}
function textura(c:HTMLCanvasElement){
  const t=new CanvasTexture(c)
  t.colorSpace=SRGBColorSpace
  t.anisotropy=8
  return t
}

/** Pinta o selo em traço chapado, na cor da Essência. */
export function pintorDoSelo(cor:string,meiaLargura:number,meiaAltura:number){
  const L=1536,A=Math.round(L*meiaAltura/meiaLargura),{c,x}=tela(L,A),e=L/2/meiaLargura
  const mapa=textura(c)
  return {mapa,pintar(tracos:Traco[]){
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,L,A)
    x.fillStyle=x.strokeStyle=cor;x.lineCap='round';x.lineJoin='round'
    for(const t of tracos){
      x.save()
      x.setTransform(e,0,0,e,L/2,A/2)
      if(t.em){const [px,py,giro,k]=t.em;x.translate(px,py);x.rotate(giro*Math.PI/180);x.scale(k,k)}
      if(t.centro)x.translate(-t.centro[0],-t.centro[1])
      x.globalAlpha=t.tom
      const p=new Path2D(t.d)
      if(t.largura){x.lineWidth=t.largura;x.stroke(p)}else x.fill(p)
      x.restore()
    }
    mapa.needsUpdate=true
  }}
}
