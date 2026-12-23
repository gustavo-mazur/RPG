'use client'
import { useEffect, useMemo, useState } from 'react'
import { abilities, aspects, attributes, skills } from '@rpg/catalog'
import { applySection, calculate, sectionNames, validateCreation, type Place, type Section } from '@rpg/rules'
import { sheetSchema, type Sheet } from '@rpg/schemas'
import { type EditorProps, Store, Panel, Note, useSheet, title, targets, signed } from './common'
import { Identity, Attributes, Wheel, PickSkills, PickAbilities } from './Character'
import { Draft, Editable, Pending } from './Panels'
import { Essence } from './Essence'
import { Inventory, Conditions, Adjustments } from './Inventory'
import { Resources, Tests, Combat, DefenseModifier, Learned } from './Session'
import { KeptContext, TableContext } from './kept'
import { useDesktop } from './layout'
import { Icone, Pe, Pv } from './icones'
import { steps, tabs, tabIcons } from './sections'
import { DesktopSheet } from './Desktop'
import './sheet.css'
import './desktop.css'

/** As fórmulas dos valores derivados, iguais em todos os lugares onde aparecem. */
export function useFormulas(){
  const {sheet:s,stats:c}=useSheet()
  return [
    {id:'pv',label:'PV',total:c.maxPv,text:'5 + 4 × Vigor ('+s.attributes.vigor+') · p. 17'},
    {id:'pe',label:'PE',total:c.maxPe,text:'2 + 2 × Ser ('+c.attributes.ser+') · p. 18'},
    {id:'defense',label:'Defesa',total:c.defense,text:'10 + Destreza ('+s.attributes.destreza+') + equipamentos + modificador · p. 19'},
    {id:'overload',label:'Sobrecarga',total:c.maxOverload,text:(title(attributes,s.overloadAttribute)||'Atributo a escolher')+' '+(s.abilities.some(x=>x.id==='limite-expandido')?'× 2 ':'')+'+ Adaptação ('+s.aspects.adaptacao+') − implantes · pp. 22–23'},
    {id:'ser',label:'Ser',total:c.attributes.ser,text:'(Brio ('+s.attributes.brio+') + Cognição ('+s.attributes.cognicao+') + maior atributo físico ('+Math.max(s.attributes.forca,s.attributes.destreza,s.attributes.vigor)+')) ÷ 3, arredondado para cima'},
  ]
}

export function Formulas(){
  const {stats:c}=useSheet()
  const rows=useFormulas()
  const ser=rows[rows.length-1]
  return <details className="se-formulas">
    <summary>Como os valores foram calculados?</summary>
    <p><b>Ser</b> · {ser.text} = {ser.total}</p>
    {rows.slice(0,-1).map(x=><p key={x.id}><b>{x.label}</b> · {x.text}</p>)}
    {c.parts.map((p,i)=><div className="se-row" key={i}><span>{title(targets,p.target)} · {p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
    <Note notes={c.warnings}/>
  </details>
}

export type Total='pv'|'pe'|'defense'|'overload'
/** Parcelas de um total, abertas ao tocar no valor. */
export function Explanation({id,total,close}:{id:Total,total:number,close:()=>void}){
  const {active,stats:c}=useSheet()
  return <div id="se-explain" className="se-focus" role="region" aria-label={'Como foi calculado: '+{pv:'PV',pe:'PE',defense:'Defesa',overload:'Sobrecarga'}[id]}>
    <div className="se-row"><h3>{title(targets,id)}</h3><button type="button" className="se-link" onClick={close}>Fechar</button></div>
    {c.parts.filter(p=>p.target===id).map((p,i)=><div className="se-row" key={i}><span>{p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
    <div className="se-row"><span>Total</span><b>{total}</b></div>
    {id==='overload'&&active&&c.excess>0&&<p className="se-alert">Sobrecarga {c.excess} acima do limite.</p>}
  </div>
}

export function Review(){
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
  const [open,setOpen]=useState<Total|null>(null)
  const items=[
    {id:'pv',label:'PV',value:(active?s.pv+'/':'')+c.maxPv,total:c.maxPv,art:<Pv atual={active?s.pv:c.maxPv} maximo={c.maxPv} tamanho={17}/>},
    {id:'pe',label:'PE',value:(active?s.pe+'/':'')+c.maxPe,total:c.maxPe,art:<Pe atual={active?s.pe:c.maxPe} maximo={c.maxPe} tamanho={17}/>},
    {id:'defense',label:'Defesa',value:String(c.defense),total:c.defense,art:null},
    {id:'overload',label:'Sobrecarga',value:(active?s.overload+'/':'')+c.maxOverload,total:c.maxOverload,art:null}
  ] as const
  const shown=items.find(x=>x.id===open)
  return <>
    <div className="se-totals" aria-live="polite">
      {items.map(x=><button key={x.id} type="button" aria-expanded={open===x.id} aria-controls="se-explain" onClick={()=>setOpen(open===x.id?null:x.id)} className={x.id==='overload'&&active&&c.excess?'se-alert':''}>
        {x.art}{x.label} <b>{x.value}</b>
      </button>)}
      {preview&&<strong className="se-preview">Prévia da edição · não salva</strong>}
    </div>
    {shown&&<Explanation id={shown.id} total={shown.total} close={()=>setOpen(null)}/>}
  </>
}

export default function SheetEditor(props:EditorProps){
  const {readOnly,busy,onChange,onDraft,extra}=props
  const saved=props.sheet
  const active=props.active || readOnly
  const desktop=useDesktop()
  const [step,setStep]=useState(0)
  const [tab,setTab]=useState(0)
  const [error,setError]=useState('')
  const [draft,setDraft]=useState<{section:Section,values:Sheet}>()
  // Ações em andamento ficam aqui para sobreviver à troca de seção e de layout.
  const [kept,setKept]=useState<Record<string,unknown>>({})
  const [action,setAction]=useState<string>()
  const [opened,setOpened]=useState(false)
  const [opener,setOpener]=useState<HTMLElement|null>(null)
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
  useEffect(()=>{
    const panel=section&&document.getElementById('se-'+section)
    if(!panel)return
    // No computador só rola quando o painel está fora da tela.
    const box=panel.getBoundingClientRect()
    if(!desktop||box.top<52||box.top>window.innerHeight*.6)panel.scrollIntoView()
  },[section])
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
    open:(next:Section)=>{setDraft({section:next,values:saved});setKept(all=>({...all,adjust:null}));setError('')},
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
    if(place==='cards'||place==='effects'){go(3);return}
    if(place==='proficiencies'){go(4);return}
    setTab(place==='skills'?1:0)
    editing.open(place as Section)
  }
  const table={
    action,
    open:(key:string)=>{
      setOpener(document.activeElement as HTMLElement|null)
      setAction(key);setOpened(true)
      requestAnimationFrame(()=>document.getElementById('d-acao')?.focus())
    },
    touch:(key:string)=>{setAction(key);setOpened(true)},
    close:()=>{
      setAction(undefined);setOpened(false)
      // Fixa, a Mesa mantém Compartilhar ou Histórico abertos; eles têm o próprio Fechar.
      if(!window.matchMedia('(min-width: 1280px)').matches)extra?.close()
      if(opener?.isConnected)opener.focus()
    },
  }
  const store={all:kept,set:(key:string,next:(previous:unknown)=>unknown)=>setKept(all=>({...all,[key]:next(all[key])}))}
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
  }}}><Draft.Provider value={editing}><KeptContext.Provider value={store}><TableContext.Provider value={table}>
    {desktop?<DesktopSheet tab={tab} step={step} opened={opened} fix={fix} error={error}/>:
    <div className="se">
      <header className="se-head">
        <h1>{active?sheet.name||'Personagem':steps[step]}</h1>
        <span>{active?((sheet.rank||'Recruta')+' · Nível 1'):'Etapa '+(step+1)+' / 7'}</span>
      </header>
      {error&&<p role="alert" className="se-alert">{error}</p>}
      {active?<nav className="se-tabs" aria-label="Seções da ficha">{tabs.slice(0,props.notes?7:6).map((label,i)=>{
        return <button type="button" key={i} aria-current={i===tab?'page':undefined} onClick={()=>go(i)}><Icone nome={tabIcons[i]} tamanho={19}/>{label}</button>
      })}</nav>:<nav className="se-progress" aria-label="Etapas de criação">{steps.map((name,i)=><button key={i} type="button" aria-label={name} title={name} className={i<step?'se-past':''} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>{i+1}</button>)}</nav>}
      <Guide preview={open}/>
      {active?<>{tab<5&&<fieldset disabled={!!props.locked}><div className="se-stack" key={'tab'+tab}>
        <Pending fix={fix}/>
        {tab===0&&<>
          <fieldset className="se-stack" disabled={open}><Resources/></fieldset>
          <Editable section="attributes" edit={<Attributes/>}><Attributes/></Editable>
          <Editable section="aspects" edit={<Wheel/>}><Wheel/></Editable>
          <Editable section="abilities" edit={<PickAbilities/>}><Learned/></Editable>
        </>}
        {tab===1&&<Editable section="skills" edit={<PickSkills/>}><Tests/></Editable>}
        {tab===2&&<><Combat/><Conditions/><Adjustments/></>}
        {tab===3&&<Essence/>}
        {tab===4&&<Inventory/>}
      </div></fieldset>}
      {/* Perfil e Anotações têm gravação própria: continuam utilizáveis enquanto a ficha grava. */}
      {tab===5&&<div className="se-stack">
        <Pending fix={fix}/>
        <fieldset disabled={!!props.locked||readOnly}><Identity/></fieldset>
        {props.profile}
      </div>}
      {tab===6&&props.notes}
      </>:<>
        <fieldset disabled={!!props.locked}><div className="se-stack" key={'step'+step}>
          {step===0&&<Identity/>}
          {step===1&&<><Attributes/><Wheel/><Formulas/></>}
          {step===2&&<PickSkills/>}
          {step===3&&<PickAbilities/>}
          {step===4&&<Essence/>}
          {step===5&&<><Inventory/><Panel name="Defesa"><DefenseModifier/></Panel><Adjustments/></>}
          {step===6&&<Review/>}
        </div></fieldset>
        {step===0&&<div className="se-stack se-depois">{props.profile}</div>}
        <nav className="se-actions">
          {step>0&&<button className="se-btn" type="button" onClick={()=>go(step-1)}><Icone nome="chevron-esquerda" tamanho={18}/>Voltar</button>}
          {step<6&&<button className="se-btn se-primary" type="button" onClick={()=>go(step+1)}>Continuar<Icone nome="chevron-direita" tamanho={18}/></button>}
        </nav>
      </>}
    </div>}
  </TableContext.Provider></KeptContext.Provider></Draft.Provider></Store.Provider>
}
