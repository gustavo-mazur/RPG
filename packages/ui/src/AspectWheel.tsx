import { aspectLimit } from '@rpg/rules'

// Roda dos aspectos desenhada em código. Cada setor tem anéis de mesma largura, um por ponto
// até o limite do nível 1.
export const sectors=['combate','defesa','criacao','introspeccao','manipulacao','adaptacao']
const HUB=20
const EDGE=86
const RING=(EDGE-HUB)/aspectLimit

const at=(angle:number,r:number)=>{
  const rad=angle*Math.PI/180
  return (r*Math.sin(rad)).toFixed(3)+' '+(-r*Math.cos(rad)).toFixed(3)
}
/** Faixa de 60° entre dois raios. O setor 0 (Combate) termina no topo da roda. */
function band(index:number,inner:number,outer:number){
  const start=(index-1)*60,end=index*60
  return `M ${at(start,outer)} A ${outer} ${outer} 0 0 1 ${at(end,outer)} L ${at(end,inner)} A ${inner} ${inner} 0 0 0 ${at(start,inner)} Z`
}

type Props={values:Record<string,number>,current:string,pick:(id:string)=>void}
export function AspectWheel({values,current,pick}:Props){
  return <svg viewBox="-100 -100 200 200" role="img" aria-label="Roda dos aspectos">
    <circle r="98" className="se-wheel-rim"/>
    {sectors.map((id,i)=><g key={id} data-aspect={id} fill={'var(--'+id+')'} onClick={()=>pick(id)}>
      <path className="se-wheel-base" d={band(i,HUB,EDGE+5)}/>
      <path d={band(i,EDGE,EDGE+5)}/>
      {Array.from({length:aspectLimit},(_,ring)=><path key={ring} className="se-wheel-ring" data-filled={values[id]>ring}
        d={band(i,HUB+ring*RING,HUB+(ring+1)*RING)}/>)}
    </g>)}
    {sectors.map((id,i)=><path key={id} className="se-wheel-spoke" d={`M 0 0 L ${at(i*60,100)}`}/>)}
    {sectors.includes(current)&&<path className="se-wheel-focus" d={band(sectors.indexOf(current),HUB,EDGE+5)}/>}
    <circle r={HUB} className="se-wheel-hub"/>
    <path className="se-wheel-star" d="M 0 -15 Q 2.5 -2.5 15 0 Q 2.5 2.5 0 15 Q -2.5 2.5 -15 0 Q -2.5 -2.5 0 -15 Z"/>
  </svg>
}
