import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RGFormat} from 'three'
import {desenhoDaFace,giroDoSinal,type DesenhoDaFace,type Disco} from './circuito'
import {celulaDe,colunas,linhas} from './malha'
import {solido,type Faces} from './solidos'

/** Lado da célula de uma face no nível mais nítido, em pixels. */
export const CELULA:Record<Faces,number>={4:256,6:320,8:256,10:320,12:256,20:256}
/** Cada nível tem metade do anterior. O último fica com a célula perto de 8 px. */
const NIVEIS=6

/** Desenha uma face com o Circuito em vermelho e o Astrolábio em verde. Em célula pequena o miúdo some e o traço não fica mais fino que um pixel. */
function pintar(x:CanvasRenderingContext2D,d:DesenhoDaFace,celula:number){
  const k=celula/2,limite=celula>=120?2:celula>=60?1:0
  x.fillStyle=x.strokeStyle='#f00';x.lineJoin='miter';x.lineCap='butt'
  const disco=({em:[px,py],raio,lados}:Disco)=>{
    x.beginPath()
    if(lados)for(let i=0;i<lados;i++){const a=(i+.5)/lados*Math.PI*2;x.lineTo((px+raio*Math.cos(a))*k,(py+raio*Math.sin(a))*k)}
    else x.arc(px*k,py*k,raio*k,0,Math.PI*2)
    x.fill()
  }
  for(const l of d.linhas){
    if(l.detalhe>limite)continue
    const largura=l.largura*k
    x.lineWidth=Math.max(1,largura);x.globalAlpha=Math.max(.45,Math.min(1,largura))
    x.beginPath();l.pontos.forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.stroke()
  }
  x.globalAlpha=1
  for(const p of d.discos)if(p.detalhe<=limite)disco(p)
  for(const t of d.sinal){
    if(celula<30)break
    x.save();x.scale(k,k);x.rotate(giroDoSinal(d.plano)*Math.PI/180)
    const [px,py,giro,e]=t.em!
    x.translate(px,py);x.rotate(giro*Math.PI/180);x.scale(e,e);x.translate(-t.centro![0],-t.centro![1])
    const p=new Path2D(t.d)
    if(t.largura){x.lineWidth=t.largura*1.15;x.lineCap='square';x.stroke(p)}else x.fill(p)
    x.restore()
  }
  if(!d.numero||!d.arcano)return
  const pintarNumero=(n:NonNullable<DesenhoDaFace['numero']>)=>{
    for(const p of n.partes){
      x.save();x.translate(p.x*n.escala*k,(p.y*n.escala+n.y)*k)
      x.scale(n.escala*k,n.escala*k);x.fill(new Path2D(p.d),'evenodd');x.restore()
    }
  }
  pintarNumero(d.numero)
  x.fillStyle='#000'
  for(const f of d.numero.furos)if(f.detalhe<=limite-(celula<100?1:0))disco(f)
  // Soma o verde sem apagar o vermelho nas regiões onde os desenhos se cruzam.
  x.globalCompositeOperation='lighter'
  x.fillStyle='#0f0'
  pintarNumero(d.arcano)
}

/**
 * Textura de um tipo de dado, R guarda o Circuito e G os algarismos do Astrolábio. As cores entram no material.
 * Os níveis menores são desenhados de novo, e não só reduzidos. Entrega a vez a cada fatia, para a tela não travar.
 */
export function* gravura(tipo:Faces):Generator<void,DataTexture>{
  const s=solido(tipo),nc=colunas(tipo),desenhos:[number,DesenhoDaFace][]=[]
  for(const f of s.faces){desenhos.push([celulaDe(s,f),desenhoDaFace(tipo,f)]);if(desenhos.length%2===0)yield}
  const mipmaps:{data:Uint8Array,width:number,height:number}[]=[]
  for(let nivel=0;nivel<NIVEIS;nivel++){
    const celula=CELULA[tipo]>>nivel,L=nc*celula,A=linhas(tipo)*celula,c=document.createElement('canvas')
    c.width=L;c.height=A
    const x=c.getContext('2d',{willReadFrequently:true})!
    x.fillStyle='#000';x.fillRect(0,0,L,A)
    for(const [n,d] of desenhos){
      x.save();x.translate((n%nc+.5)*celula,(Math.floor(n/nc)+.5)*celula);pintar(x,d,celula);x.restore()
      if(n%6===5)yield
    }
    yield
    const lido=x.getImageData(0,0,L,A).data,data=new Uint8Array(L*A*2)
    yield
    for(let i=0;i<L*A;i++){data[i*2]=lido[i*4];data[i*2+1]=lido[i*4+1]}
    mipmaps.push({data,width:L,height:A})
  }
  const {data,width,height}=mipmaps[0],t=new DataTexture(data,width,height,RGFormat)
  t.mipmaps=mipmaps
  t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=8
  t.needsUpdate=true
  return t
}
