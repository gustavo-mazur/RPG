import { useContext, useId, useState } from 'react'
import { abilities, attributes, skills } from '@rpg/catalog'
import type { Item } from '@rpg/schemas'
import { abilityOptions, applyResources, attributeValues, grade, gradeDice, has, lacksProficiency, meleeAttribute, rollPlan, rollTotal, selectDice, succeeds, terrainMovement, type RollOptions } from '@rpg/rules'
import { useSheet, title, Panel, Num, Check, Select, Field, Note, Stepper, freshOpen, signed } from './common'
import { Formulas } from './SheetEditor'
import { KeptContext, useKept, useTable } from './kept'
import { useDesktop } from './layout'
import { Icone, Marcador, Pe, Pv, TrilhaSobrecarga, type Grau } from './icones'

export type Resource='pv'|'pe'|'overload'
export const resourceNames:Record<Resource,string>={pv:'PV',pe:'PE',overload:'Sobrecarga'}
export const adjustLabels:Record<Resource,[string,string]>={pv:['Dano','Cura'],pe:['Gasto','Recuperação'],overload:['Redução','Acúmulo']}

/** Ajuste de PV, PE ou Sobrecarga: o mesmo formulário no Status do celular e na lateral do computador. */
export function useAdjust(){
  const {sheet:s,update,readOnly,busy}=useSheet()
  const [form,setForm]=useKept<{key:Resource,value:number,increase:boolean}|null>('adjust',null)
  const key=form?.key??null, value=form?.value??1, increase=!!form?.increase
  const delta=(increase?1:-1)*value
  const next=key&&!(key==='pe'&&s.pe+delta<0)&&s[key]+delta<=1_000_000?applyResources(s,{[key]:delta}):null
  return {
    key,value,increase,next,
    ready:!!next&&!busy&&!!key&&s[key]!==next[key],
    preview:key&&next?resourceNames[key]+' '+s[key]+' → '+next[key]:'Saldo insuficiente ou limite excedido.',
    open:(k:Resource,up=k==='overload')=>{if(!readOnly)setForm({key:k,value:1,increase:up})},
    close:()=>setForm(null),
    setValue:(v:number)=>setForm(f=>f&&{...f,value:v}),
    setIncrease:(up:boolean)=>setForm(f=>f&&{...f,increase:up}),
    confirm(){
      if(!key||!next||busy||s[key]===next[key])return
      update(next,resourceNames[key]+' '+s[key]+' → '+next[key])
      setForm(null)
    },
  }
}

export function Resources(){
  const {sheet:s,stats:c,readOnly,busy,undoReady,onUndo}=useSheet()
  const adjust=useAdjust()
  const {key,increase}=adjust
  return <>
    <Panel name="Status">
      <div className="recursos">{(['pv','pe'] as const).map(k=><button key={k} className="recurso se-reset" type="button" disabled={readOnly} onClick={()=>adjust.open(k)}>
        {k==='pv'?<Pv atual={s.pv} maximo={c.maxPv}/>:<Pe atual={s.pe} maximo={c.maxPe}/>}
        <strong>Pontos de {k==='pv'?'Vida':'Esforço'}</strong>
        <span className="medidor"><span className="caixa">{s[k]}</span> / <span className="caixa">{k==='pv'?c.maxPv:c.maxPe}</span></span>
        <small>{resourceNames[k]} atuais / máximos</small>
      </button>)}</div>
      {s.pv===0&&<p className="se-alert">Condição crítica · 0 PV</p>}
      {!readOnly&&<p>Toque no recurso para ajustar o saldo.</p>}
    </Panel>
    <section className="painel sobrecarga">
      <h2 className="tarja">Sobrecarga</h2>
      <button className="miolo se-reset se-over" type="button" disabled={readOnly} onClick={()=>adjust.open('overload')}>
        <TrilhaSobrecarga atual={s.overload} limite={c.maxOverload} className="trilha-sobrecarga"/>
        <strong>{s.overload} / {c.maxOverload}</strong>
      </button>
    </section>
    {c.excess>0&&<p className="se-alert">Sobrecarga {c.excess} acima do limite.</p>}
    {!readOnly&&key&&<Panel name={'Alterar '+resourceNames[key]}>
      <form noValidate onSubmit={e=>{e.preventDefault();adjust.confirm()}} onKeyDown={e=>{if(e.key==='Escape')adjust.close()}}>
        <div className="se-grid">
          <button type="button" aria-pressed={!increase} className="se-btn" onClick={()=>adjust.setIncrease(false)}>{adjustLabels[key][0]}</button>
          <button type="button" aria-pressed={increase} className="se-btn" onClick={()=>adjust.setIncrease(true)}>{adjustLabels[key][1]}</button>
        </div>
        <Num label="Quantidade" value={adjust.value} set={adjust.setValue} min={1}/>
        <p aria-live="polite">{adjust.preview}</p>
        <div className="se-grid">
          <button type="button" className="se-btn" onClick={adjust.close}>Cancelar</button>
          <button type="submit" className="se-btn se-primary" disabled={!adjust.ready}>Confirmar</button>
        </div>
      </form>
    </Panel>}
    {!readOnly&&<button className="se-link" disabled={busy||undoReady===false} onClick={onUndo}><Icone nome="desfazer" tamanho={16}/>Desfazer última ação</button>}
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

// `from` é o atributo de partida: se a arma mudar na mochila, a rolagem antiga é descartada.
export type RollState={from:string,shape:string,attribute:string,opts:RollOptions,values:number[],locked:number[]|null,rerolls:number,skillReroll:boolean,physical:boolean,target:number|null,power:string,defense:boolean}
export function rollStart(id:string,initial?:string):RollState{
  const from=initial||skills.find(v=>v.id===id)!.attributes[0]||'forca'
  return {from,shape:'',attribute:from,opts:{},values:[],locked:null,rerolls:0,skillReroll:false,physical:false,target:null,power:'none',defense:false}
}
/** Há dados rolados ou sendo digitados, ainda sem confirmação. */
export const pendingRoll=(state:unknown)=>!!state&&((state as RollState).physical||(state as RollState).values.length>0)

type Strike='unarmed'|'melee'|'ranged'
type RollProps={id:string,initial?:string,attack?:boolean,name:string,damage?:string,strike?:Strike,weapon?:Item}
export function Roll({id,initial,attack=false,name,damage='',strike,weapon}:RollProps){
  const {sheet:s,busy,update}=useSheet()
  const desktop=useDesktop()
  const {touch}=useTable()
  const skill=skills.find(v=>v.id===id)!
  const start=rollStart(id,initial)
  const [kept,setKept]=useKept<RollState>(name,start)
  const state=kept.from===start.from?kept:start
  const set=(patch:Partial<RollState>)=>{
    touch(name)
    setKept(previous=>({...(previous.from===start.from?previous:start),...patch}))
  }
  const {attribute,opts,rerolls,physical,target,power}=state
  const [receipt,setReceipt]=useState('')
  const diceId=useId()
  const force=attribute===s.overloadAttribute&&attributeValues(s)[attribute]>1
  // Técnicas de 23/12/2026. Uma escolha guardada não vale depois que a ficha deixa de permitir.
  const blows=strike==='unarmed'&&has(s,'atualidade-marcial')
  const precise=strike==='ranged'&&has(s,'atualidade-com-armas-de-fogo')
  const aimable=precise&&['fogo','disparo'].includes(weapon?.proficiency??'')
  const acuity=strike==='melee'&&has(s,'atualidade-com-armas-brancas')
  const guard=id==='reflexos'?'esquiva-instintiva':id==='resistencia'?'bloqueio-firme':''
  const guarding=!!opts.activeDefense&&!!guard&&has(s,guard)
  const defense=guarding&&state.defense
  const removeSmallest=blows&&!!opts.removeSmallest, raiseSmallest=aimable&&!!opts.raiseSmallest
  const plan=rollPlan(s,id,attribute,{...opts,removeLargest:power==='die',removeSmallest,raiseSmallest,defenseAbility:defense})
  const shape=plan.dice.map(d=>d.faces).join()
  // A ficha pode mudar os dados do teste depois de rolados; os valores antigos deixam de valer.
  const stale=state.shape!==shape
  const values=stale?[]:state.values, locked=stale?null:state.locked
  const skillReroll=!stale&&state.skillReroll
  const pe=(power==='pe'?2:0)+(defense?1:0)
  const cost=force?(opts.boost||0)+Number(!!opts.keepAttribute)+rerolls:0
  const valid=plan.dice.every((d,i)=>values[i]>0&&values[i]<=d.faces&&Number.isInteger(values[i]))
  const selected=locked??(valid?selectDice(plan,values):plan.mandatory)
  const total=valid&&selected.length===plan.keep?rollTotal(plan,values,selected):null
  const cleared={values:[],locked:null,rerolls:0,skillReroll:false,shape}
  function reset(patch:Partial<RollState>={}){set({...cleared,...patch});setReceipt('')}
  function options(p:RollOptions){reset({opts:{...opts,...p}})}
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
    set({locked:kept})
  }
  function confirm(){
    if(total===null||s.pe<pe||busy)return
    const description=skill.name+' · '+total+' ('+selected.map(i=>values[i]).join(' + ')+(plan.bonus?' '+signed(plan.bonus):'')+')'
    update(applyResources(s,{overload:cost,pe:-pe}),description)
    set({...cleared,opts:{},power:'none',defense:false,physical:false});setReceipt('Confirmado · '+description)
  }
  const rolled=values.length>0
  const verdict=attack&&target!==null&&total!==null?(succeeds('attack',total,target)?' · Acerto':' · Falha'):''
  return <div className="se-roll">
    {!(desktop&&attack)&&<p>{skill.description}</p>}
    <Select label="Atributo do teste" value={attribute} options={[...attributes].sort((a,b)=>Number(skill.attributes.includes(b.id))-Number(skill.attributes.includes(a.id))).map(a=>({...a,name:a.name+(skill.attributes.includes(a.id)?' · Base':'')}))} set={v=>reset({attribute:v,opts:{}})}/>
    {['reflexos','resistencia'].includes(id)&&<Check checked={!!opts.activeDefense} set={activeDefense=>options({activeDefense})}>Defesa ativa</Check>}
    {triggerOptions.filter(([key,aid])=>has(s,aid)&&(key!=='stabilize'||id==='medicina')).map(([key,aid,label])=><Check key={key} checked={!!opts[key]} set={v=>options({[key]:v})}>{label} · {title(abilities,aid)}</Check>)}
    {guarding&&<Check checked={state.defense} set={defense=>reset({defense})}>Usar {title(abilities,guard)} · reação + 1 PE</Check>}
    {blows&&<Check checked={removeSmallest} set={v=>options({removeSmallest:v})}>Dois golpes · {title(abilities,'atualidade-marcial')}</Check>}
    {removeSmallest&&<p>Se acertar, role o dano duas vezes</p>}
    {aimable&&<Check checked={raiseSmallest} set={v=>options({raiseSmallest:v})}>{title(abilities,'atualidade-com-armas-de-fogo')}</Check>}
    {raiseSmallest&&<p>Gasta a ação de movimento</p>}
    {precise&&!weapon?.proficiency&&<p>Defina a categoria na mochila para usar {title(abilities,'atualidade-com-armas-de-fogo')}</p>}
    {weapon&&lacksProficiency(s,weapon)&&<p className="se-alert">Sem proficiência nesta arma. O uso é mais difícil; o mestre define quanto.</p>}
    {attack&&has(s,'golpe-poderoso')&&<Select label={title(abilities,'golpe-poderoso')} options={[{id:'none',name:'Sem bônus'},{id:'pe',name:'+1 dado de dano por 2 PE'},{id:'die',name:'+1 dado de dano sem o maior dado de perícia'}]} value={power} set={v=>reset({power:v})}/>}
    {force&&<>
      <Select label="Forçar o dado de atributo" value={String(opts.boost??0)} options={[{id:'0',name:'Sem aumento'},{id:'1',name:'+1 passo · +1 Sobrecarga'},{id:'2',name:'+2 passos · +2 Sobrecarga'}]} set={v=>options({boost:Number(v)})}/>
      <Check checked={!!opts.keepAttribute} set={keepAttribute=>options({keepAttribute})}>Manter atributo · +1 Sobrecarga</Check>
    </>}
    <p>Rolar {plan.dice.map(x=>'d'+x.faces).join(' + ')} · Manter {plan.keep}, incluindo o d20{plan.bonus?' · Bônus '+signed(plan.bonus):''}</p>
    {plan.applied.length>0&&<p>{plan.applied.join(' · ')}</p>}
    <div className="se-grid">
      <button type="button" className={desktop&&rolled?'se-btn':'se-btn se-primary'} onClick={()=>reset({physical:false,values:plan.dice.map(d=>randomDie(d.faces))})}><Icone nome="ico-dados" tamanho={18}/>{desktop&&rolled?'Rolar de novo':'Rolar'}</button>
      <button type="button" className="se-btn" onClick={()=>reset({physical:true})}>Dados físicos</button>
    </div>
    {(physical||rolled)&&<>
      <div className="se-dice">{plan.dice.map((d,i)=>{
        // O dado obrigatório fica com aparência de mantido; o motivo vai no texto e na descrição do botão.
        const fixed=plan.mandatory.includes(i)
        return <div key={i}>
        <small id={diceId+i}>{d.source} · d{d.faces}{fixed&&<span className={d.faces===20?'se-sr':undefined}> · sempre mantido</span>}</small>
        {physical&&<Num label={'Dado '+(i+1)} value={values[i]} max={d.faces} set={v=>set({shape,skillReroll,values:plan.dice.map((_,k)=>k===i?v:values[k]),locked:null})}/>}
        <button type="button" aria-pressed={selected.includes(i)} disabled={!valid||fixed} aria-describedby={fixed?diceId+i:undefined} className={fixed?'se-btn se-fixo':'se-btn'} onClick={()=>adjust(i)}>{values[i]??'—'}</button>
        {acuity&&valid&&!skillReroll&&d.source==='Perícia'&&<button type="button" className="se-link" aria-describedby={diceId+i} onClick={()=>
          set({shape,skillReroll:true,locked:null,values:values.map((v,k)=>k===i?(physical?0:randomDie(d.faces)):v)})
        }>Rerrolar</button>}
      </div>})}</div>
      {valid&&force&&rerolls<(has(s,'forcar-limites')?2:1)&&<button type="button" className="se-link" onClick={()=>
        set({values:values.map((v,i)=>i===1?(physical?0:randomDie(plan.dice[i].faces)):v),locked:null,rerolls:rerolls+1})
      }>Rerrolar atributo · +1 Sobrecarga</button>}
      <p>{desktop?'Clique':'Toque'} no dado para mudar a seleção. Mantidos {selected.length}/{plan.keep}.</p>
      {attack&&<Num label="Defesa do alvo" optional value={target} set={v=>set({target:Number.isNaN(v)?null:v})}/>}
      {desktop?<h3 className="d-total" aria-live="polite">Resultado · <b>{total??'—'}</b><span>{verdict}{attack&&damage?' · dano '+damage:''}</span></h3>
        :<h3>Resultado · {total??'—'} {verdict}</h3>}
      <p>PE {s.pe} → {s.pe-pe} · Sobrecarga {s.overload} → {s.overload+cost}</p>
      <div className="se-grid">
        <button type="button" className="se-btn" onClick={()=>reset({physical:false})}>Cancelar</button>
        <button type="button" className="se-btn se-primary" disabled={total===null||busy||s.pe<pe} onClick={confirm}>{desktop?(attack?'Confirmar ataque':'Confirmar teste'):'Confirmar'}</button>
      </div>
    </>}
    {receipt&&<p role="status">{receipt}</p>}
  </div>
}

const norm=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
/** Busca e filtro da lista de perícias, iguais nos dois layouts. */
export function useSkillList(){
  const {sheet:s}=useSheet()
  const [query,setQuery]=useState('')
  const [trained,setTrained]=useState(false)
  const list=skills.filter(x=>(!trained||grade(s,x.id))&&norm(x.name).includes(norm(query)))
  return {query,setQuery,trained,setTrained,list}
}
export function SkillRow({id}:{id:string}){
  const {sheet:s}=useSheet()
  const level=grade(s,id)
  const [a,b]=gradeDice(level)
  return <><Marcador grau={level as Grau} tamanho={21}/><span>{title(skills,id)}</span><b>{a?'d'+a:'—'}</b><b>{b?'d'+b:'—'}</b><span className="caixa">{level}</span></>
}

const useKeptKeys=()=>useContext(KeptContext).all

export function Tests(){
  const {readOnly}=useSheet()
  const {query,setQuery,trained,setTrained,list}=useSkillList()
  const kept=useKeptKeys()
  return <Panel name="Perícias" variant="painel-lilas">
    <label className="se-field">Buscar perícia<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label className="se-check"><input type="checkbox" checked={trained} onChange={e=>setTrained(e.target.checked)}/>Somente treinadas</label>
    {list.map(x=><details key={x.id} ref={freshOpen(!readOnly&&pendingRoll(kept['test:'+x.id]))}><summary className="pericia"><SkillRow id={x.id}/></summary>
      {readOnly?<p>{x.description}</p>:<Roll id={x.id} name={'test:'+x.id}/>}
    </details>)}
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
  const {sheet:s,update,readOnly}=useSheet()
  const desktop=useDesktop()
  // Na leitura compartilhada do computador não há campo nenhum, só o valor.
  if(desktop&&readOnly)return <p>Modificador de Defesa · {signed(s.defenseModifier??0)}</p>
  return <div className="se-defmod">
    <Num label="Modificador de Defesa" min={-999} max={999} value={s.defenseModifier??0} set={defenseModifier=>update({defenseModifier})}/>
    <p>Soma direto na Defesa. Armadura e escudo equipados na mochila já entram sozinhos, então não repita o bônus deles aqui.</p>
  </div>
}

export function Defense(){
  const {stats:c}=useSheet()
  return <Panel name="Defesa">
    <div className="se-stats">{[
      ['Defesa',c.defense],
      ['Esquiva',signed(c.dodge),c.dodgeBoosted===null?'':'com '+title(abilities,'esquiva-instintiva')+' '+signed(c.dodgeBoosted)],
      ['Bloqueio',c.block,c.blockBoosted===null?'':'com '+title(abilities,'bloqueio-firme')+' '+c.blockBoosted],
      ['Movimento',c.movement+' m'],
    ].map(([label,v,boost])=><div key={label}>{label}<span className="caixa">{v}</span>{boost&&<small>{boost}</small>}</div>)}</div>
    <DefenseModifier/>
    <Terrain/>
    <Formulas/>
  </Panel>
}

/** Dano com o bônus somado; sem bônus não aparece o "0". */
export const damageText=(x:{damage?:string,damageBonus:number})=>(x.damage||'?')+(x.damageBonus?' '+signed(x.damageBonus):'')

/** Os dados de um ataque pela arma equipada. */
export function AttackRoll({id}:{id:string}){
  const {stats:c}=useSheet()
  const x=c.attacks.find(v=>v.id===id)!
  return <>
    <p>{x.damageType} · Crítico {x.critical||'—'} · Alcance {x.range||'—'}</p>
    {x.melee&&<p>O bônus inclui {title(attributes,meleeAttribute(x))} ({c.attributes[meleeAttribute(x)]}).</p>}
  </>
}
export const attackRollProps=(x:ReturnType<typeof useSheet>['stats']['attacks'][number])=>({
  name:'attack:'+x.id,id:x.skill||(x.melee?'luta':'pontaria'),initial:x.melee?meleeAttribute(x):x.attribute,attack:true,damage:damageText(x),
  strike:(x.melee?'melee':'ranged') as Strike,weapon:x,
})

// O ataque desarmado não é um item: é uma linha fixa em Ataques, com a perícia Luta.
export const unarmed={name:'Ataque desarmado',roll:{name:'attack:unarmed',id:'luta',initial:'forca',attack:true,strike:'unarmed' as Strike}}
/** O livro não define o dano base: a ficha mostra só o bônus. */
export function useUnarmedDamage(){
  const {stats:c}=useSheet()
  const extra=c.parts.filter(p=>p.target==='damage').reduce((n,p)=>n+p.value,0)
  return 'Dano a definir com o mestre · Força '+signed(c.attributes.forca)+(extra?' · Ajustes de dano '+signed(extra):'')
}

export function Combat(){
  const {stats:c,readOnly}=useSheet()
  const kept=useKeptKeys()
  const damage=useUnarmedDamage()
  // A rolagem desarmada só entra na tela com o cartão aberto, para não repetir campos das armas.
  const [open,setOpen]=useState(false)
  return <>
    <Defense/>
    <Panel name="Ataques">
      <details ref={freshOpen(!readOnly&&pendingRoll(kept[unarmed.roll.name]))} onToggle={e=>setOpen(e.currentTarget.open)}>
        <summary>{unarmed.name}</summary>
        <p>{damage}</p>
        {!readOnly&&open&&<Roll {...unarmed.roll}/>}
      </details>
      {!c.attacks.length&&<p>Equipe uma arma na mochila para vê-la aqui.</p>}
      {c.attacks.map(x=><details key={x.id} ref={freshOpen(!readOnly&&pendingRoll(kept['attack:'+x.id]))}>
        <summary>{x.name} · {damageText(x)}</summary>
        <AttackRoll id={x.id}/>
        {!readOnly&&<Roll {...attackRollProps(x)}/>}
      </details>)}
    </Panel>
  </>
}

export type AbilityForm={complexity:number,pick:string,pe:number,strain:number,note:string}
const emptyUse:AbilityForm={complexity:0,pick:'0',pe:0,strain:0,note:''}

export function AbilityUse({id,name}:{id:string,name:string}){
  const {sheet:s,update,busy}=useSheet()
  const [form,setForm]=useKept(name,emptyUse)
  const {complexity,pick,note}=form
  const set=(patch:Partial<AbilityForm>)=>setForm(previous=>({...previous,...patch}))
  const options=abilityOptions(s,id,complexity)
  const preset=options[Number(pick)]
  const pe=preset?.pe??form.pe
  const strain=preset?.overload??form.strain
  const [receipt,setReceipt]=useState('')
  const desktop=useDesktop()
  return <>
    {id==='modulador'&&<Num label="Complexidade" value={complexity} set={complexity=>set({complexity})}/>}
    {options.length>0&&<Select label="Uso" value={pick} options={[...options.map((o,i)=>({id:String(i),name:o.name})),{id:'manual',name:'Ajuste da mesa'}]} set={pick=>set({pick})}/>}
    {!preset&&<>
      <div className="se-grid"><Num label="Gasto de PE" value={pe} set={pe=>set({pe})}/><Num label="Sobrecarga" value={strain} set={strain=>set({strain})}/></div>
      <Field label="Decisão da mesa" value={note} set={note=>set({note})}/>
    </>}
    <p>PE {s.pe} → {s.pe-pe} · Sobrecarga {s.overload} → {s.overload+strain}</p>
    <button type="button" className={desktop?'se-btn se-primary':'se-btn'} disabled={busy||pe>s.pe||(!preset&&!note.trim())} onClick={()=>{
      const description=title(abilities,id)+' · '+pe+' PE · +'+strain+' Sobrecarga · '+(preset?.name??note)
      update(applyResources(s,{pe:-pe,overload:strain}),description)
      set({pe:0,strain:0,note:''})
      setReceipt('Confirmado · '+description)
    }}>Confirmar uso</button>
    {desktop&&receipt&&<p role="status">{receipt}</p>}
  </>
}

export function Learned(){
  const {sheet:s,readOnly}=useSheet()
  const desktop=useDesktop()
  const {action,open}=useTable()
  const kept=useKeptKeys()
  return <Panel name="Habilidades">
    {s.abilities.map((a,i)=>{
      const b=abilities.find(x=>x.id===a.id)!
      const name='ability:'+i+':'+a.id
      return <details key={i} ref={freshOpen(!readOnly&&!!kept[name])}>
        <summary>{b.name} · p. {b.page}</summary>
        <p>{b.description}</p>
        {a.target&&<p>{title([...s.cards,...s.manifestations],a.target)}</p>}
        {!readOnly&&(desktop
          ?<button type="button" className="se-btn" aria-label={'Usar habilidade '+b.name} aria-pressed={action===name} onClick={()=>open(name)}>Usar habilidade</button>
          :<AbilityUse id={b.id} name={name}/>)}
      </details>
    })}
  </Panel>
}
