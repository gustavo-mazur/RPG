import type {DiceColor} from '@rpg/schemas'
import type {Conjunto,GrupoDeDados} from './CaixaDeDados'
import {algarismos} from './algarismos'
import {CORES_DA_CAIXA,PALETA,corDosIcones,corOuOrigem,misturar,tintasDe} from './cores'
import {ALTO_BORDA,desenhoDaCaixa,pocoDe,type P} from './desenho'
import {lugares} from './lugares'
import {selo,type DesenhoSelo} from './selo'

export type DadoPlano={faces:number,valor:number,mantido:boolean}

// Contorno de cada dado visto de cima: número de lados e giro do polígono.
const CONTORNO:Record<number,[lados:number,giro:number]>={4:[3,0],6:[4,45],8:[6,0],10:[6,30],12:[10,0],20:[6,0]}
// Face de cima dentro do contorno: lados, giro, raio e o tamanho do número nela.
const FACE:Record<number,[lados:number,giro:number,raio:number,corpo:number]>={4:[3,0,.8,.5],6:[4,45,.84,.86],8:[3,0,.98,.62],10:[4,0,.92,.62],12:[5,0,.74,.66],20:[3,0,.8,.5]}
/**
 * Uma casa decimal. O seno do Node e o do navegador diferem no último dígito: sem o primeiro corte,
 * um valor como 100,05 arredondaria para lados diferentes e o React acusaria diferença na hidratação.
 */
const n1=(v:number)=>+(+v.toFixed(6)).toFixed(1)
const poligono=(lados:number,giro:number,r:number)=>Array.from({length:lados},(_,i)=>{
  const a=(i/lados*360+giro)*Math.PI/180
  return n1(r*Math.sin(a))+','+n1(-r*Math.cos(a))
}).join(' ')

/** Pixels do desenho por unidade da cena. */
const U=29
const OVAL={x:10.4,z:5}
// O mesmo desenho da cena, visto de cima. O preto do aro já separa a parede, que aqui não aparece.
const PECAS=desenhoDaCaixa(OVAL,120).map(({pontos,furo,cor,ate})=>{
  const volta=(ps:P[])=>'M'+ps.map(([x,z])=>`${n1(x*U)} ${n1(z*U)}`).join('L')+'Z'
  return {d:volta(pontos)+(furo?volta(furo):''),cor:CORES_DA_CAIXA[cor],porCima:ate>ALTO_BORDA}
})
const Pecas=({porCima}:{porCima:boolean})=>PECAS.filter(p=>p.porCima===porCima).map((p,i)=><path key={i} d={p.d} fill={p.cor} fillRule="evenodd"/>)

/** Os dados de uma pessoa, em até duas fileiras. */
function Dados({dados,conjunto,cor}:{dados:DadoPlano[],conjunto:Conjunto,cor?:DiceColor|null}){
  const x=pocoDe(OVAL).x*U,colunas=Math.max(1,Math.ceil(dados.length/(dados.length>5?2:1))),fileiras=Math.ceil(dados.length/colunas)
  const passo=Math.min(92,2*x*.78/colunas),raio=Math.min(40,passo*.44,fileiras>1?36:60)
  const arcano=conjunto==='astrolabio',t=tintasDe(corOuOrigem(conjunto,cor)),gravacao=arcano?'#FCF8FF':t.gravacao
  const forte=corDosIcones(conjunto,cor),gema=[forte,forte===PALETA.rosa?'#C41189':misturar(forte,'#000000',.3)]
  return <>
    {dados.map((d,i)=>{
      const [lados,giro]=CONTORNO[d.faces]??[24,0],n=algarismos(d.valor,arcano),fileira=Math.floor(i/colunas)
      const nesta=Math.min(colunas,dados.length-fileira*colunas),[ladosDaFace,giroDaFace,raioDaFace,corpo]=FACE[d.faces]??[24,0,.8,.7],e=raio*corpo*(n.altura>100?1.1:1)/n.altura
      const fora=poligono(lados,giro,raio),[lateral,face]=d.mantido?arcano?['#372174','#202468']:[t.meia,t.corpo]:[t.foraMeia,t.fora]
      const borda=(tinta:string,largura:number)=>({fill:tinta,stroke:tinta,strokeWidth:largura,strokeLinejoin:'round' as const})
      return <g key={i} transform={`translate(${((i%colunas)-(nesta-1)/2)*passo} ${(fileira-(fileiras-1)/2)*80})`}>
        <polygon points={fora} transform={`translate(${raio*.06} ${raio*.24})`} {...borda(CORES_DA_CAIXA['chassi-fundo'],10)}/>
        <polygon points={fora} {...borda(CORES_DA_CAIXA.tinta,10)}/>
        <polygon points={fora} {...borda(lateral,4)}/>
        <polygon points={poligono(ladosDaFace,giroDaFace,raio*raioDaFace)} fill={face} stroke={gravacao} strokeWidth="1.5" strokeLinejoin="round"/>
        {arcano&&d.mantido&&<g transform={`scale(${raio})`}>
          {Array.from({length:lados},(_,j)=><g key={j} transform={`rotate(${giro+j*360/lados}) translate(0 -1)`}>
            <path d="M0 -.15 .03 -.03 .13 0 .03 .03 0 .15 -.03 .03 -.13 0 -.03 -.03Z" fill="#FFF9FF" stroke="#97AAFF" strokeWidth=".018"/>
          </g>)}
          <path d="M0 -.44 .38 -.12 .26 .27 0 .43 -.31 .19 -.37 -.14Z" fill={gema[1]}/>
          {Array.from({length:lados},(_,j)=><g key={j} transform={`rotate(${giro+j*360/lados}) translate(0 -1)`}>
            <path d="M0 -.15 .03 -.03 .13 0 .03 .03 0 .15 -.03 .03 -.13 0 -.03 -.03Z" fill="#FFF9FF" stroke="#97AAFF" strokeWidth=".018"/>
          </g>)}
          <path d="M0 -.44 .38 -.12 0 .1 -.37 -.14Z" fill={gema[0]}/>
          {[-35,42].map(a=><ellipse key={a} rx=".69" ry=".28" transform={`rotate(${a})`} stroke="#B6BAFF" strokeWidth=".045" fill="none"/>)}
        </g>}
        <g paintOrder="stroke" stroke={arcano?'#130A36':'none'} strokeWidth="9" transform={`translate(0 ${ladosDaFace===3?raio*.1:0}) scale(${e})`} fill={gravacao}>
          {n.partes.map((p,k)=><path key={k} fillRule="evenodd" d={p.d} transform={`translate(${p.x} ${p.y})`}/>)}
        </g>
      </g>
    })}
  </>
}

/** A mesma caixa em SVG: aparece enquanto o 3D carrega e fica no lugar dele quando não há WebGL. */
export function CaixaPlana({dados,grupos=[],cor,corDosDados,conjunto,...desenho}:DesenhoSelo&{conjunto:Conjunto,dados:DadoPlano[],grupos?:GrupoDeDados[],cor:string,corDosDados?:DiceColor|null}){
  const poco=pocoDe(OVAL),nos=lugares(grupos.length)
  return <svg viewBox="-302 -146 604 292" aria-hidden="true" focusable="false" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
    <Pecas porCima={false}/>
    <g opacity={dados.length||grupos.length?.45:1}>{selo(desenho).map((t,i)=>
      <path key={i} d={t.d} opacity={t.tom} fill={t.largura?'none':cor} stroke={t.largura?cor:'none'} strokeWidth={t.largura||undefined} strokeLinecap="round"
        transform={t.em&&`translate(${t.em[0]} ${t.em[1]}) rotate(${t.em[2]}) scale(${t.em[3]})`+(t.centro?` translate(${-t.centro[0]} ${-t.centro[1]})`:'')}/>)}</g>
    <Pecas porCima/>
    <Dados dados={dados} conjunto={conjunto} cor={corDosDados}/>
    {grupos.map((g,i)=><g key={g.id} transform={`translate(${n1(nos[i].x*poco.x*U)} ${n1(nos[i].z*poco.z*U)}) scale(${n1(nos[i].raio*100)/100})`}>
      <Dados dados={g.dados} conjunto={g.conjunto} cor={g.cor}/>
    </g>)}
  </svg>
}
