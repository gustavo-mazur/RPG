import {Quaternion,Vector3} from 'three'
import {describe,expect,it} from 'vitest'
import {algarismos,type P} from './algarismos'
import {lados} from './arremesso'
import {FOLGA,desenhoDaFace,folgaAte,poligonosDe} from './circuito'
import {enquadrar} from './enquadro'
import {POR_QUADRO,lancar,type Lance} from './lance'
import {malhaDe} from './malha'
import {TIPOS,faceDeCima,solido,type Faces} from './solidos'
import {endireitar,giroDaMalha,noInstante} from './trajeto'

const {arena}=enquadrar(545/262)
/** Sorteio com semente, para o teste repetir sempre os mesmos lances. */
const semente=(n:number)=>()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const jogar=(tipos:Faces[],n:number):Lance=>{const c=lancar(tipos,arena,semente(n));for(;;){const r=c.next();if(r.done)return r.value}}
const fim=(t:Float32Array)=>({pos:new Vector3().fromArray(t,t.length-POR_QUADRO),giro:new Quaternion().fromArray(t,t.length-4)})
const valores=(f:Faces)=>Array.from({length:f},(_,i)=>i+1)

describe('numeração',()=>{
  it.each(TIPOS)('d%i tem cada valor uma vez',f=>{
    expect(solido(f).faces.map(x=>x.valor).filter(Boolean).sort((a,b)=>a-b)).toEqual(valores(f))
  })
  it.each([6,8,10,12,20] as const)('faces opostas do d%i somam faces + 1',f=>{
    const {faces}=solido(f)
    for(const a of faces)expect(a.valor+faces.find(b=>b.normal.dot(a.normal)<-.9999)!.valor).toBe(f+1)
  })
  it('o 20 fica cercado por 2, 8 e 14, como nos dados de mesa',()=>{
    const {faces}=solido(20),vinte=faces.find(f=>f.valor===20)!
    expect(faces.filter(f=>f!==vinte&&f.cantos.filter(k=>vinte.cantos.includes(k)).length===2).map(f=>f.valor).sort((a,b)=>a-b)).toEqual([2,8,14])
  })
})

describe('malha',()=>{
  it.each(TIPOS)('d%i é fechado, com as normais para fora e as faces no plano do colisor',f=>{
    const g=malhaDe(f),p=g.attributes.position,n=g.attributes.normal,arestas=new Map<string,number>()
    const chave=(i:number)=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>(Math.round(v*2e3)||0)).join()
    for(let i=0;i<p.count;i+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){
      const [x,y]=[chave(i+a),chave(i+b)]
      if(x!==y)arestas.set([x,y].sort().join('|'),(arestas.get([x,y].sort().join('|'))??0)+1)
    }
    expect([...arestas.values()].every(v=>v%2===0)).toBe(true)
    const s=solido(f)
    for(let i=0;i<p.count;i++){
      const v=new Vector3().fromBufferAttribute(p,i)
      expect(v.dot(new Vector3().fromBufferAttribute(n,i))).toBeGreaterThan(0)
      for(const x of s.faces)expect(x.normal.dot(v)).toBeLessThan(x.dist+1e-4)
    }
  },20_000)
})

describe('gravação',()=>{
  const doMeio=([ax,ay]:P,[bx,by]:P,t:number):P=>[ax+(bx-ax)*t,ay+(by-ay)*t]
  const distancia=([ax,ay]:P,[bx,by]:P,[x,y]:P)=>{const t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2||1)));return Math.hypot(x-ax-(bx-ax)*t,y-ay-(by-ay)*t)}
  it.each(TIPOS)('d%i: algarismos rúnicos cabem nas faces numeradas',f=>{
    for(const face of solido(f).faces){
      const {plano,arcano}=desenhoDaFace(f,face)
      expect(!!arcano).toBe(face.valor>0)
      if(!arcano)continue
      expect(arcano.partes.map(p=>p.d)).toEqual(algarismos(face.valor,true).partes.map(p=>p.d))
      for(const p of poligonosDe(arcano).flat())expect(folgaAte(plano,p)).toBeGreaterThan(0)
    }
  })
  it.each(TIPOS)('d%i: tudo dentro da parte plana, e o circuito sem encostar no número',f=>{
    for(const face of solido(f).faces){
      const {plano,linhas,discos,numero}=desenhoDaFace(f,face),pol=numero?poligonosDe(numero):[]
      expect(!!numero).toBe(face.valor>0)
      expect(linhas.length).toBeGreaterThan(1)
      for(const p of pol.flat())expect(folgaAte(plano,p)).toBeGreaterThan(0)
      const longe=(p:P,espessura:number)=>{for(const c of pol)c.forEach((a,i)=>expect(distancia(a,c[(i+1)%c.length],p)-espessura).toBeGreaterThan(FOLGA*.55))}
      for(const l of linhas)l.pontos.slice(1).forEach((b,i)=>{for(const t of [0,.25,.5,.75,1]){
        const p=doMeio(l.pontos[i],b,t)
        expect(folgaAte(plano,p)).toBeGreaterThan(l.largura/2-.012)
        longe(p,l.largura/2)
      }})
      for(const d of discos){expect(folgaAte(plano,d.em)).toBeGreaterThan(d.raio);longe(d.em,d.raio)}
    }
  })
  it('só o 6 e o 9 levam barra, e um não é o outro de ponta-cabeça',()=>{
    for(let n=1;n<=20;n++)expect(algarismos(n).altura>100).toBe(n===6||n===9)
    const virado=algarismos(9).partes[0].contornos[0].map(([x,y])=>[56-x,100-y].join()).sort()
    expect(algarismos(6).partes[0].contornos[0].map(p=>p.join()).sort()).not.toEqual(virado)
  })
})

describe('lance',()=>{
  it.each(TIPOS)('d%i mostra em cima qualquer valor pedido',f=>{
    for(let n=0;n<4;n++){
      const {giro}=fim(jogar([f],n*17+f).trajetos[0])
      for(const v of valores(f)){
        const malha=giroDaMalha(f,v,giro).giro
        expect(faceDeCima(solido(f),giro.clone().multiply(malha))?.valor).toBe(v)
        // A malha girada ocupa o mesmo lugar que o colisor.
        for(const c of solido(f).vertices)expect(solido(f).vertices.some(w=>w.distanceTo(c.clone().applyQuaternion(malha))<1e-3)).toBe(true)
      }
    }
  })

  const mesas:Faces[][]=[[20],[20,8,6],[4,4,4],[10,10],[4,6,8,10,12,20],[20,12,10,8,8,6,6,6,4,4]]
  it.each(mesas.map(m=>[m]))('%j param deitados, dentro do oval e separados',tipos=>{
    for(let n=0;n<(tipos.length>6?4:8);n++){
      const l=jogar(tipos,n*101+1),fins=l.trajetos.map(fim)
      fins.forEach(({pos,giro},i)=>{
        const s=solido(tipos[i]),mundo=s.vertices.map(v=>v.clone().multiplyScalar(l.escala).applyQuaternion(giro).add(pos))
        expect(faceDeCima(s,giro)).toBeDefined()
        expect(Math.abs(Math.min(...mundo.map(v=>v.y)))).toBeLessThan(.04)
        for(const v of mundo)for(const [x,z,d] of lados(arena))expect(v.x*x+v.z*z+d).toBeGreaterThan(-.06)
        fins.forEach((o,k)=>{if(k>i)expect(o.pos.distanceTo(pos)).toBeGreaterThan((s.faces[0].dist+solido(tipos[k]).faces[0].dist)*l.escala*.95)})
      })
    }
  },20_000)

  it('termina parado, sem salto em nenhum quadro do trajeto',()=>{
    for(let n=0;n<10;n++)for(const t of jogar([20,8,6],n+500).trajetos){
      const passo=(k:number)=>new Vector3().fromArray(t,k*POR_QUADRO).distanceTo(new Vector3().fromArray(t,(k-1)*POR_QUADRO))
      const quadros=t.length/POR_QUADRO
      for(let k=1;k<quadros;k++)expect(passo(k)).toBeLessThan(.6)
      for(let k=quadros-5;k<quadros;k++)expect(passo(k)).toBeLessThan(.004)
    }
  })

  it('dois lances seguidos são diferentes',()=>{
    const sorte=semente(3),um=()=>{const c=lancar([20,6],arena,sorte);for(;;){const r=c.next();if(r.done)return fim(r.value.trajetos[0]).pos}}
    expect(um().distanceTo(um())).toBeGreaterThan(.05)
  })

  it('a meia volta do lance mantém o dado deitado e deixa o número mais em pé',()=>{
    for(let n=0;n<12;n++){
      const l=jogar([10],n+40),dados=[{faces:10 as Faces,valor:n%10+1}],novo=endireitar(l,dados),{pos,giro}=fim(novo.trajetos[0])
      expect(giroDaMalha(10,dados[0].valor,giro).emPe).toBeGreaterThanOrEqual(0)
      expect(faceDeCima(solido(10),giro)).toBeDefined()
      expect(Math.abs(pos.x)).toBeCloseTo(Math.abs(fim(l.trajetos[0]).pos.x),4)
    }
  })

  it('entre dois quadros o dado fica no meio do caminho',()=>{
    const t=jogar([6],9).trajetos[0],a=new Vector3(),b=new Vector3(),m=new Vector3(),q=new Quaternion()
    noInstante(t,10,a,q);noInstante(t,11,b,q);noInstante(t,10.5,m,q)
    expect(m.distanceTo(a.lerp(b,.5))).toBeLessThan(1e-5)
    noInstante(t,1e6,m,q)
    expect(m.distanceTo(fim(t).pos)).toBeLessThan(1e-6)
  })
})
