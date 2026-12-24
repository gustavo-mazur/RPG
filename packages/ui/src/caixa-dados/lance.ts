import {Body,ContactMaterial,ConvexPolyhedron,GSSolver,Material,Plane,Vec3,World} from 'cannon-es'
import {Quaternion,Vector3} from 'three'
import {GRAVIDADE,arremesso,escalaPara,lados,type Arena} from './arremesso'
import {ALTO_BORDA} from './desenho'
import {faceDeCima,solido,type Faces} from './solidos'

/** Por dado: x, y, z e o quatérnio de cada quadro, em sequência. */
export type Lance={trajetos:Float32Array[],quadros:number,escala:number}

export const PASSO=1/120
export const POR_QUADRO=7
const LIMITE=Math.round(2.4/PASSO)
const DADO=1,FUNDO=2,PAREDE=4
/** Recusas seguidas antes de encolher um pouco os dados. */
const PACIENCIA=5

const formas=new Map<Faces,ConvexPolyhedron>()
function forma(tipo:Faces,escala:number){
  if(!formas.has(tipo)){
    const s=solido(tipo)
    formas.set(tipo,new ConvexPolyhedron({vertices:s.vertices.map(v=>new Vec3(v.x,v.y,v.z)),faces:s.faces.map(f=>[...f.cantos])}))
  }
  const {vertices,faces}=formas.get(tipo)!
  return new ConvexPolyhedron({vertices:vertices.map(v=>v.scale(escala)),faces})
}

function mesa(paredes:ReturnType<typeof lados>){
  const mundo=new World({gravity:new Vec3(0,-GRAVIDADE,0)})
  ;(mundo.solver as GSSolver).iterations=20
  const dado=new Material('dado'),fundo=new Material('fundo'),parede=new Material('parede')
  // Sem atrito com a parede e entre dados: eles escorregam até deitar, em vez de ficar escorados.
  for(const [com,friction,restitution] of [[fundo,.8,.25],[parede,0,.4],[dado,0,.3]] as const)
    mundo.addContactMaterial(new ContactMaterial(dado,com,{friction,restitution,contactEquationStiffness:1e9,contactEquationRelaxation:4}))
  const plano=(material:Material,grupo:number,normal:Vec3,ponto:Vec3)=>{
    const b=new Body({mass:0,material,shape:new Plane(),position:ponto,collisionFilterGroup:grupo,collisionFilterMask:DADO})
    b.quaternion.setFromVectors(new Vec3(0,0,1),normal)
    mundo.addBody(b)
    return b
  }
  plano(fundo,FUNDO,new Vec3(0,1,0),new Vec3())
  const planos=paredes.map(([x,z,d])=>plano(parede,PAREDE,new Vec3(x,0,z),new Vec3(-x*d,0,-z*d)))
  return {mundo,dado,planos}
}

const quieto=(b:Body)=>b.velocity.lengthSquared()<.04&&b.angularVelocity.lengthSquared()<.04

/**
 * Um lance do começo ao fim. Devolve null quando algum dado sobra inclinado, empilhado ou fora da caixa.
 * Entrega a vez a cada poucos passos, para quem chama dividir o cálculo.
 */
export function* tentar(tipos:Faces[],arena:Arena,sorte:()=>number,escala=escalaPara(tipos.length)):Generator<void,Lance|null>{
  const paredes=lados(arena),{mundo,dado,planos}=mesa(paredes)
  const folga=(b:Body)=>Math.min(...paredes.map(([x,z,d])=>b.position.x*x+b.position.z*z+d))
  const corpos=arremesso(tipos,arena,escala,sorte).map((p,i)=>{
    const b=new Body({mass:1,material:dado,shape:forma(tipos[i],escala),collisionFilterGroup:DADO,collisionFilterMask:DADO|FUNDO})
    b.position.set(p.pos.x,p.pos.y,p.pos.z);b.quaternion.set(p.giro.x,p.giro.y,p.giro.z,p.giro.w)
    b.velocity.set(p.vel.x,p.vel.y,p.vel.z);b.angularVelocity.set(p.rot.x,p.rot.y,p.rot.z)
    mundo.addBody(b)
    return b
  })
  const raios=tipos.map(t=>solido(t).raio*escala)
  const gravados=corpos.map(()=>new Float32Array((LIMITE+1)*POR_QUADRO)),q=new Quaternion(),v=new Vector3()
  const deitado=(b:Body,i:number)=>{
    const s=solido(tipos[i]),apoio=s.faces[0].dist*escala
    return faceDeCima(s,q.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w))&&Math.abs(b.position.y-apoio)<.03
      &&s.vertices.every(c=>{v.copy(c).multiplyScalar(escala).applyQuaternion(q);return paredes.every(([x,z,d])=>(b.position.x+v.x)*x+(b.position.z+v.z)*z+d>-.05)})
  }
  let parados=0
  for(let n=0;n<=LIMITE;n++){
    corpos.forEach(({position:p,quaternion:g},i)=>gravados[i].set([p.x,p.y,p.z,g.x,g.y,g.z,g.w],n*POR_QUADRO))
    parados=corpos.every(quieto)?parados+1:0
    if(parados===6)return corpos.every(deitado)?{trajetos:gravados.map(g=>g.slice(0,(n+1)*POR_QUADRO)),quadros:n+1,escala}:null
    // O dado entra por cima da borda, sem raspar nela. As paredes passam a valer quando ele já está dentro.
    for(const [i,b] of corpos.entries())if(!(b.collisionFilterMask&PAREDE)){
      if(folga(b)>raios[i])b.collisionFilterMask|=PAREDE
      else if(b.position.y<ALTO_BORDA+raios[i]*.85)return null
    }
    corpos.forEach(b=>{
      // Resistência ao rolar: sem ela o dado balança por muito tempo antes de assentar.
      const lento=b.angularVelocity.lengthSquared()<49
      b.angularDamping=lento?.9:.45
      b.linearDamping=lento?.9:.05
    })
    // Só a parede com um dado por perto entra na conta: são 24, e quase todas estão longe.
    paredes.forEach(([x,z,d],k)=>{planos[k].collisionFilterMask=corpos.some((b,i)=>b.position.x*x+b.position.z*z+d<raios[i]+.4)?DADO:0})
    mundo.step(PASSO)
    if(n%4===3)yield
  }
  return null
}

/** Repete até sair um lance limpo. Se demora, os dados encolhem um pouco e ganham espaço. */
export function* lancar(tipos:Faces[],arena:Arena,sorte:()=>number=Math.random):Generator<void,Lance>{
  for(let recusas=0;;recusas++){
    const lance=yield* tentar(tipos,arena,sorte,escalaPara(tipos.length)*.92**Math.floor(recusas/PACIENCIA))
    if(lance)return lance
  }
}
