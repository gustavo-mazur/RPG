import {algarismos,type P} from './algarismos'
import {letra,type Traco} from './escrita'
import {contorno} from './malha'
import {solido,type Face,type Faces} from './solidos'

/**
 * Desenho de uma face, na célula dela: de -1 a 1, com x para a direita e y para baixo.
 * `detalhe` diz a partir de que tamanho a peça aparece: 0 sempre, 1 em dado médio, 2 só de perto.
 */
export type Linha={pontos:P[],largura:number,detalhe:0|1|2}
export type Disco={em:P,raio:number,detalhe:0|1|2,lados?:number}
export type Numero={partes:ReturnType<typeof algarismos>['partes'],escala:number,y:number,furos:Disco[]}
export type DesenhoDaFace={plano:P[],linhas:Linha[],discos:Disco[],numero:Numero|null,arcano:Numero|null,sinal:Traco[]}

type Quina='corte'|'trilhas'|'ilha'
type Beira='liso'|'entalhe'|'vao'|'ramo'|'dupla'|'pontos'
type Receita={
  /** Da beira da parte plana até a moldura. */
  recuo:number
  /** Da moldura até o número. Quando é pouco, a moldura se abre onde o número passa. */
  aperto:number
  /** Altura máxima do algarismo. A forma da face pode pedir menos. */
  corpo:number
  corte:number,trilhas:number,ilha:number
  quinas:Quina[],beiras:Beira[]
}
// Cada forma tem a sua mistura. A sequência gira conforme o número, e as faces vizinhas não saem iguais.
const RECEITAS:Record<Faces,Receita>={
  4:{recuo:.025,aperto:-.02,corpo:1,corte:.12,trilhas:.3,ilha:.3,quinas:['corte'],beiras:['liso']},
  6:{recuo:.035,aperto:.05,corpo:1.02,corte:.1,trilhas:.3,ilha:.24,quinas:['trilhas','ilha','corte','ilha'],beiras:['vao']},
  8:{recuo:.035,aperto:.02,corpo:.7,corte:.09,trilhas:.36,ilha:.27,quinas:['trilhas','ilha','corte'],beiras:['entalhe','ramo','vao']},
  10:{recuo:.035,aperto:.04,corpo:.7,corte:.09,trilhas:.34,ilha:.2,quinas:['trilhas','corte','ilha','corte'],beiras:['ramo','entalhe','vao','dupla']},
  12:{recuo:.045,aperto:.05,corpo:.94,corte:.1,trilhas:.24,ilha:.2,quinas:['corte','trilhas','corte','ilha','corte'],beiras:['dupla','vao','entalhe','liso','ramo']},
  20:{recuo:.03,aperto:-.02,corpo:.68,corte:.11,trilhas:.3,ilha:.27,quinas:['corte','ilha','corte'],beiras:['entalhe','vao','dupla']},
}
const GROSSA=.03,FINA=.021
/** Distância mínima entre o algarismo e qualquer outro traço. */
export const FOLGA=.05

const soma=(a:P,b:P,k=1):P=>[a[0]+b[0]*k,a[1]+b[1]*k]
const entre=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const unir=(a:P,b:P):P=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/d,(b[1]-a[1])/d]}
const girar=([x,y]:P,graus:number):P=>{const a=graus*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
/** Do lado de dentro de uma beira. O centro da face é a origem. */
const paraDentro=(a:P,b:P):P=>{const [x,y]=unir(a,b);return -y*a[0]+x*a[1]<0?[-y,x]:[y,-x]}
const lado=(a:P,b:P,p:P)=>{const n=paraDentro(a,b);return (p[0]-a[0])*n[0]+(p[1]-a[1])*n[1]}
/** Quanto falta para um ponto sair do polígono. Negativo quando já está fora. */
export const folgaAte=(poligono:P[],p:P)=>Math.min(...poligono.map((a,i)=>lado(a,poligono[(i+1)%poligono.length],p)))
const naLinha=(a:P,b:P,p:P)=>{const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1)));return Math.hypot(p[0]-a[0]-(b[0]-a[0])*t,p[1]-a[1]-(b[1]-a[1])*t)}

/** O polígono com todas as beiras `d` para dentro. */
function encolher(v:P[],d:number):P[]{
  return v.map((p,i)=>{
    const antes=v[(i+v.length-1)%v.length],depois=v[(i+1)%v.length],n=paraDentro(antes,p),m=paraDentro(p,depois)
    const k=d/(1+n[0]*m[0]+n[1]*m[1])
    return [p[0]+(n[0]+m[0])*k,p[1]+(n[1]+m[1])*k]
  })
}

/** Polígonos do número já no lugar dele na face. */
export const poligonosDe=(n:Numero)=>n.partes.flatMap(p=>p.contornos.map(c=>c.map(([x,y]):P=>[(x+p.x)*n.escala,(y+p.y)*n.escala+n.y])))
function dentroDe(contornos:P[][],[x,y]:P){
  let sim=false
  for(const c of contornos)c.forEach(([ax,ay],i)=>{const [bx,by]=c[(i+1)%c.length];if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)sim=!sim})
  return sim
}
const ateContorno=(contornos:P[][],p:P)=>Math.min(...contornos.flatMap(c=>c.map((a,i)=>naLinha(a,c[(i+1)%c.length],p))))
/** Distância até o número. Zero ou menos quando encosta nele. */
const longeDe=(contornos:P[][],p:P)=>dentroDe(contornos,p)?-1:ateContorno(contornos,p)

/** O maior número que cabe na área, procurando a altura em que ele fica maior. */
function encaixar(valor:number,area:P[],corpo:number,arcano=false):Numero{
  const {partes,altura}=algarismos(valor,arcano),pontas=partes.flatMap(p=>p.contornos.flatMap(c=>c.map(([x,y]):P=>[x+p.x,y+p.y])))
  let escala=0,y=0
  for(let k=-24;k<=24;k++){
    const c=k*.0125,cabe=Math.min(corpo/altura,...area.map((a,i)=>{
      const b=area[(i+1)%area.length],n=paraDentro(a,b)
      return lado(a,b,[0,c])/Math.max(1e-6,...pontas.map(([px,py])=>-(px*n[0]+py*n[1])))
    }))
    if(cabe>escala+1e-4||(cabe>escala-1e-4&&Math.abs(c)<Math.abs(y))){escala=cabe;y=c}
  }
  const furos=partes.flatMap(p=>p.furos.map(([fx,fy]):Disco=>({em:[(fx+p.x)*escala,(fy+p.y)*escala+y],raio:3.6*escala,detalhe:1})))
  return {partes,escala,y,furos}
}

/** Trama do d6: bolinhas em colmeia por dentro da haste, com falhas. */
function trama(n:Numero,sorte:()=>number){
  const pol=poligonosDe(n),passo=5.9*n.escala,raio=2.65*n.escala,discos:Disco[]=[]
  const alto=Math.ceil(50/5.1),largo=Math.ceil(32/5.9)
  for(let i=-largo;i<=largo;i++)for(let j=-alto;j<=alto;j++){
    const p:P=[(i+(j&1)/2)*passo,j*passo*.866+n.y]
    const falha=Math.sin(p[0]*9+1)+Math.cos(p[1]*7+p[0]*4)
    if(sorte()>.08&&falha>-.35&&dentroDe(pol,p)&&ateContorno(pol,p)>raio+1.5*n.escala)discos.push({em:p,raio,detalhe:1,lados:6})
  }
  return discos
}

export function desenhoDaFace(tipo:Faces,f:Face):DesenhoDaFace{
  const receita=RECEITAS[tipo],plano=contorno(tipo,f),v=encolher(plano,receita.recuo),lados=v.length
  const linhas:Linha[]=[],discos:Disco[]=[]
  let s=tipo*131+(f.valor||60+solido(tipo).faces.indexOf(f))*37
  const sorte=()=>{s=(s*16807+11)%2147483647;return (s%10007)/10007}
  for(let i=0;i<5;i++)sorte()

  const numero=f.valor?encaixar(f.valor,encolher(plano,receita.recuo+receita.aperto),receita.corpo):null
  const pol=numero?poligonosDe(numero):[]
  const livre=(pontos:P[],folga=FOLGA)=>pontos.every((p,i)=>{
    const q=pontos[Math.min(pontos.length-1,i+1)]
    return [0,.25,.5,.75].every(t=>{const m=entre(p,q,t);return folgaAte(plano,m)>.015&&(!numero||longeDe(pol,m)>folga)})
  })
  const riscar=(pontos:P[],largura=FINA,detalhe:0|1|2=1)=>{if(livre(pontos))linhas.push({pontos,largura,detalhe});return livre(pontos)}
  const furar=(em:P,raio:number,detalhe:0|1|2=1)=>{if(livre([em],FOLGA+raio)&&folgaAte(plano,em)>raio+.015)discos.push({em,raio,detalhe})}
  const giroDaReceita=f.valor*(tipo===12?2:1)
  const quina=(i:number)=>f.valor?receita.quinas[(i+giroDaReceita)%receita.quinas.length]:i%2?'ilha':'corte'
  const beira=(i:number):Beira=>f.valor?receita.beiras[(i+giroDaReceita*2)%receita.beiras.length]:(['entalhe','ramo','vao','ramo','entalhe','pontos'] as const)[i%6]

  // A moldura anda pelas beiras e vira linhas separadas onde há vão.
  const curta=Math.min(...v.map((p,i)=>Math.hypot(v[(i+1)%lados][0]-p[0],v[(i+1)%lados][1]-p[1])))
  const cortes=v.map((_,i)=>Math.min(receita[quina(i)],curta*.4))
  let aberta:P[]=[]
  const pedacos:P[][]=[]
  const romper=()=>{if(aberta.length>1)pedacos.push(aberta);aberta=[]}
  v.forEach((a,i)=>{
    const b=v[(i+1)%lados],u=unir(a,b),n=paraDentro(a,b),comprimento=Math.hypot(b[0]-a[0],b[1]-a[1])
    const ini=cortes[i],fim=comprimento-cortes[(i+1)%lados],vao=fim-ini
    const em=(t:number,dentro=0):P=>soma(soma(a,u,t),n,dentro)
    aberta.push(em(ini))
    const tipoDaBeira=beira(i),m=ini+vao*(.38+.24*sorte())
    if(tipoDaBeira==='entalhe'){
      const w=Math.min(.11,vao*.2),h=.045,degrau=[em(m-w-h),em(m-w,h),em(m+w,h),em(m+w+h)]
      if(livre(degrau)){aberta.push(...degrau);riscar([em(m-w*.7,-.004),em(m+w*.7,-.004)],GROSSA*1.5,1)}
    }else if(tipoDaBeira==='vao'){
      const w=tipo===6?vao*.27:Math.min(.12,vao*.2),c=tipo===6?ini+vao/2:m
      aberta.push(em(c-w));romper();aberta.push(em(c+w))
      if(tipo!==6){
        const riscos=[-.5,0,.5].map((k):P[]=>[em(c+w*k-.012,-.012),em(c+w*k+.012,.04)])
        if(riscos.every(r=>livre(r)))for(const r of riscos)riscar(r)
      }
    }else if(tipoDaBeira==='ramo'){
      const para=sorte()<.5?-1:1,p=em(m),q=em(m+.055*para,.055),r=em(m+.2*para,.055)
      if(riscar([p,q,r]))furar(soma(r,u,.02*para),.022)
    }else if(tipoDaBeira==='dupla'){
      const w=Math.min(.16,vao*.28)
      riscar([em(m-w,.04),em(m+w,.04)],FINA,2)
    }else if(tipoDaBeira==='pontos')for(let k=-2;k<=2;k++)furar(em(m+k*.06,.06),.014,2)
    aberta.push(em(fim))

    // Quina do fim desta beira.
    const j=(i+1)%lados,qual=quina(j),c=cortes[j],depois=unir(b,v[(j+1)%lados]),A=soma(b,u,-c),B=soma(b,depois,c)
    const fora=unir([0,0],b),meio=entre(A,B,.5)
    if(qual==='corte')furar(soma(b,fora,-(c*.55+.085)),.022,1)
    else if(qual==='ilha'){
      // A ponta vira uma chapa solta, com o parafuso dela.
      const t=.05/c,ponta=c*.16,chapa:P[]=[entre(A,b,t+.12),soma(b,u,-ponta),soma(b,depois,ponta),entre(B,b,t+.12)]
      riscar([...chapa,chapa[0]],FINA,1)
      furar(entre(meio,b,.5),.028,1)
    }else{
      // Trilhas saem do corte e vão para a ponta da face, com nó no fim.
      const alcance=Math.hypot(b[0]-meio[0],b[1]-meio[1]),q=[.2,.42,.62,.82]
      q.forEach((t,k)=>{
        const p=entre(A,B,t),centro=1-Math.abs(t-.5)*1.5,ate=alcance*centro*(.55+.35*((k*7+f.valor)%3)/2)
        const dobra=soma(p,fora,ate*.5),vira=girar(fora,t<.5?38:-38),fimDela=soma(dobra,vira,ate*.42)
        if(riscar([p,dobra,fimDela],FINA,1)&&k%2===1)furar(soma(fimDela,vira,.018),.022,1)
      })
      const degrau:P[]=[entre(A,B,.3),soma(entre(A,B,.36),fora,-.035),soma(entre(A,B,.6),fora,-.035),entre(A,B,.66)]
      if(livre(degrau)){aberta.push(...degrau)}
    }
    if(i===lados-1){aberta.push(B);romper()}
  })
  // O último pedaço encosta no primeiro quando a primeira beira não tem vão antes dele.
  if(pedacos.length>1){const ultimo=pedacos.pop()!;pedacos[0]=[...ultimo,...pedacos[0]]}
  for(const p of pedacos)recortar(p,q=>!numero||longeDe(pol,q)>FOLGA).forEach(pontos=>linhas.push({pontos,largura:GROSSA,detalhe:0}))

  if(tipo===6&&numero){
    // Os circuitos nascem perto do número e correm para a moldura.
    const saidas:[P,P][]=[]
    for(const k of [-.34,-.12,.12,.34])for(const l of [-1,1])saidas.push([[k*.8,l],[0,l]],[[l,k+numero.y],[l,0]])
    saidas.forEach(([de,para],k)=>{
      if(sorte()<.2)return
      let p=de
      const dentro:P=[-para[0]*.01,-para[1]*.01]
      for(let n=0;n<100&&longeDe(pol,p)>FOLGA+.02;n++)p=soma(p,dentro)
      if(longeDe(pol,p)>.12)return
      // A trilha para antes de cruzar a moldura ou outra trilha.
      const cruza=(a:P,b:P)=>[0,.25,.5,.75,1].some(t=>{const m=entre(a,b,t);return linhas.some(l=>l.pontos.some((c,i)=>i>0&&naLinha(l.pontos[i-1],c,m)<.05))})
      let livreAte=folgaAte(plano,p)-.05
      const parte=.3+.25*sorte(),sobra=.7+.4*sorte(),vira=girar(para,k%2?45:-45)
      const trilha=():[P,P,P]=>{const q=soma(p,para,livreAte*parte);return [p,q,soma(q,vira,livreAte*(1-parte)*sobra)]}
      while(livreAte>.09&&(cruza(trilha()[0],trilha()[1])||cruza(trilha()[1],trilha()[2])))livreAte-=.03
      if(livreAte<=.09)return
      const [,quebra,fim]=trilha()
      if(riscar([p,quebra,fim],FINA,1)&&k%3)furar(soma(fim,vira,.02),.024,1)
    })
    numero.furos=trama(numero,sorte)
  }

  const sinal:Traco[]=[]
  if(!f.valor){
    // As faces grandes do d4 não têm número: o vencedor é sempre a ponta. No meio delas vai um sinal da casa.
    // É a letra R da escrita do jogo, a que menos lembra um algarismo.
    sinal.push(...letra('r',0,0,0,.4,1))
    for(const a of [0,1,2])for(const d of [.36,.42,.48])furar(girar([0,-d],a*120+giroDoSinal(plano)),.014,2)
  }
  const arcano=f.valor?encaixar(f.valor,encolher(plano,.045),receita.corpo,true):null
  return {plano,linhas,discos,numero,arcano,sinal}
}
/** Ângulo do meio do primeiro lado curto da face grande do d4. */
export function giroDoSinal(plano:P[]){
  const tamanho=(i:number)=>{const a=plano[i],b=plano[(i+1)%plano.length];return Math.hypot(b[0]-a[0],b[1]-a[1])}
  const i=tamanho(0)<tamanho(1)?0:1,m=entre(plano[i],plano[(i+1)%plano.length],.5)
  return Math.atan2(m[0],-m[1])*180/Math.PI
}

/** Parte a linha onde ela passaria perto demais do número. */
function recortar(pontos:P[],pode:(p:P)=>boolean){
  const partes:P[][]=[]
  let atual:P[]=[]
  pontos.slice(1).forEach((b,i)=>{
    const a=pontos[i],passos=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.01))
    for(let k=0;k<=passos;k++){
      const p=entre(a,b,k/passos)
      if(!pode(p)){if(atual.length>1)partes.push(atual);atual=[]}
      else if(!atual.length||k===passos)atual.push(p)
      else if(k===passos-1||!pode(entre(a,b,(k+1)/passos)))atual.push(p)
    }
  })
  if(atual.length>1)partes.push(atual)
  // Um toco solto pareceria sujeira.
  return partes.filter(p=>p.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0)>.14)
}
