import {Quaternion,Vector3} from 'three'
import {solido,type Faces} from './solidos'

/** Poço oval: os dois semieixos. */
export type Arena={x:number,z:number}
/** Bem acima da real para o tamanho, mas o lance inteiro cabe em cerca de segundo e meio. */
export const GRAVIDADE=95

export type Partida={pos:Vector3,giro:Quaternion,vel:Vector3,rot:Vector3}

/** Com muitos dados eles encolhem, para sempre haver lugar no fundo. */
export const escalaPara=(n:number)=>Math.min(1.35,Math.max(.58,Math.sqrt(5/Math.max(n,1))))

const LADOS=24
/** Paredes do oval: 24 planos encostados nele, com a normal para dentro (x, z) e a distância do centro. */
export function lados({x,z}:Arena){
  return Array.from({length:LADOS},(_,i):[number,number,number]=>{
    const t=i/LADOS*Math.PI*2,nx=Math.cos(t)/x,nz=Math.sin(t)/z,m=Math.hypot(nx,nz)
    return [-nx/m,-nz/m,1/m]
  })
}

/** Punhado de dados que vem de fora do quadro, passa por cima da borda e cai em um ponto já dentro da caixa. */
export function arremesso(tipos:Faces[],arena:Arena,escala:number,sorte:()=>number):Partida[]{
  const entre=(a:number,b:number)=>a+(b-a)*sorte()
  const lado=sorte()<.5?-1:1,passo=2.9*escala,porColuna=Math.max(1,Math.min(3,Math.floor(arena.z*1.7/passo)))
  const lugares=tipos.map((_,i)=>i).sort(()=>sorte()-.5)
  return tipos.map((t,i)=>{
    const coluna=Math.floor(lugares[i]/porColuna),linha=lugares[i]%porColuna,raio=solido(t).raio*escala
    const nesta=Math.min(porColuna,tipos.length-coluna*porColuna)
    const giro=new Quaternion().setFromAxisAngle(new Vector3(entre(-1,1),entre(-1,1),entre(-1,1)).normalize(),entre(0,Math.PI*2))
    const pos=new Vector3(lado*(arena.x+raio+1.4+coluna*passo+entre(0,.4)),entre(2.6,3.8)+raio,(linha-(nesta-1)/2)*passo+entre(-.2,.2))
    const queda=new Vector3(lado*arena.x*entre(.05,.6),raio*.8,pos.z*entre(.6,1)+entre(-.4,.4)),tempo=.3+coluna*.13+entre(0,.05)
    const vel=queda.clone().sub(pos).divideScalar(tempo)
    vel.y+=GRAVIDADE*tempo/2
    return {pos,giro,vel,rot:new Vector3(entre(-14,14),entre(-9,9),lado*entre(4,20))}
  })
}
