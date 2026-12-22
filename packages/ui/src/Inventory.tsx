import { useState } from 'react'
import { attributes, skills } from '@rpg/catalog'
import { advanceRound, advanceScene, meleeAttribute } from '@rpg/rules'
import type { Item, Condition } from '@rpg/schemas'
import { freshOpen, Panel, Check, Num, Field, Add, Delete, Select, useSheet, replace, remove, targets, uid, signed, title } from './common'

const kinds=[{id:'item',name:'Item'},{id:'weapon',name:'Arma'},{id:'armor',name:'Armadura'},{id:'shield',name:'Escudo'},{id:'kit',name:'Kit de primeiros socorros'}] as const
function Gear({item:x,i}:{item:Item,i:number}){
  const {sheet:s,update}=useSheet()
  const edit=(patch:Partial<Item>)=>{
    const items=replace(s.items,i,patch)
    if(patch.equipped&&(x.kind==='armor'||x.kind==='shield')){
      items.forEach((other,k)=>{if(k!==i&&other.kind===x.kind)items[k]={...other,equipped:false}})
    }
    update({items})
  }
  return <details ref={freshOpen(!x.name)}>
    <summary>{x.name||'Novo item'} × {x.quantity} {x.equipped&&'· Em uso'}</summary>
    <Field label="Nome" value={x.name} set={name=>edit({name})}/>
    <Select<Item['kind']> label="Tipo" options={kinds} value={x.kind} set={kind=>edit({kind,equipped:false})}/>
    <div className="se-grid">
      <Num min={1} label="Quantidade" value={x.quantity} set={quantity=>edit({quantity})}/>
      <Num optional decimal label="Espaços por un." value={x.spaces} set={v=>edit({spaces:Number.isNaN(v)?null:v})}/>
      <Check label={"Preparado: "+(x.name||"item novo")} checked={x.prepared} set={prepared=>edit({prepared})}>Preparado</Check>
      <Check label={"Equipado: "+(x.name||"item novo")} checked={x.equipped} set={equipped=>edit({equipped})}>Equipado</Check>
    </div>
    {x.kind==='weapon'&&<>
      <Field label="Categoria" value={x.category} set={category=>edit({category})}/>
      <Check checked={!!x.melee} set={melee=>edit({melee})}>Corpo a corpo · +{s.attributes[meleeAttribute(x)]} ao dano</Check>
      <div className="se-grid">
        <Select label="Perícia" placeholder="Escolher" options={skills} value={x.skill} set={skill=>edit({skill})}/>
        {x.melee
          // Corpo a corpo: o atributo vale para o teste e o dano. Um valor antigo diferente conta como Força.
          ?<Select label="Atributo" options={attributes.filter(a=>a.id==='forca'||a.id==='destreza')} value={meleeAttribute(x)} set={attribute=>edit({attribute})}/>
          :<Select label="Atributo" placeholder="Escolher" options={attributes} value={x.attribute} set={attribute=>edit({attribute})}/>}
        <Field label="Dano base" value={x.damage} set={damage=>edit({damage})}/>
        <Field label="Tipo de dano" value={x.damageType} set={damageType=>edit({damageType})}/>
        <Field label="Crítico" value={x.critical} set={critical=>edit({critical})}/>
        <Field label="Alcance" value={x.range} set={range=>edit({range})}/>
      </div>
    </>}
    {(x.kind==='armor'||x.kind==='shield')&&<>
      <div className="se-grid">
        <Num label="Bônus de Defesa" value={x.defense??0} set={defense=>edit({defense})}/>
        <Num label="Penalidade" value={x.penalty??0} set={penalty=>edit({penalty})}/>
      </div>
      <Select label="Aplicar penalidade em" placeholder="Sem alvo" options={targets} value={x.penaltyTarget} set={penaltyTarget=>edit({penaltyTarget})}/>
    </>}
    <Field label="Descrição" multi value={x.description} set={description=>edit({description})}/>
    <Delete name="item" run={()=>update({items:remove(s.items,i)})}/>
  </details>
}

function Money(){
  const {sheet:s,update,busy,readOnly,active}=useSheet()
  const [amount,setAmount]=useState(0)
  const [reason,setReason]=useState('')
  const [debit,setDebit]=useState(false)
  const next=Math.round((s.money+(debit?-amount:amount))*100)/100
  if(!active)return <Num label="Dinheiro inicial" decimal value={s.money} set={money=>update({money})}/>
  return <details><summary>Dinheiro · {s.money.toLocaleString('pt-BR')}</summary>
    {!readOnly&&<>
      <Num decimal label="Valor da movimentação" value={amount} set={setAmount}/>
      <Check checked={debit} set={setDebit}>Saída</Check>
      <Field label="Motivo" value={reason} set={setReason}/>
      <button className="se-btn" disabled={busy||!amount||next<0} onClick={()=>{
        update({money:next},(debit?'Saída':'Entrada')+' de '+amount+' · '+reason)
        setAmount(0);setReason('')
      }}>Confirmar saldo de {next}</button>
    </>}
  </details>
}

export function Inventory(){
  const {sheet:s,stats:c,update,readOnly}=useSheet()
  return <>
    <Panel name="Inventário">
      <div className="se-row"><h3>Carga {s.items.some(x=>x.spaces===null)?'parcial':''}</h3><b>{Number(c.load.toFixed(2))} / {s.capacity??'?'}</b></div>
      <Num label="Capacidade da mochila" decimal optional value={s.capacity} set={v=>update({capacity:Number.isNaN(v)?null:v})}/>
      {s.capacity!==null&&c.load>s.capacity&&<p className="se-alert">Carga acima do limite.</p>}
      {[true,false].map(flag=><div className="se-cluster" key={String(flag)}>
        <h3>{flag?'Preparados':'Carregados'} · {Number((flag?c.prepared:c.carried).toFixed(2))}</h3>
        {s.items.map((item,i)=>item.prepared===flag&&<Gear key={item.id} item={item} i={i}/>)}
        <Add name={flag?'Item preparado':'Item carregado'} run={()=>update({items:[...s.items,{id:uid(),name:'',kind:'item',description:'',quantity:1,spaces:null,prepared:flag,equipped:false}]})}/>
      </div>)}
      <Money/>
    </Panel>
    <Panel name="Implantes">
      {s.implants.map((x,i)=>{
        const edit=(p:Partial<typeof x>)=>update({implants:replace(s.implants,i,p)})
        return <details key={x.id} ref={freshOpen(!x.name)}>
          <summary>{x.name||'Novo implante'} {x.installed&&'· Instalado'}</summary>
          <Field label="Nome" value={x.name} set={name=>edit({name})}/>
          <Field label="Descrição e efeitos" multi value={x.description} set={description=>edit({description})}/>
          <Num label="Dias de implantação" value={x.days} set={days=>edit({days})}/>
          <Check label={"Cibernético: "+(x.name||"implante novo")} checked={x.cybernetic} set={cybernetic=>edit({cybernetic})}>Cibernético</Check>
          <Check label={"Instalado: "+(x.name||"implante novo")} checked={x.installed} set={installed=>edit({installed})}>Instalado</Check>
          <Delete name="implante" run={()=>update({implants:remove(s.implants,i)})}/>
        </details>
      })}
      <Add name="Implante" run={()=>update({implants:[...s.implants,{id:uid(),name:'',description:'',installed:true,cybernetic:false,days:0}]})}/>
    </Panel>
    <Panel name="Proficiências">
      {s.proficiencies.map((x,i)=><div className="se-row" key={i}><Field label={'Proficiência '+(i+1)} value={x} set={v=>update({proficiencies:s.proficiencies.map((p,k)=>i===k?v:p)})}/>
        {!readOnly&&<button className="se-link" aria-label={"Retirar proficiência "+(i+1)} onClick={()=>update({proficiencies:remove(s.proficiencies,i)})}>Retirar</button>}</div>)}
      <Add name="Proficiência" run={()=>update({proficiencies:[...s.proficiencies,'']})}/>
    </Panel>
  </>
}

export function Adjustments(){
  const {sheet:s,update}=useSheet()
  return <Panel name="Ajustes da mesa">
    <p>Quando faltar uma regra, informe o valor e o motivo. Somente ajustes justificados entram nos cálculos.</p>
    {s.adjustments.map((x,i)=>{
      const edit=(p:Partial<typeof x>)=>update({adjustments:replace(s.adjustments,i,p)})
      return <div key={i} className="se-cluster">
        <div className="se-grid">
          <Select label="Aplicar em" value={x.target} options={targets} set={target=>edit({target})}/>
          <Num label="Modificador" min={-999} value={x.value} set={value=>edit({value})}/>
        </div>
        <Field label="Motivo" value={x.reason} set={reason=>edit({reason})}/>
        <Delete name="ajuste" run={()=>update({adjustments:remove(s.adjustments,i)})}/>
      </div>
    })}
    <Add name="Ajuste" run={()=>update({adjustments:[...s.adjustments,{target:'defense',value:0,reason:''}]})}/>
  </Panel>
}

export function Conditions(){
  const {sheet:s,update,busy,readOnly}=useSheet()
  return <Panel name={'Condições · Rodada '+s.round}>
    {!readOnly&&<div className="se-grid">
      <button className="se-btn" disabled={busy} onClick={()=>update(advanceRound(s),'Avançar rodada')}>Nova rodada</button>
      <button className="se-btn" disabled={busy} onClick={()=>update(advanceScene(s),'Avançar cena')}>Nova cena</button>
    </div>}
    {s.conditions.map((x,i)=>{
      const edit=(p:Partial<Condition>)=>update({conditions:replace(s.conditions,i,p)})
      return <details key={x.id} ref={freshOpen(!x.name)}>
        <summary>{x.name||'Nova condição'} · {x.duration!=='manual'&&!x.remaining?'Encerrada':title(targets,x.target)+' '+signed(x.value)}</summary>
        <Field label="Condição" value={x.name} set={name=>edit({name})}/>
        <Field label="Origem" value={x.origin} set={origin=>edit({origin})}/>
        <Field label="Descrição" multi value={x.description} set={description=>edit({description})}/>
        <div className="se-grid">
          <Select label="Alvo" value={x.target} options={targets} placeholder="Só descrição" set={target=>edit({target})}/>
          <Num label="Modificador" min={-999} value={x.value} set={value=>edit({value})}/>
          <Select<Condition['duration']> label="Duração" value={x.duration} options={[{id:'round',name:'Rodadas'},{id:'scene',name:'Cenas'},{id:'manual',name:'Manual'}]} set={duration=>edit({duration})}/>
          {x.duration!=='manual'&&<Num label="Restantes" value={x.remaining} set={remaining=>edit({remaining})}/>}
        </div>
        <Delete name="condição" run={()=>update({conditions:remove(s.conditions,i)},'Encerrar '+x.name)}/>
      </details>
    })}
    <Add name="Condição" run={()=>update({conditions:[...s.conditions,{id:uid(),name:'',description:'',origin:'',duration:'round',remaining:1,target:'',value:0}]})}/>
  </Panel>
}
