'use client'
import { useMemo, useState } from 'react'
import { Backpack, ChevronLeft, ChevronRight, Dices, Shield, Sparkles, UserRound } from 'lucide-react'
import { abilities, aspects, attributes, skills } from '@rpg/catalog'
import { calculate, validateCreation } from '@rpg/rules'
import { sheetSchema } from '@rpg/schemas'
import { type EditorProps, Store, Panel, Note, useSheet, title, targets, signed } from './common'
import { Identity, Attributes, Wheel, PickSkills, PickAbilities } from './Character'
import { Essence } from './Essence'
import { Inventory, Conditions, Adjustments } from './Inventory'
import { Resources, Tests, Combat, Learned } from './Session'
import './sheet.css'

const steps=['Identidade','Atributos e aspectos','Perícias','Habilidades','Essência e cartas','Equipamentos','Revisão']
const tabs=['Resumo','Testes','Combate','Essência','Mochila']
const icons=[UserRound,Dices,Shield,Sparkles,Backpack]

export function Formulas(){
  const {sheet:s,stats:c}=useSheet()
  return <details className="se-formulas">
    <summary>Como os valores foram calculados?</summary>
    <p><b>PV</b> · 5 + 4 × Vigor ({s.attributes.vigor}) · p. 17</p>
    <p><b>PE</b> · 2 + 2 × {title(attributes,s.peAttribute||c.peOptions[0])} · p. 18</p>
    <p><b>Defesa</b> · 10 + Destreza ({s.attributes.destreza}) + equipamentos · p. 19</p>
    <p><b>Sobrecarga</b> · {title(attributes,s.overloadAttribute)||'Atributo a escolher'} {s.abilities.some(x=>x.id==='limite-expandido')?'× 2 ':''}+ Adaptação ({s.aspects.adaptacao}) − implantes · pp. 22–23</p>
    {c.parts.map((p,i)=><div className="se-row" key={i}><span>{title(targets,p.target)} · {p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
    <Note notes={c.warnings}/>
  </details>
}

function Review(){
  const {sheet:s,stats:c,go,onComplete,busy}=useSheet()
  const errors=validateCreation(s)
  const groups=[
    [s.name||'Sem nome',s.rank,s.player],
    [...attributes.map(a=>a.name+' '+s.attributes[a.id]),...aspects.filter(a=>s.aspects[a.id]).map(a=>a.name+' '+s.aspects[a.id])],
    s.skills.map(v=>title(skills,v.id)+' '+v.grade),
    s.abilities.map(v=>title(abilities,v.id)),
    [s.essence.concept,s.essence.primaryForm,s.essence.primaryEffect,s.manifestations.length+(s.manifestations.length===1?' técnica':' técnicas')],
    [s.items.length+(s.items.length===1?' item':' itens'),s.implants.length+(s.implants.length===1?' implante':' implantes'),'Defesa '+c.defense]
  ]
  return <Panel name="Revisar personagem">
    {groups.map((v,i)=><div className="se-cluster" key={i}><div className="se-row"><h3>{steps[i]}</h3><button className="se-link" onClick={()=>go(i)}>Editar</button></div><p>{v.filter(Boolean).join(' · ')||'Nenhuma escolha'}</p></div>)}
    <Formulas/>
    <Note notes={errors}/>
    {errors.length===0&&<p>Ao entrar em jogo, você começa com {c.maxPv} PV, {c.maxPe} PE e zero de Sobrecarga.</p>}
    <button className="se-btn se-primary" disabled={busy||errors.length>0} onClick={onComplete}>Concluir criação</button>
  </Panel>
}

function Guide(){
  const {sheet:s,active,stats:c}=useSheet()
  const [open,setOpen]=useState<'pv'|'pe'|'defense'|'overload'|null>(null)
  const items=[
    {id:'pv',label:'PV',value:(active?s.pv+'/':'')+c.maxPv,total:c.maxPv,art:'pv'},
    {id:'pe',label:'PE',value:(active?s.pe+'/':'')+c.maxPe,total:c.maxPe,art:'pe'},
    {id:'defense',label:'Defesa',value:String(c.defense),total:c.defense,art:''},
    {id:'overload',label:'Sobrecarga',value:(active?s.overload+'/':'')+c.maxOverload,total:c.maxOverload,art:''}
  ] as const
  const shown=items.find(x=>x.id===open)
  const parts=c.parts.filter(p=>p.target===open)
  return <>
    <div className="se-totals" aria-live="polite">
      {items.map(x=><button key={x.id} type="button" aria-expanded={open===x.id} aria-controls="se-explain" onClick={()=>setOpen(open===x.id?null:x.id)} className={x.id==='overload'&&active&&c.excess?'se-alert':''}>
        {x.art&&<img src={'/design/assets/'+x.art+'.png'} alt=""/>}{x.label} <b>{x.value}</b>
      </button>)}
    </div>
    {shown&&<div id="se-explain" className="se-focus" role="region" aria-label={'Como foi calculado: '+shown.label}>
      <div className="se-row"><h3>{title(targets,shown.id)}</h3><button type="button" className="se-link" onClick={()=>setOpen(null)}>Fechar</button></div>
      {parts.map((p,i)=><div className="se-row" key={i}><span>{p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
      <div className="se-row"><span>Total</span><b>{shown.total}</b></div>
      {shown.id==='overload'&&c.excess>0&&<p className="se-alert">Sobrecarga {c.excess} acima do limite.</p>}
    </div>}
  </>
}

export default function SheetEditor(props:EditorProps){
  const {sheet,readOnly,busy,onChange}=props
  const active=props.active || readOnly
  const [step,setStep]=useState(0)
  const [tab,setTab]=useState(0)
  const [error,setError]=useState('')
  const stats=useMemo(()=>calculate(sheet),[sheet])
  const go=(i:number)=>{
    if(active)setTab(i)
    else setStep(i)
    setError('')
    window.scrollTo({top:0})
  }
  return <Store.Provider value={{...props,active,stats,go,update:(patch,action,cast)=>{
    if(readOnly||props.locked||(busy&&action))return
    const result=sheetSchema.safeParse({...sheet,...patch})
    if(!result.success){
      setError('Confira o campo '+result.error.issues[0].path.join(' · ')+'. O valor excede os limites da ficha.')
      return
    }
    setError('')
    onChange(result.data,action,cast)
  }}}>
    <div className="se">
      <header className="se-head">
        <h1>{active?sheet.name||'Personagem':steps[step]}</h1>
        <span>{active?((sheet.rank||'Recruta')+' · Nível 1'):'Etapa '+(step+1)+' / 7'}</span>
      </header>
      {error&&<p role="alert" className="se-alert">{error}</p>}
      {active?<nav className="se-tabs" aria-label="Seções da ficha">{tabs.map((label,i)=>{
        const Icon=icons[i]
        return <button type="button" key={i} aria-current={i===tab?'page':undefined} onClick={()=>go(i)}><Icon size={19}/>{label}</button>
      })}</nav>:<nav className="se-progress" aria-label="Etapas de criação">{steps.map((name,i)=><button key={i} type="button" aria-label={name} title={name} className={i<step?'se-past':''} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>{i+1}</button>)}</nav>}
      <Guide/>
      {active?<fieldset disabled={!!props.locked}><div className="se-stack" key={'tab'+tab}>
        {tab===0&&<><Resources/><Attributes/><Wheel/><details className="se-bio"><summary>Identidade e motivação</summary><fieldset disabled={readOnly}><Identity/></fieldset></details><Learned/></>}
        {tab===1&&<Tests/>}
        {tab===2&&<><Combat/><Conditions/><Adjustments/></>}
        {tab===3&&<Essence/>}
        {tab===4&&<Inventory/>}
      </div></fieldset>:<>
        <fieldset disabled={!!props.locked}><div className="se-stack" key={'step'+step}>
          {step===0&&<Identity/>}
          {step===1&&<><Attributes/><Wheel/><Formulas/></>}
          {step===2&&<PickSkills/>}
          {step===3&&<PickAbilities/>}
          {step===4&&<Essence/>}
          {step===5&&<><Inventory/><Adjustments/></>}
          {step===6&&<Review/>}
        </div></fieldset>
        <nav className="se-actions">
          {step>0&&<button className="se-btn" type="button" onClick={()=>go(step-1)}><ChevronLeft size={18}/>Voltar</button>}
          {step<6&&<button className="se-btn se-primary" type="button" onClick={()=>go(step+1)}>Continuar<ChevronRight size={18}/></button>}
        </nav>
      </>}
    </div>
  </Store.Provider>
}

