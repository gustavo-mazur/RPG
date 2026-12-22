import { useState } from 'react'
import { Dices, Undo2 } from 'lucide-react'
import { abilities, attributes, skills } from '@rpg/catalog'
import { abilityOptions, applyResources, attributeValues, grade, gradeDice, has, meleeAttribute, rollPlan, rollTotal, selectDice, succeeds, terrainMovement, type RollOptions } from '@rpg/rules'
import { useSheet, title, Panel, Num, Check, Select, Field, Note, Stepper, signed } from './common'
import { Formulas } from './SheetEditor'

export function Resources(){
  const {sheet:s,stats:c,update,readOnly,busy,undoReady,onUndo}=useSheet()
  const [key,setKey]=useState<'pv'|'pe'|'overload'|null>(null)
  const [value,setValue]=useState(1)
  const [increase,setIncrease]=useState(false)
  const names={pv:'PV',pe:'PE',overload:'Sobrecarga'}
  const delta=(increase?1:-1)*value
  const next=key&&!(key==='pe'&&s.pe+delta<0)&&s[key]+delta<=1_000_000?applyResources(s,{[key]:delta}):null
  const open=(k:typeof key)=>{if(readOnly)return;setKey(k);setValue(1);setIncrease(k==='overload')}
  return <>
    <Panel name="Status">
      <div className="recursos">{(['pv','pe'] as const).map(k=><button key={k} className="recurso se-reset" type="button" disabled={readOnly} onClick={()=>open(k)}>
        <img src={'/design/assets/'+k+'.png'} alt=""/>
        <strong>Pontos de {k==='pv'?'Vida':'Esforço'}</strong>
        <span className="medidor"><span className="caixa">{s[k]}</span> / <span className="caixa">{k==='pv'?c.maxPv:c.maxPe}</span></span>
        <small>{names[k]} atuais / máximos</small>
      </button>)}</div>
      {s.pv===0&&<p className="se-alert">Condição crítica · 0 PV</p>}
      {!readOnly&&<p>Toque no recurso para ajustar o saldo.</p>}
    </Panel>
    <section className="painel sobrecarga">
      <h2 className="tarja">Sobrecarga</h2>
      <button className="miolo se-reset se-over" type="button" disabled={readOnly} onClick={()=>open('overload')}>
        <span className="trilha">{Array.from({length:Math.max(1,Math.min(20,c.maxOverload))},(_,i)=><i className={i<s.overload?'marcado':''} key={i}/>)}</span>
        <strong>{s.overload} / {c.maxOverload}</strong>
      </button>
    </section>
    {c.excess>0&&<p className="se-alert">Sobrecarga {c.excess} acima do limite.</p>}
    {!readOnly&&key&&<Panel name={'Alterar '+names[key]}>
      <div className="se-grid">
        <button type="button" aria-pressed={!increase} className="se-btn" onClick={()=>setIncrease(false)}>{key==='pv'?'Dano':key==='pe'?'Gasto':'Redução'}</button>
        <button type="button" aria-pressed={increase} className="se-btn" onClick={()=>setIncrease(true)}>{key==='pv'?'Cura':key==='pe'?'Recuperação':'Acúmulo'}</button>
      </div>
      <Num label="Quantidade" value={value} set={setValue} min={1}/>
      <p aria-live="polite">{next?names[key]+' '+s[key]+' → '+next[key]:'Saldo insuficiente ou limite excedido.'}</p>
      <div className="se-grid">
        <button className="se-btn" onClick={()=>open(null)}>Cancelar</button>
        <button className="se-btn se-primary" disabled={!next||busy||s[key]===next[key]} onClick={()=>{
          if(next){update(next,names[key]+' '+s[key]+' → '+next[key]);open(null)}
        }}>Confirmar</button>
      </div>
    </Panel>}
    {!readOnly&&<button className="se-link" disabled={busy||undoReady===false} onClick={onUndo}><Undo2 size={16}/>Desfazer última ação</button>}
    <Formulas/>
  </>
}

const triggerOptions=[
  ['social','labia-aprimorada','Teste social'],
  ['security','infiltracao','Contornar segurança'],
  ['sabotage','sabotagem','Sabotagem tecnológica'],
  ['stabilize','primeiro-socorros','Estabilizar aliado']
] as const
const randomDie=(faces:number)=>Math.floor(Math.random()*faces)+1

export function Roll({id,initial,attack=false}:{id:string,initial?:string,attack?:boolean}){
  const {sheet:s,busy,update}=useSheet()
  const skill=skills.find(v=>v.id===id)!
  const [attribute,setAttribute]=useState(initial||skill.attributes[0]||'forca')
  const [opts,setOpts]=useState<RollOptions>({})
  const [values,setValues]=useState<number[]>([])
  const [locked,setLocked]=useState<number[]|null>(null)
  const [rerolls,setRerolls]=useState(0)
  const [physical,setPhysical]=useState(false)
  const [target,setTarget]=useState<number|null>(null)
  const [receipt,setReceipt]=useState('')
  const [power,setPower]=useState('none')
  const force=attribute===s.overloadAttribute&&attributeValues(s)[attribute]>1
  const plan=rollPlan(s,id,attribute,{...opts,removeLargest:power==='die'})
  const pe=power==='pe'?2:0
  const cost=force?(opts.boost||0)+Number(!!opts.keepAttribute)+rerolls:0
  const valid=plan.dice.every((d,i)=>values[i]>0&&values[i]<=d.faces&&Number.isInteger(values[i]))
  const selected=locked??(valid?selectDice(plan,values):plan.mandatory)
  const total=valid&&selected.length===plan.keep?rollTotal(plan,values,selected):null
  function reset(){setValues([]);setLocked(null);setRerolls(0);setReceipt('')}
  function options(p:RollOptions){setOpts({...opts,...p});reset()}
  function adjust(i:number){
    if(plan.mandatory.includes(i))return
    const kept=selected.filter(k=>k!==i)
    if(!selected.includes(i)){
      if(kept.length===plan.keep){
        const swap=kept.findLastIndex(k=>!plan.mandatory.includes(k))
        if(swap<0)return
        kept.splice(swap,1)
      }
      kept.push(i)
    }
    setLocked(kept)
  }
  function confirm(){
    if(total===null||s.pe<pe||busy)return
    const description=skill.name+' · '+total+' ('+selected.map(i=>values[i]).join(' + ')+(plan.bonus?' '+signed(plan.bonus):'')+')'
    update(applyResources(s,{overload:cost,pe:-pe}),description)
    reset();setReceipt('Confirmado · '+description);setOpts({});setPower('none')
  }
  return <div className="se-roll">
    <p>{skill.description}</p>
    <Select label="Atributo do teste" value={attribute} options={[...attributes].sort((a,b)=>Number(skill.attributes.includes(b.id))-Number(skill.attributes.includes(a.id))).map(a=>({...a,name:a.name+(skill.attributes.includes(a.id)?' · Base':'')}))} set={v=>{setAttribute(v);reset();setOpts({})}}/>
    {['reflexos','resistencia'].includes(id)&&<Check checked={!!opts.activeDefense} set={activeDefense=>options({activeDefense})}>Defesa ativa</Check>}
    {triggerOptions.filter(([key,aid])=>has(s,aid)&&(key!=='stabilize'||id==='medicina')).map(([key,aid,label])=><Check key={key} checked={!!opts[key]} set={v=>options({[key]:v})}>{label} · {title(abilities,aid)}</Check>)}
    {attack&&has(s,'golpe-poderoso')&&<Select label="Golpe Poderoso" options={[{id:'none',name:'Sem bônus'},{id:'pe',name:'+1 dado de dano por 2 PE'},{id:'die',name:'+1 dado de dano sem o maior dado de perícia'}]} value={power} set={v=>{setPower(v);reset()}}/>}
    {force&&<>
      <Select label="Forçar o dado de atributo" value={String(opts.boost??0)} options={[{id:'0',name:'Sem aumento'},{id:'1',name:'+1 passo · +1 Sobrecarga'},{id:'2',name:'+2 passos · +2 Sobrecarga'}]} set={v=>options({boost:Number(v)})}/>
      <Check checked={!!opts.keepAttribute} set={keepAttribute=>options({keepAttribute})}>Manter atributo · +1 Sobrecarga</Check>
    </>}
    <p>Rolar {plan.dice.map(x=>'d'+x.faces).join(' + ')} · Manter {plan.keep}, incluindo o d20{plan.bonus?' · Bônus '+signed(plan.bonus):''}</p>
    {plan.applied.length>0&&<p>{plan.applied.join(' · ')}</p>}
    <div className="se-grid">
      <button className="se-btn se-primary" onClick={()=>{reset();setPhysical(false);setValues(plan.dice.map(d=>randomDie(d.faces)))}}><Dices size={18}/>Rolar</button>
      <button className="se-btn" onClick={()=>{reset();setPhysical(true)}}>Dados físicos</button>
    </div>
    {(physical||values.length>0)&&<>
      <div className="se-dice">{plan.dice.map((d,i)=><div key={i}>
        <small>{d.source} · d{d.faces}</small>
        {physical&&<Num label={'Dado '+(i+1)} value={values[i]} max={d.faces} set={v=>{setValues(plan.dice.map((_,k)=>k===i?v:values[k]));setLocked(null)}}/>}
        <button aria-pressed={selected.includes(i)} disabled={!valid||plan.mandatory.includes(i)} className="se-btn" onClick={()=>adjust(i)}>{values[i]??'—'}</button>
      </div>)}</div>
      {valid&&force&&rerolls<(has(s,'forcar-limites')?2:1)&&<button className="se-link" onClick={()=>{
        setValues(values.map((v,i)=>i===1?(physical?0:randomDie(plan.dice[i].faces)):v))
        setLocked(null);setRerolls(rerolls+1)
      }}>Rerrolar atributo · +1 Sobrecarga</button>}
      <p>Toque no dado para mudar a seleção. Mantidos {selected.length}/{plan.keep}.</p>
      {attack&&<Num label="Defesa do alvo" optional value={target} set={v=>setTarget(Number.isNaN(v)?null:v)}/>}
      <h3>Resultado · {total??'—'} {attack&&target!==null&&total!==null&&(succeeds('attack',total,target)?' · Acerto':' · Falha')}</h3>
      <p>PE {s.pe} → {s.pe-pe} · Sobrecarga {s.overload} → {s.overload+cost}</p>
      <div className="se-grid">
        <button className="se-btn" onClick={()=>{reset();setPhysical(false)}}>Cancelar</button>
        <button className="se-btn se-primary" disabled={total===null||busy||s.pe<pe} onClick={()=>{confirm();setPhysical(false)}}>Confirmar</button>
      </div>
    </>}
    {receipt&&<p role="status">{receipt}</p>}
  </div>
}

export function Tests(){
  const {sheet:s,readOnly}=useSheet()
  const [query,setQuery]=useState('')
  const [trained,setTrained]=useState(false)
  const norm=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const list=skills.filter(x=>(!trained||grade(s,x.id))&&norm(x.name).includes(norm(query)))
  return <Panel name="Perícias" variant="painel-lilas">
    <label className="se-field">Buscar perícia<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label className="se-check"><input type="checkbox" checked={trained} onChange={e=>setTrained(e.target.checked)}/>Somente treinadas</label>
    {list.map(x=>{
      const level=grade(s,x.id)
      const [a,b]=gradeDice(level)
      return <details key={x.id}><summary className="pericia"><span>{x.name}</span><b>{a?'d'+a:'—'}</b><b>{b?'d'+b:'—'}</b><span className="caixa">{level}</span></summary>
        {readOnly?<p>{x.description}</p>:<Roll id={x.id}/>}
      </details>
    })}
    {!list.length&&<p>Nenhuma perícia encontrada.</p>}
  </Panel>
}

// Consulta do livro (p. 21 e, com Aclimatação, p. 33): não grava nada e vale também na leitura do mestre.
function Terrain(){
  const {sheet:s,stats:c}=useSheet()
  const [reduction,setReduction]=useState(2)
  const [rounds,setRounds]=useState(0)
  const adapted=has(s,'aclimatacao')&&rounds>=1
  return <details>
    <summary>Terreno desfavorável</summary>
    <p>Consulta rápida: não altera a ficha.</p>
    <div className="se-row"><span>Redução do deslocamento (2 a 4 m)</span><Stepper name="Redução do deslocamento" value={reduction} min={2} max={4} set={setReduction}/></div>
    <div className="se-row"><span>Rodadas no terreno</span><Stepper name="Rodadas no terreno" value={rounds} min={0} max={99} set={setRounds}/></div>
    <p aria-live="polite"><b>Deslocamento no terreno: {terrainMovement(s,reduction,rounds)} m</b></p>
    <p>Deslocamento atual {c.movement} m − {adapted?0:reduction} m · Fonte: livro, p. 21.</p>
    {has(s,'aclimatacao')&&<p>Aclimatação · p. 33: a desvantagem some depois de 1 rodada no terreno.</p>}
    <Note notes={['A frase do livro está incompleta: a p. 21 termina em “Além disso, o deslocamento para”. Confirme com o mestre o que falta.']}/>
  </details>
}

// Campo livre para o bônus dos itens enquanto o livro não traz a lista deles.
export function DefenseModifier(){
  const {sheet:s,update}=useSheet()
  return <>
    <Num label="Modificador de Defesa" min={-999} max={999} value={s.defenseModifier??0} set={defenseModifier=>update({defenseModifier})}/>
    <p>Soma direto na Defesa. Armadura e escudo equipados na mochila já entram sozinhos, então não repita o bônus deles aqui.</p>
  </>
}

export function Combat(){
  const {sheet:s,stats:c,readOnly}=useSheet()
  return <>
    <Panel name="Defesa">
      <div className="se-stats">{[['Defesa',c.defense],['Esquiva',signed(c.dodge)],['Bloqueio',c.block],['Movimento',c.movement+' m']].map(([label,v])=><div key={label}>{label}<span className="caixa">{v}</span></div>)}</div>
      <DefenseModifier/>
      <Terrain/>
      <Formulas/>
    </Panel>
    <Panel name="Ataques">
      {!c.attacks.length&&<p>Equipe uma arma na mochila para vê-la aqui.</p>}
      {c.attacks.map(x=><details key={x.id}>
        <summary>{x.name} · {x.damage||'?'} {signed(x.damageBonus)}</summary>
        <p>{x.damageType} · Crítico {x.critical||'—'} · Alcance {x.range||'—'}</p>
        {x.melee&&<p>O bônus inclui {title(attributes,meleeAttribute(x))} ({s.attributes[meleeAttribute(x)]}).</p>}
        {!readOnly&&<Roll id={x.skill||(x.melee?'luta':'pontaria')} initial={x.melee?meleeAttribute(x):x.attribute} attack/>}
      </details>)}
    </Panel>
  </>
}

function AbilityUse({id}:{id:string}){
  const {sheet:s,update,busy}=useSheet()
  const [complexity,setComplexity]=useState(0)
  const options=abilityOptions(s,id,complexity)
  const [pick,setPick]=useState('0')
  const preset=options[Number(pick)]
  const [manualPe,setPe]=useState(0)
  const [manualStrain,setStrain]=useState(0)
  const [note,setNote]=useState('')
  const pe=preset?.pe??manualPe
  const strain=preset?.overload??manualStrain
  return <>
    {id==='modulador'&&<Num label="Complexidade" value={complexity} set={setComplexity}/>}
    {options.length>0&&<Select label="Uso" value={pick} options={[...options.map((o,i)=>({id:String(i),name:o.name})),{id:'manual',name:'Ajuste da mesa'}]} set={setPick}/>}
    {!preset&&<>
      <div className="se-grid"><Num label="Gasto de PE" value={pe} set={setPe}/><Num label="Sobrecarga" value={strain} set={setStrain}/></div>
      <Field label="Decisão da mesa" value={note} set={setNote}/>
    </>}
    <p>PE {s.pe} → {s.pe-pe} · Sobrecarga {s.overload} → {s.overload+strain}</p>
    <button className="se-btn" disabled={busy||pe>s.pe||(!preset&&!note.trim())} onClick={()=>{
      update(applyResources(s,{pe:-pe,overload:strain}),title(abilities,id)+' · '+pe+' PE · +'+strain+' Sobrecarga · '+(preset?.name??note))
      setPe(0);setStrain(0);setNote('')
    }}>Confirmar uso</button>
  </>
}

export function Learned(){
  const {sheet:s,readOnly}=useSheet()
  return <Panel name="Habilidades">
    {s.abilities.map((a,i)=>{
      const b=abilities.find(x=>x.id===a.id)!
      return <details key={i}>
        <summary>{b.name} · p. {b.page}</summary>
        <p>{b.description}</p>
        {a.target&&<p>{title([...s.cards,...s.manifestations],a.target)}</p>}
        {!readOnly&&<AbilityUse id={b.id}/>}
      </details>
    })}
  </Panel>
}
