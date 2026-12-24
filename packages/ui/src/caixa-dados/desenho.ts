import type {CorDaCaixa} from './cores'

/** Ponto no plano da caixa: x para a direita e z para baixo na tela. */
export type P=[x:number,z:number]
export type Oval={x:number,z:number}
/** Peça chapada. No 3D ela tem altura, de `de` até `ate`, e a lateral pode ter outra cor; no SVG vale só a face. */
export type Chapa={pontos:P[],furo?:P[],cor:CorDaCaixa,lado?:CorDaCaixa,de:number,ate:number}

/** Altura da borda de fora do chassi, que encosta no limite da tela. */
export const ALTO_CHASSI=.6
export const ALTO_BORDA=.95
/** Do limite do oval até a porcelana e até a parede de dentro. */
const FORA=.6,DENTRO=1.12
/** Dos lados o chassi é mais largo, para a trava caber dentro dele. */
const LADO=.28
/** O dado é mais alto que a borda. Sem esta folga, o topo dele cobriria a porcelana e pareceria apoiado nela. */
export const FOLGA=.2
/** Placa de cantos recortados atrás do oval, em relação a ele. */
export const PLACA={x:.905,z:.85}
const CORTE=.8
/** Contorno preto, em unidades da cena. O chassi sobe um pouco: sobra mais preto embaixo, que é a espessura. */
const TRACO=.12,ESPESSURA=.07

const TAU=Math.PI*2

/** Parede de dentro: o espaço onde o selo e os dados ficam. */
export const pocoDe=(o:Oval):Oval=>({x:o.x-DENTRO-LADO,z:o.z-DENTRO})

/** Ponto do oval, afastado `fora` na direção da normal. `t` em voltas. */
function noOval({x,z}:Oval,t:number,fora:number):P{
  const c=Math.cos(t*TAU),s=Math.sin(t*TAU),nx=c/x,nz=s/z,m=Math.hypot(nx,nz)
  return [x*c+nx/m*fora,z*s+nz/m*fora]
}
export const oval=(o:Oval,fora=0,n=128)=>Array.from({length:n},(_,i)=>noOval(o,i/n,fora))

/** União do oval com a placa de cantos recortados, por varredura em volta do centro. */
function silhueta(o:Oval,recuo:number,n:number,desce=0):P[]{
  const a=o.x-recuo,b=o.z-recuo,x=o.x*PLACA.x-recuo,z=o.z*PLACA.z-recuo,corte=CORTE-recuo*(2-Math.SQRT2)
  const cantos=[[x,z-corte],[x-corte,z]].flatMap(([p,q])=>[[p,q],[-p,q],[p,-q],[-p,-q]]).map(([p,q])=>Math.atan2(q,p))
  const angulos=[...Array.from({length:n},(_,i)=>(i/n-.5)*TAU+.001),...cantos].sort((p,q)=>p-q)
  return angulos.map(t=>{
    const c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t))
    const r=Math.max(1/Math.hypot(c/a,s/b),Math.min(x/(c||1e-9),z/(s||1e-9),(x+z-corte)/(c+s)))
    return [r*Math.cos(t),r*Math.sin(t)+desce]
  })
}
const disco=(x:number,z:number,r:number,n=28)=>oval({x:r,z:r},0,n).map(([a,b]):P=>[x+a,z+b])
/** Meia-lua encostada na beira do disco: em cima com `s` -1, embaixo com 1. */
const lua=(x:number,z:number,r:number,s:number):P[]=>[
  ...Array.from({length:15},(_,i):P=>{const a=(.04+.42*i/14)*TAU;return [x+r*Math.cos(a),z+s*r*Math.sin(a)]}),
  ...Array.from({length:15},(_,i):P=>{const a=(.46-.42*i/14)*TAU;return [x+r*Math.cos(a),z+s*r*(.1+.42*Math.sin(a))]}),
]

function parafuso(x:number,z:number):Chapa[]{
  const y=ALTO_CHASSI,r=.27,[c,s]=[Math.cos(-.5),Math.sin(-.5)]
  const fenda=([[-.15,-.045],[.15,-.045],[.15,.045],[-.15,.045]] as P[]).map(([a,b]):P=>[x+a*c-b*s,z+a*s+b*c])
  return [
    {pontos:disco(x,z,r+.11),cor:'tinta',de:y,ate:y+.02},
    {pontos:disco(x,z,r),cor:'metal',lado:'tinta',de:y,ate:y+.1},
    {pontos:lua(x,z,r,-1),cor:'metal-luz',de:y+.1,ate:y+.12},
    {pontos:lua(x,z,r,1),cor:'metal-sombra',de:y+.1,ate:y+.12},
    {pontos:fenda,cor:'tinta',de:y+.1,ate:y+.14},
  ]
}

/** Trava que abraça a porcelana. As medidas vão da ponta de dentro, u=0, para fora. */
function trava(o:Oval,lado:number):Chapa[]{
  const y=ALTO_BORDA+.06,h=.92,dentro=pocoDe(o).x-FOLGA+.1
  const em=(ps:P[])=>ps.map(([u,z]):P=>[lado*(dentro+u),z])
  const chapa=(ps:P[],cor:CorDaCaixa,alto=.1):Chapa=>({pontos:em(ps),cor,lado:'tinta',de:y,ate:y+alto})
  const t=.1
  return [
    {pontos:em([[-t,-h+.14],[.1,-h-t],[.68,-h-t],[.9+t,-.54],[.9+t,.54],[.68,h+t],[.1,h+t],[-t,h-.14]]),cor:'tinta',de:ALTO_CHASSI,ate:y},
    chapa([[0,-h+.2],[.13,-h],[.61,-h],[.69,-h+.09],[.6,-h+.2]],'metal-luz'),
    chapa([[0,h-.2],[.13,h],[.61,h],[.69,h-.09],[.6,h-.2]],'metal-sombra'),
    chapa([[0,-h+.26],[.6,-h+.26],[.6,h-.26],[0,h-.26]],'trilho'),
    chapa([[0,-h+.26],[.6,-h+.26],[.6,-h+.32],[0,-h+.32]],'trilho-luz',.12),
    chapa([[.67,-h+.21],[.74,-h+.14],[.9,-.5],[.9,.5],[.74,h-.14],[.67,h-.21]],'metal'),
    chapa([[.84,-.59],[.9,-.5],[.9,.5],[.84,.59]],'metal-luz',.12),
    chapa(disco(.27,0,.17),'tinta',.14),
    chapa(disco(.27,0,.1),'metal',.17),
  ]
}

/** A caixa inteira, de trás para a frente. A cena dá altura às peças; a versão plana só as pinta. */
export function desenhoDaCaixa(o:Oval,n=360):Chapa[]{
  const poco=pocoDe(o),anel=DENTRO-FORA,volta=Math.round(n/2.5),y=ALTO_CHASSI
  const furo=oval(poco,anel/2,volta)
  return [
    {pontos:silhueta(o,0,n),furo,cor:'tinta',de:-.6,ate:y-.06},
    {pontos:silhueta(o,TRACO+ESPESSURA/2,n,-ESPESSURA),furo,cor:'trilho-luz',lado:'tinta',de:y-.06,ate:y-.03},
    {pontos:silhueta(o,TRACO+ESPESSURA/2+.075,n,-ESPESSURA),furo,cor:'chassi-face',de:y-.03,ate:y},
    // Fundo: na sombra da borda e, mais abaixo, na luz. O limite entre os dois é uma linha dura.
    {pontos:oval(poco,.02,volta),cor:'chassi-fundo',de:-.1,ate:-.03},
    {pontos:oval(poco,-.02,volta).map(([a,b]):P=>[a,b+.34]),cor:'chassi',de:-.1,ate:-.015},
    {pontos:oval(poco,.05,volta),furo:oval(poco,0,volta),cor:'tinta',lado:'chassi-face',de:-.1,ate:ALTO_BORDA-.08},
    {pontos:oval(poco,anel+TRACO,volta),furo:oval(poco,.05,volta),cor:'tinta',de:y-.03,ate:ALTO_BORDA-.05},
    {pontos:oval(poco,anel,volta),furo:oval(poco,.09,volta),cor:'folha',lado:'tinta',de:ALTO_BORDA-.05,ate:ALTO_BORDA},
    ...[-1,1].flatMap(a=>[-1,1].flatMap(b=>parafuso(a*(o.x*PLACA.x-.9),b*(o.z*PLACA.z-.82)-ESPESSURA))),
    ...trava(o,-1),...trava(o,1),
  ]
}
