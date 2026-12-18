import { useState } from 'react'
import { Check as Done, BookOpen } from 'lucide-react'
import { attributes, aspects, skills, abilities } from '@rpg/catalog'
import { attributeDie, calculate } from '@rpg/rules'
import { useSheet, Panel, Field, Select, Check, Stepper, title, toggle, remove, replace } from './common'

export function Identity(){
  const {sheet:s, update,active,readOnly}=useSheet()
  return <Panel name="Identificação" variant="painel-lilas">
    <div className="se-ident">
      <label className="campo">Nome<input readOnly={readOnly} value={s.name} maxLength={80} placeholder="Nome do personagem" onChange={e=>update({name:e.target.value})}/></label>
      <Field label="Jogador" value={s.player} set={player=>update({player})}/>
      <div className="se-grid">
        <Field label="Patente" value={s.rank} set={rank=>update({rank})}/>
        <Field label="Esquadrão" value={s.squad} hint="Sem designação" set={squad=>update({squad})}/>
      </div>
      <Field label="Motivação" multi value={s.motivation} hint="O que levou seu agente ao ECEE?" set={motivation=>update({motivation})}/>
      {!active&&<p>Todos começam como recrutas de nível 1. O esquadrão é escolhido após a Missão de Desígnio.</p>}
    </div>
  </Panel>
}

const glyphs:Record<string,string>={forca:'for',destreza:'des',vigor:'vig',cognicao:'cog',brio:'brio',ser:'ser'}
export function Attributes(){
  const {sheet:s,active,stats:c,update}=useSheet()
  const adjust=(id:string,n:number)=>{
    const attrs={...s.attributes,[id]:n}
    const options=calculate({...s,attributes:attrs}).peOptions
    update({attributes:attrs,peAttribute:options.length===1?options[0]:options.includes(s.peAttribute)?s.peAttribute:''})
  }
  return <Panel name="Atributos">
    {!active&&<div className="se-row"><span>Distribua 5 pontos · Máximo 3</span><b aria-live="polite">Restam {c.attributesLeft}</b></div>}
    <div className={active?'atributos':'se-attrs'}>
      {attributes.map(a=>{
        const n=s.attributes[a.id],d=attributeDie(n)
        return <div className="se-attr" key={a.id} title={a.name}>
          <img className="rotulo-original" src={'/design/rotulos/'+glyphs[a.id]+'.svg'} alt={a.name}/>
          {active?<span className="caixa">{n}</span>:<Stepper name={a.name} min={1} max={Math.min(3,n+c.attributesLeft)} value={n} set={v=>adjust(a.id,v)}/>}
          <small>{d?'d'+d:'—'}</small>
        </div>
      })}
    </div>
    {!active&&<>
      <Select label="Atributo de Sobrecarga" options={attributes} value={s.overloadAttribute} placeholder="Escolha um atributo" set={overloadAttribute=>update({overloadAttribute})}/>
      {c.peOptions.length>1?<Select label="Atributo dos PE em empate" options={attributes.filter(a=>c.peOptions.includes(a.id))} placeholder="Escolha para a progressão" value={s.peAttribute} set={peAttribute=>update({peAttribute})}/>:<p>PE calculados com {title(attributes,c.peOptions[0])}.</p>}
    </>}
    <details><summary>O que cada atributo define?</summary>{attributes.map(a=><p key={a.id}><b>{a.name}</b> · {a.description}</p>)}</details>
  </Panel>
}

const sectors=['combate','defesa','criacao','introspeccao','manipulacao','adaptacao']
function point(angle:number,r=118){
  return [127+r*Math.sin(angle*Math.PI/180),127-r*Math.cos(angle*Math.PI/180)].join(' ')
}
export function Wheel(){
  const {sheet:s,active,stats:c,update}=useSheet()
  const [current,setCurrent]=useState('combate')
  const a=aspects.find(item=>item.id===current)??aspects[0]
  const n=s.aspects[a.id]
  const adjust=(value:number)=>{
    const next={...s.aspects,[a.id]:value}
    const {requiredAspects:r,optionalAspects:o}=calculate({...s,aspects:next})
    update({aspects:next,chosenAspects:[...r,...s.chosenAspects.filter(id=>o.includes(id)&&!r.includes(id))].slice(0,3)})
  }
  return <Panel name="Aspectos" variant="painel-lilas">
    {!active&&<div className="se-row"><span>Toque em um setor para distribuir.</span><b>Restam {c.aspectsLeft}</b></div>}
    <div className="se-wheel">
      <svg viewBox="0 0 254 254" role="img" aria-label="Roda dos aspectos">
        <image href="/design/assets/roda.png" width="254" height="254"/>
        {sectors.map((id,index)=>{
          const start=(index-1)*60,end=index*60,r=26+31*s.aspects[id]
          const area='M '+point(start)+' A 118 118 0 0 1 '+point(end)+' L '+point(end,r)+' A '+r+' '+r+' 0 0 0 '+point(start,r)+' Z'
          return <g key={id} onClick={()=>setCurrent(id)} style={{cursor:'pointer'}}>
            <path fill="#faf6f2" opacity=".79" d={area}/>
            <path fill="transparent" stroke={id===current?'var(--tinta)':'transparent'} strokeWidth={3} d={'M '+point(start)+' A 118 118 0 0 1 '+point(end)+' L '+point(end,26)+' A 26 26 0 0 0 '+point(start,26)+' Z'}/>
          </g>
        })}
      </svg>
      {sectors.map(id=><button key={id} type="button" aria-pressed={current===id} className={'se-sector '+id} onClick={()=>setCurrent(id)}>
        {title(aspects,id)}<span className="caixa">{s.aspects[id]}</span>
      </button>)}
    </div>
    <div className="se-focus" style={{borderColor:'var(--'+a.id+')'}}>
      <div className="se-row"><h3>{a.name}</h3>{!active&&<Stepper name={a.name} value={n} max={Math.min(3,n+c.aspectsLeft)} set={adjust}/>}</div>
      <p>{a.description}</p>
      <strong>Habilidades do aspecto</strong>
      <ul className="se-unlocks">{abilities.filter(x=>x.aspect===a.id).map(b=><li key={b.id} className={n>=b.level?'':'se-muted'}>{b.level} · {b.name}{s.abilities.some(v=>v.id===b.id)?' ✓':''}</li>)}</ul>
    </div>
  </Panel>
}
export function PickSkills(){
  const {sheet:s,stats:c,update}=useSheet()
  const {requiredAspects:r,optionalAspects:o}=c
  const selected=[...new Set([...r,...s.chosenAspects.filter(x=>o.includes(x))])]
  const upgrades=s.skills.filter(x=>x.grade===2).length
  const groups=[
    ['combat','Combate obrigatório',1,['luta','conjuracao','pontaria']],
    ['defense','Defesa obrigatória',1,['determinacao','reflexos','resistencia']],
    ['aspect','Vagas de aspecto',5,c.eligibleSkills],
    ['free','Escolhas livres',s.attributes.cognicao,skills.map(x=>x.id)]
  ] as const
  return <>
    <Panel name="Aspectos de treinamento">
      <p>Escolha três aspectos de maior nível. Desempate entre os que têm o mesmo valor.</p>
      <div className="se-grid">{aspects.map(a=><Check key={a.id} disabled={r.includes(a.id)||!o.includes(a.id)||(!selected.includes(a.id)&&selected.length===3)} checked={selected.includes(a.id)} set={()=>update({chosenAspects:toggle(selected,a.id)})}>{a.name} ({s.aspects[a.id]})</Check>)}</div>
    </Panel>
    <Panel name={'Perícias · '+s.skills.length+' de '+(7+s.attributes.cognicao)}>
      <p>Cada perícia ocupa uma única vaga. Marque duas para iniciar em grau 2. Selecionadas em grau 2: {upgrades}/2.</p>
      {groups.map(([source,label,max,pool])=>{
        const picked=s.skills.filter(v=>v.source===source)
        const add=(id:string)=>update({skills:[...s.skills,{id,source,grade:1}]})
        return <div className="se-cluster" key={source}>
          <div className="se-row"><h3>{label}</h3><strong className={picked.length>max?'se-alert':undefined}>{picked.length} / {max}</strong></div>
          {picked.length>max&&<p role="alert" className="se-alert">Há {picked.length-max} perícia(s) a mais que as vagas de {label.toLowerCase()}. Retire as que sobrarem; nada foi apagado automaticamente.</p>}
          {picked.map(item=><div className="se-row" key={item.id}>
            <span className={(pool as readonly string[]).includes(item.id)?'':'se-alert'}>{title(skills,item.id)}</span>
            <Check label={"Grau 2 em "+title(skills,item.id)} checked={item.grade===2} disabled={upgrades===2&&item.grade!==2} set={v=>update({skills:replace(s.skills,s.skills.indexOf(item),{grade:v?2:1})})}>Grau 2</Check>
            <button type="button" className="se-link" aria-label={"Retirar "+title(skills,item.id)} onClick={()=>update({skills:s.skills.filter(x=>x.id!==item.id)})}>Retirar</button>
          </div>)}
          {picked.length<max&&<Select label={'Escolher · '+label} options={skills.filter(x=>(pool as readonly string[]).includes(x.id)&&!s.skills.some(y=>y.id===x.id))} placeholder="Selecione uma perícia" value="" set={id=>{if(id)add(id)}}/>}
        </div>
      })}
      <details><summary>Descrições das perícias</summary>{skills.map(x=><p key={x.id}><strong>{x.name}</strong> · {x.description}</p>)}</details>
    </Panel>
  </>
}
export function PickAbilities(){
  const {sheet:s,update}=useSheet()
  const [group,setGroup]=useState('available')
  const chosen=s.abilities
  return <Panel name={'Habilidades · '+chosen.length+' de 3'}>
    {chosen.map((x,i)=>{
      const ability=abilities.find(v=>v.id===x.id)
      return <div key={i} className="se-cluster">
        <div className="se-row"><b><Done size={16}/> {ability?.name}</b><button className="se-link" aria-label={"Retirar "+ability?.name} onClick={()=>update({abilities:remove(chosen,i)})}>Retirar</button></div>
        {['afinidade','eficiencia','despertar-simples'].includes(x.id)&&<Select label="Carta ou manifestação vinculada" placeholder="Cadastrar e vincular na etapa Essência" options={x.id==="despertar-simples"?s.manifestations:s.cards.filter(card=>card.known)} value={x.target} set={target=>update({abilities:replace(chosen,i,{target})})}/>}
      </div>
    })}
    <Select label="Filtrar por aspecto" value={group} options={[{id:'available',name:'Com nível suficiente'},{id:'all',name:'Todos os aspectos'},...aspects]} set={setGroup}/>
    {abilities.filter(b=>group==='all'||(group==='available'?s.aspects[b.aspect]>=b.level:b.aspect===group)).map(b=>{
      const learned=chosen.some(x=>x.id===b.id)
      const unavailable=s.aspects[b.aspect]<b.level
      return <details key={b.id}>
        <summary>{b.name} {learned&&'✓'}<small>{title(aspects,b.aspect)} · Nível {b.level} · p. {b.page}</small></summary>
        <p>{b.description}</p>
        {unavailable?<p className="se-alert">Requisito (p. 27): {title(aspects,b.aspect)} nível {b.level}. Você tem {s.aspects[b.aspect]}; faltam {b.level-s.aspects[b.aspect]} ponto(s) no aspecto.</p>:<>{chosen.length>=3&&!learned&&<p>Você já escolheu as 3 habilidades iniciais. Retire uma para aprender esta.</p>}<button className="se-btn" disabled={chosen.length>=3||learned&&!b.repeatable} onClick={()=>update({abilities:[...chosen,{id:b.id}]})}><BookOpen size={17}/>{learned?(b.repeatable?'Aprender novamente':'Aprendida'):'Aprender'}</button></>}
      </details>
    })}
  </Panel>
}

