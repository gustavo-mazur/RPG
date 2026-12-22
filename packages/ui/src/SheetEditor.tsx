'use client'
import { useEffect, useMemo, useState } from 'react'
import { Backpack, ChevronLeft, ChevronRight, Dices, Shield, Sparkles, UserRound } from 'lucide-react'
import { abilities, aspects, attributes, skills } from '@rpg/catalog'
import { applySection, calculate, sectionNames, validateCreation, type Place, type Section } from '@rpg/rules'
import { sheetSchema, type Sheet } from '@rpg/schemas'
import { type EditorProps, Store, Panel, Note, useSheet, title, targets, signed } from './common'
import { Identity, Attributes, Wheel, PickSkills, PickAbilities } from './Character'
import { Draft, Editable, Pending } from './Panels'
import { Essence } from './Essence'
import { Inventory, Conditions, Adjustments } from './Inventory'
import { Resources, Tests, Combat, DefenseModifier, Learned } from './Session'
import './sheet.css'

const steps=['Identidade','Atributos e aspectos','Perícias','Habilidades','Essência e cartas','Equipamentos','Revisão']
const tabs=['Resumo','Testes','Combate','Essência','Mochila']
const icons=[UserRound,Dices,Shield,Sparkles,Backpack]

export function Formulas(){
  const {sheet:s,stats:c}=useSheet()
  return <details className="se-formulas">
    <summary>Como os valores foram calculados?</summary>
    <p><b>Ser</b> · (Brio ({s.attributes.brio}) + Cognição ({s.attributes.cognicao}) + maior atributo físico ({Math.max(s.attributes.forca,s.attributes.destreza,s.attributes.vigor)})) ÷ 3, arredondado para cima = {c.attributes.ser}</p>
    <p><b>PV</b> · 5 + 4 × Vigor ({s.attributes.vigor}) · p. 17</p>
    <p><b>PE</b> · 2 + 2 × Ser ({c.attributes.ser}) · p. 18</p>
    <p><b>Defesa</b> · 10 + Destreza ({s.attributes.destreza}) + equipamentos + modificador · p. 19</p>
    <p><b>Sobrecarga</b> · {title(attributes,s.overloadAttribute)||'Atributo a escolher'} {s.abilities.some(x=>x.id==='limite-expandido')?'× 2 ':''}+ Adaptação ({s.aspects.adaptacao}) − implantes · pp. 22–23</p>
    {c.parts.map((p,i)=><div className="se-row" key={i}><span>{title(targets,p.target)} · {p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
    <Note notes={c.warnings}/>
  </details>
}

function Review(){
  const {sheet:s,stats:c,go,onComplete,busy,editing}=useSheet()
  const errors=validateCreation(s)
  const groups=[
    [s.name||'Sem nome',s.rank,s.player],
    [...attributes.map(a=>a.name+' '+c.attributes[a.id]),...aspects.filter(a=>s.aspects[a.id]).map(a=>a.name+' '+s.aspects[a.id])],
    s.skills.map(v=>title(skills,v.id)+' '+v.grade),
    s.abilities.map(v=>title(abilities,v.id)),
    [s.essence.concept,s.essence.primaryForm,s.essence.primaryEffect,s.manifestations.length+(s.manifestations.length===1?' técnica':' técnicas')],
    [s.items.length+(s.items.length===1?' item':' itens'),s.implants.length+(s.implants.length===1?' implante':' implantes'),'Defesa '+c.defense]
  ]
  return <Panel name="Revisar personagem">
    {groups.map((v,i)=><div className="se-cluster" key={i}><div className="se-row"><h3>{steps[i]}</h3><button className="se-link" onClick={()=>go(i)}>Editar</button></div><p>{v.filter(Boolean).join(' · ')||'Nenhuma escolha'}</p></div>)}
    <Formulas/>
    <Note notes={errors}/>
    {errors.length===0&&<p>{editing?'A ficha volta ao jogo com até '+c.maxPv+' PV e '+c.maxPe+' PE, mantendo o dano, os PE gastos e a Sobrecarga.':'Ao entrar em jogo, você começa com '+c.maxPv+' PV, '+c.maxPe+' PE e zero de Sobrecarga.'}</p>}
    <button className="se-btn se-primary" disabled={busy||errors.length>0} onClick={onComplete}>{editing?'Concluir edição':'Concluir criação'}</button>
  </Panel>
}

function Guide({preview}:{preview:boolean}){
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
      {preview&&<strong className="se-preview">Prévia da edição · não salva</strong>}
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
  const {readOnly,busy,onChange,onDraft}=props
  const saved=props.sheet
  const active=props.active || readOnly
  const [step,setStep]=useState(0)
  const [tab,setTab]=useState(0)
  const [error,setError]=useState('')
  const [draft,setDraft]=useState<{section:Section,values:Sheet}>()
  // Com um painel em edição, a tela inteira mostra a prévia recalculada.
  const sheet=useMemo(()=>draft?applySection(saved,draft.section,draft.values):saved,[saved,draft])
  const dirty=!!draft&&JSON.stringify(sheet)!==JSON.stringify(applySection(saved,draft.section,saved))
  const stats=useMemo(()=>calculate(sheet),[sheet])
  const open=!!draft
  useEffect(()=>{
    onDraft?.(open,dirty)
    return ()=>onDraft?.(false,false)
  },[open,dirty])
  const section=draft?.section
  useEffect(()=>{if(section)document.getElementById('se-'+section)?.scrollIntoView()},[section])
  const cancel=()=>{setDraft(undefined);setError('')}
  const go=(i:number)=>{
    if(active){
      if(draft&&i!==tab){
        if(dirty&&!window.confirm('Descartar a edição sem salvar?'))return
        cancel()
      }
      setTab(i)
    }else setStep(i)
    setError('')
    window.scrollTo({top:0})
  }
  const editing={
    draft:section,saved,preview:sheet,cancel,
    open:(next:Section)=>{setDraft({section:next,values:saved});setError('')},
    save:()=>{
      if(!draft||busy||readOnly)return
      if(dirty&&onChange(sheet,sectionNames[draft.section],undefined,draft.section)===false)return
      cancel()
      // O aviso de pendências fica no topo: leva até ele quando a edição quebra outra parte.
      const before=validateCreation(saved)
      if(dirty&&validateCreation(sheet).some(issue=>!before.includes(issue)))window.scrollTo({top:0})
    },
  }
  const fix=(place:Place)=>{
    if(place==='cards'){go(3);return}
    setTab(place==='skills'?1:0)
    editing.open(place as Section)
  }
  return <Store.Provider value={{...props,sheet,active,stats,go,update:(patch,action,cast)=>{
    // No rascunho nada é gravado: ações de outros painéis são ignoradas e campos só mudam a prévia.
    if(readOnly||props.locked||(action&&(busy||draft)))return
    const result=sheetSchema.safeParse({...sheet,...patch})
    if(!result.success){
      setError('Confira o campo '+result.error.issues[0].path.join(' · ')+'. O valor excede os limites da ficha.')
      return
    }
    setError('')
    if(draft)setDraft({section:draft.section,values:result.data})
    else onChange(result.data,action,cast)
  }}}><Draft.Provider value={editing}>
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
      <Guide preview={open}/>
      {active?<fieldset disabled={!!props.locked}><div className="se-stack" key={'tab'+tab}>
        <Pending fix={fix}/>
        {tab===0&&<>
          <fieldset className="se-stack" disabled={open}><Resources/></fieldset>
          <Editable section="attributes" edit={<Attributes/>}><Attributes/></Editable>
          <Editable section="aspects" edit={<Wheel/>}><Wheel/></Editable>
          <details className="se-bio"><summary>Identidade e motivação</summary><fieldset disabled={readOnly||open}><Identity/></fieldset></details>
          <Editable section="abilities" edit={<PickAbilities/>}><Learned/></Editable>
        </>}
        {tab===1&&<Editable section="skills" edit={<PickSkills/>}><Tests/></Editable>}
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
          {step===5&&<><Inventory/><Panel name="Defesa"><DefenseModifier/></Panel><Adjustments/></>}
          {step===6&&<Review/>}
        </div></fieldset>
        <nav className="se-actions">
          {step>0&&<button className="se-btn" type="button" onClick={()=>go(step-1)}><ChevronLeft size={18}/>Voltar</button>}
          {step<6&&<button className="se-btn se-primary" type="button" onClick={()=>go(step+1)}>Continuar<ChevronRight size={18}/></button>}
        </nav>
      </>}
    </div>
  </Draft.Provider></Store.Provider>
}

