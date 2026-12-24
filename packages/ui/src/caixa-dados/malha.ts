import {BufferGeometry,Float32BufferAttribute,Matrix3,Vector3} from 'three'
import {solido,type Face,type Faces,type Solido} from './solidos'

/** Raio do arredondamento das arestas, em relação ao raio do sólido. */
const CHANFRO:Record<Faces,number>={4:.1,6:.115,8:.105,10:.105,12:.1,20:.09}
const PARTES=6

export const colunas=(tipo:Faces)=>Math.ceil(Math.sqrt(solido(tipo).faces.length))
export const linhas=(tipo:Faces)=>Math.ceil(solido(tipo).faces.length/colunas(tipo))
/** Lugar da face na textura: primeiro as numeradas, em ordem, e depois as grandes do d4. */
export const celulaDe=(s:Solido,f:Face)=>f.valor?f.valor-1:s.tipo+s.faces.indexOf(f)
/** Meia medida da célula de uma face, em unidades do dado. */
const alcance=(s:Solido,f:Face)=>Math.max(...f.cantos.map(k=>s.vertices[k].distanceTo(f.centro)))

/** Entre duas direções, pela superfície da esfera. */
function arco(a:Vector3,b:Vector3,t:number){
  const w=Math.acos(Math.min(1,Math.max(-1,a.dot(b))))
  if(w<1e-5)return a.clone()
  return a.clone().multiplyScalar(Math.sin((1-t)*w)).addScaledVector(b,Math.sin(t*w)).divideScalar(Math.sin(w))
}

/** Cada vértice recua até o encontro das faces vizinhas deslocadas para dentro. */
function recuar(s:Solido,r:number){
  const vizinhas=s.vertices.map((_,k)=>s.faces.filter(f=>f.cantos.includes(k)))
  const dentro=vizinhas.map(([a,b,c])=>new Vector3(a.dist-r,b.dist-r,c.dist-r)
    .applyMatrix3(new Matrix3().set(...a.normal.toArray(),...b.normal.toArray(),...c.normal.toArray()).invert()))
  return {vizinhas,dentro}
}
const direitaDe=(f:Face)=>f.alto.clone().cross(f.normal)

/** Contorno da parte plana de uma face na célula dela, de -1 a 1, com x para a direita e y para baixo. */
export function contorno(tipo:Faces,f:Face){
  const s=solido(tipo),{dentro}=recuar(s,CHANFRO[tipo]*s.raio),direita=direitaDe(f),meia=alcance(s,f)
  return f.cantos.map((k):[number,number]=>{const q=dentro[k].clone().sub(f.centro);return [q.dot(direita)/meia,-q.dot(f.alto)/meia]})
}

/**
 * Sólido com chanfro de verdade: as faces recuam, cada aresta vira um pedaço de cilindro
 * e cada ponta um pedaço de esfera. As faces continuam nos mesmos planos do colisor.
 */
export function malhaDe(tipo:Faces){
  const s=solido(tipo),r=CHANFRO[tipo]*s.raio,nc=colunas(tipo),nl=linhas(tipo),{vizinhas,dentro}=recuar(s,r)
  // Cada triângulo conhece as duas pontas da aresta. Na calota elas coincidem.
  const pos:number[]=[],nor:number[]=[],uv:number[]=[],inicio:number[]=[],fim:number[]=[],faixa:number[]=[]
  const triangulo=(pontos:Vector3[],normais:Vector3[],uvs:[number,number][],de:Vector3,ate:Vector3,larguras?:number[])=>{
    const [a,b,d]=pontos,fora=b.clone().sub(a).cross(d.clone().sub(a)).dot(normais[0])>0
    for(const i of fora?[0,1,2]:[0,2,1]){
      pos.push(...pontos[i].toArray());nor.push(...normais[i].toArray());uv.push(...uvs[i])
      inicio.push(...de.toArray());fim.push(...ate.toArray());faixa.push(larguras?.[i]??0)
    }
  }
  // O canto da textura é sempre liso: serve a todas as curvas.
  const vazio:[number,number][]=[[0,0],[0,0],[0,0]]
  const malhaCurva=(n:number,m:number,de:Vector3,ate:Vector3,em:(i:number,j:number)=>{p:Vector3,n:Vector3,l?:number})=>{
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const [a,b,c,d]=[em(i,j),em(i+1,j),em(i+1,j+1),em(i,j+1)]
      for(const t of [[a,b,c],[a,c,d]])if(new Vector3().crossVectors(t[1].p.clone().sub(t[0].p),t[2].p.clone().sub(t[0].p)).lengthSq()>1e-14)
        triangulo(t.map(v=>v.p),t.map(v=>v.n),vazio,de,ate,t.map(v=>v.l??0))
    }
  }

  for(const f of s.faces){
    const direita=direitaDe(f),meia=alcance(s,f),cantos=f.cantos.map(k=>dentro[k].clone().addScaledVector(f.normal,r))
    const n=celulaDe(s,f),coluna=n%nc,linha=Math.floor(n/nc)
    const uvDe=(p:Vector3):[number,number]=>{
      const q=p.clone().sub(f.centro)
      return [(coluna+.5+q.dot(direita)/meia/2)/nc,(linha+.5-q.dot(f.alto)/meia/2)/nl]
    }
    cantos.forEach((c,i)=>{const d=cantos[(i+1)%cantos.length];triangulo([f.centro,c,d],[f.normal,f.normal,f.normal],[uvDe(f.centro),uvDe(c),uvDe(d)],dentro[f.cantos[i]],dentro[f.cantos[(i+1)%cantos.length]])})
  }
  s.faces.forEach((f,i)=>s.faces.slice(i+1).forEach(g=>{
    const juntos=f.cantos.filter(k=>g.cantos.includes(k))
    if(juntos.length===2)malhaCurva(PARTES,1,dentro[juntos[0]],dentro[juntos[1]],(a,b)=>{const n=arco(f.normal,g.normal,a/PARTES);return {n,l:2*a/PARTES-1,p:dentro[juntos[b]].clone().addScaledVector(n,r)}})
  }))
  vizinhas.forEach((fs,k)=>{
    const meio=fs.reduce((v,f)=>v.add(f.normal),new Vector3()).normalize()
    const u=fs[0].normal.clone().addScaledVector(meio,-fs[0].normal.dot(meio)).normalize(),w=meio.clone().cross(u)
    const volta=fs.map(f=>f.normal).sort((a,b)=>Math.atan2(a.dot(w),a.dot(u))-Math.atan2(b.dot(w),b.dot(u)))
    volta.forEach((a,i)=>malhaCurva(PARTES,PARTES,dentro[k],dentro[k],(j,t)=>{
      const n=arco(meio,arco(a,volta[(i+1)%volta.length],t/PARTES),j/PARTES)
      return {n,p:dentro[k].clone().addScaledVector(n,r)}
    }))
  })

  const g=new BufferGeometry()
  for(const [nome,dados,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['inicio',inicio,3],['fim',fim,3],['faixa',faixa,1]] as const)g.setAttribute(nome,new Float32BufferAttribute(dados,n))
  return g
}
