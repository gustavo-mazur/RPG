import {letra,letras,type Traco} from './escrita'

export type Conjuracao='pronto'|'sucesso'|'falha'|'interrupcao'
/** Quanto de cada desfecho já aconteceu, de 0 a 1. Tudo em 0 é o selo pronto. */
export type Pesos={sucesso:number,falha:number,interrupcao:number}
export const pesosDe=(c:Conjuracao):Pesos=>({sucesso:+(c==='sucesso'),falha:+(c==='falha'),interrupcao:+(c==='interrupcao')})
export type DesenhoSelo={custo:number,motivo:string,inscricao:string,pesos:Pesos}

/** O selo cabe neste raio em qualquer estado. O anel do custo, em repouso, tem raio 100. */
export const RAIO_DO_SELO=113
/** Sinal de exemplo em caixa de 24 × 24: uma espiral de um traço só, que termina aberta. */
export const MOTIVO_PADRAO='M12.4 10.6A1.9 1.9 0 0 1 12 14.3A3.7 3.7 0 0 1 12 6.9A5.8 5.8 0 0 1 12.6 18.5'

const TAU=Math.PI*2
const n2=(v:number)=>Math.round(v*100)/100
/** Ponto por raio e ângulo em voltas, a partir do alto, no sentido do relógio. */
const ponto=(r:number,volta:number):[number,number]=>[n2(r*Math.sin(volta*TAU)),n2(-r*Math.cos(volta*TAU))]
/** Faixa de anel. Vai preenchida para ter pontas retas. */
function setor(r:number,R:number,a:number,b:number):string{
  // Uma volta inteira não se desenha com um arco só.
  if(b-a>.75){const m=(a+b)/2;return setor(r,R,a,m+.0005)+setor(r,R,m-.0005,b)}
  const g=b-a>.5?1:0
  return `M${ponto(r,a).join(' ')}L${ponto(R,a).join(' ')}A${R} ${R} 0 ${g} 1 ${ponto(R,b).join(' ')}L${ponto(r,b).join(' ')}A${r} ${r} 0 ${g} 0 ${ponto(r,a).join(' ')}Z`
}
const bolinha=(r:number)=>`M${-r} 0a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`

const FAIXA=80,INTERNO=62

/** Na interrupção o selo parte ao meio, de alto a baixo, e a metade da direita desce. */
const degrau=(volta:number,p:Pesos):[number,number]=>volta<.5?[4*p.interrupcao,11*p.interrupcao]:[-2*p.interrupcao,0]
/** Corta um trecho no meio do selo, para cada parte seguir a sua metade. */
const partir=(a:number,b:number,p:Pesos)=>p.interrupcao&&a<.5&&b>.5?[[a,.5],[.5,b]]:[[a,b]]

function anel(r:number,R:number,trechos:[number,number][],p:Pesos,tom:number,solto:number):Traco[]{
  // Na falha os arcos se afastam e entortam. Com poucos trechos cada um racha, senão nada mudaria.
  const cacos=p.falha?Math.ceil(5/trechos.length):1,tracos:Traco[]=[]
  trechos.forEach(([a,b],i)=>{
    const passo=(b-a)/cacos
    for(let k=0;k<cacos;k++){
      const n=i*cacos+k,racha=p.falha*.02
      for(const [x,y] of partir(a+passo*k+racha,a+passo*(k+1),p)){
        const meio=(x+y)/2,[dx,dy]=ponto(solto*p.falha*(.45+n*3%4*.18),meio),[sx,sy]=degrau(meio,p)
        tracos.push({d:setor(r,R,x,y),largura:0,tom,em:[dx+sx,dy+sy,solto*p.falha*[.35,-.5,.6,-.3,.15][n%5],1]})
      }
    }
  })
  return tracos
}

/** O nome dá a volta uma ou mais vezes, com um aro no lugar de cada espaço. */
function faixa(inscricao:string,p:Pesos,tom:number):Traco[]{
  const palavras=inscricao.split(/\s+/).map(letras).filter(l=>l.length)
  const nome=palavras.flatMap(l=>[...l,' '])
  if(!nome.length)return []
  const sinais=Array.from({length:Math.max(1,Math.floor(22/nome.length))},()=>nome).flat().slice(0,34)
  const altura=Math.min(15.5,FAIXA*TAU/sinais.length*.72)
  return sinais.flatMap((c,i)=>{
    const volta=(i+.5)/sinais.length,solto=p.falha*[1.5,-2.5,2,-1,3][i%5],[x,y]=ponto(FAIXA+solto,volta),[dx,dy]=degrau(volta,p)
    const giro=volta*360+p.falha*[9,-14,6,-7,12][i%5]
    return c===' '?[{d:bolinha(3.1),largura:2,tom,em:[x+dx,y+dy,0,1]} satisfies Traco]:letra(c,x+dx,y+dy,giro,altura,tom)
  })
}

export function selo({custo,motivo,inscricao,pesos:p}:DesenhoSelo):Traco[]{
  const n=Math.min(12,Math.max(1,Math.round(custo))),vao=(n===1?.034:.021)*(1-p.sucesso)
  const trechos=Array.from({length:n},(_,i):[number,number]=>[i/n+vao/2,(i+1)/n-vao/2])
  const escuro=1-.55*p.falha,corpo=2.9
  return [
    ...anel(96.8-1.8*p.sucesso,100.5+p.sucesso,trechos,p,escuro,11),
    ...faixa(inscricao,p,escuro),
    ...anel(INTERNO-1.6-p.sucesso*.8,INTERNO+1.6,[[0,1]],p,escuro,p.falha?4:0),
    {d:motivo,largura:1.3+.4*p.sucesso,tom:escuro,em:[0,0,0,corpo],centro:[12,12]},
  ]
}
