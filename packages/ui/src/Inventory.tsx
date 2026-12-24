import { useState } from 'react'
import { useKept } from './kept'
import { attributes, proficiencies, skills, type ProficiencyId } from '@rpg/catalog'
import { advanceRound, advanceScene, lacksProficiency, meleeAttribute } from '@rpg/rules'
import type { Item, Condition } from '@rpg/schemas'
import { Icone } from './icones'
import { freshOpen, Panel, Check, Num, Field, Add, Delete, Select, useSheet, replace, remove, toggle, targets, uid, signed, title } from './common'

const kinds=[{id:'item',name:'Item'},{id:'weapon',name:'Arma'},{id:'armor',name:'Armadura'},{id:'shield',name:'Escudo'},{id:'kit',name:'Kit de primeiros socorros'}] as const
// Q71: Proteção 1 cobre armaduras leves e escudos; Proteção 2, só armaduras pesadas.
const categories:Record<Item['kind'],ProficiencyId[]>={
  weapon:['brancas','disparo','fogo','ciberneticos','essencia'],armor:['protecao-1','protecao-2'],shield:['protecao-1'],
  item:['ciberneticos','essencia'],kit:['ciberneticos','essencia'],
}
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
    <Select<Item['kind']> label="Tipo" options={kinds} value={x.kind} set={kind=>edit({kind,equipped:false,proficiency:''})}/>
    <div className="se-grid">
      <Num min={1} label="Quantidade" value={x.quantity} set={quantity=>edit({quantity})}/>
      <Num optional decimal label="Espaços por un." value={x.spaces} set={v=>edit({spaces:Number.isNaN(v)?null:v})}/>
      <Check label={"Preparado: "+(x.name||"item novo")} checked={x.prepared} set={prepared=>edit({prepared})}>Preparado</Check>
      <Check label={"Equipado: "+(x.name||"item novo")} checked={x.equipped} set={equipped=>edit({equipped})}>Equipado</Check>
    </div>
    <Select<ProficiencyId|''> label="Categoria de proficiência" placeholder="Sem categoria" options={proficiencies.filter(p=>categories[x.kind].includes(p.id))} value={x.proficiency} set={proficiency=>edit({proficiency})}/>
    {lacksProficiency(s,x)&&<p className="se-alert">Sem proficiência em {title(proficiencies,x.proficiency!)}. O uso é mais difícil; o mestre define quanto.</p>}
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
  const [form,setForm]=useKept('money',{amount:0,reason:'',debit:false})
  const {amount,reason,debit}=form
  const set=(patch:Partial<typeof form>)=>setForm(previous=>({...previous,...patch}))
  const [start]=useState(!!amount||!!reason)
  const next=Math.round((s.money+(debit?-amount:amount))*100)/100
  if(!active)return <Num label="Dinheiro inicial" decimal value={s.money} set={money=>update({money})}/>
  return <details ref={freshOpen(start)}><summary>Dinheiro · {s.money.toLocaleString('pt-BR')}</summary>
    {!readOnly&&<>
      <Num decimal label="Valor da movimentação" value={amount} set={amount=>set({amount})}/>
      <Check checked={debit} set={debit=>set({debit})}>Saída</Check>
      <Field label="Motivo" value={reason} set={reason=>set({reason})}/>
      <button className="se-btn" disabled={busy||!amount||next<0} onClick={()=>{
        update({money:next},(debit?'Saída':'Entrada')+' de '+amount+' · '+reason)
        set({amount:0,reason:''})
      }}>Confirmar saldo de {next}</button>
    </>}
  </details>
}

export function Proficiencies({creating}:{creating:boolean}){
  const {sheet:s,update,readOnly}=useSheet()
  const trained=s.trained??[]
  return <Panel name="Proficiências">
    <p>{creating?'Escolha 2.':'Marque outra quando o mestre conceder.'}</p>
    {proficiencies.map(p=>{
      const marked=trained.includes(p.id)
      return <Check key={p.id} checked={marked} disabled={creating&&!marked&&trained.length>=2} set={()=>update({trained:toggle(trained,p.id) as ProficiencyId[]})}>{p.name}</Check>
    })}
    <h3>Outras</h3>
    {s.proficiencies.map((x,i)=><div className="se-row" key={i}><Field label={'Proficiência '+(i+1)} value={x} set={v=>update({proficiencies:s.proficiencies.map((p,k)=>i===k?v:p)})}/>
      {!readOnly&&<button className="se-link" aria-label={"Retirar proficiência "+(i+1)} onClick={()=>update({proficiencies:remove(s.proficiencies,i)})}>Retirar</button>}</div>)}
    <Add name="Proficiência" run={()=>update({proficiencies:[...s.proficiencies,'']})}/>
  </Panel>
}

export function Inventory(){
  const {sheet:s,stats:c,update,active}=useSheet()
  return <>
    <Panel name="Inventário">
      <div className="se-row"><h3>Carga {s.items.some(x=>x.spaces===null)?'parcial':''}</h3><b>{Number(c.load.toFixed(2))} / {s.capacity??'?'}</b></div>
      <Num label="Capacidade da mochila" decimal optional value={s.capacity} set={v=>update({capacity:Number.isNaN(v)?null:v})}/>
      {s.capacity!==null&&c.load>s.capacity&&<p className="se-alert">Carga acima do limite.</p>}
      <div className="se-bags">{[true,false].map(flag=><div className="se-cluster" key={String(flag)}>
        <h3>{flag?'Preparados':'Carregados'} · {Number((flag?c.prepared:c.carried).toFixed(2))}</h3>
        {s.items.map((item,i)=>item.prepared===flag&&<Gear key={item.id} item={item} i={i}/>)}
        <Add name={flag?'Item preparado':'Item carregado'} run={()=>update({items:[...s.items,{id:uid(),name:'',kind:'item',description:'',quantity:1,spaces:null,prepared:flag,equipped:false}]})}/>
      </div>)}</div>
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
    <Proficiencies creating={!active}/>
  </>
}

export function Adjustments({compact=false}:{compact?:boolean}){
  const {sheet:s,update,readOnly}=useSheet()
  return <Panel name="Ajustes da mesa">
    <p>Quando faltar uma regra, informe o valor e o motivo. Somente ajustes justificados entram nos cálculos.</p>
    {s.adjustments.map((x,i)=>{
      const edit=(p:Partial<typeof x>)=>update({adjustments:replace(s.adjustments,i,p)})
      const fields=<>
        <div className="se-grid">
          <Select label="Aplicar em" value={x.target} options={targets} set={target=>edit({target})}/>
          <Num label="Modificador" min={-999} value={x.value} set={value=>edit({value})}/>
        </div>
        <Field label="Motivo" value={x.reason} set={reason=>edit({reason})}/>
        <Delete name="ajuste" run={()=>update({adjustments:remove(s.adjustments,i)})}/>
      </>
      // Compacto: uma linha por ajuste, com os campos ao abrir.
      return compact?<details key={i} ref={freshOpen(!x.reason)}>
        <summary>{title(targets,x.target)} {signed(x.value)}<small>{x.reason||'Sem motivo'}{!readOnly&&' · Alterar'}</small></summary>
        {fields}
      </details>:<div key={i} className="se-cluster">{fields}</div>
    })}
    <Add name="Ajuste" run={()=>update({adjustments:[...s.adjustments,{target:'defense',value:0,reason:''}]})}/>
  </Panel>
}

const addCondition=(conditions:Condition[]):Condition[]=>[...conditions,{id:uid(),name:'',description:'',origin:'',duration:'round',remaining:1,target:'',value:0}]
/** Quanto falta para a condição acabar, como mostrado na Mesa. */
const lasting=(x:Condition)=>{
  if(x.duration==='manual')return 'manual'
  if(!x.remaining)return 'encerrada'
  const one=x.duration==='round'?'rodada':'cena'
  return x.remaining+' '+one+(x.remaining===1?'':'s')
}

function ConditionItem({item:x,i,brief=false}:{item:Condition,i:number,brief?:boolean}){
  const {sheet:s,update}=useSheet()
  const edit=(p:Partial<Condition>)=>update({conditions:replace(s.conditions,i,p)})
  const effect=x.duration!=='manual'&&!x.remaining?'Encerrada':title(targets,x.target)+' '+signed(x.value)
  return <details ref={freshOpen(!x.name)}>
    <summary>{x.name||'Nova condição'} · {effect}{brief&&<small>{lasting(x)}</small>}</summary>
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
}

export function Conditions(){
  const {sheet:s,update,busy,readOnly}=useSheet()
  return <Panel name={'Condições · Rodada '+s.round}>
    {!readOnly&&<div className="se-grid">
      <button className="se-btn" disabled={busy} onClick={()=>update(advanceRound(s),'Avançar rodada')}>Nova rodada</button>
      <button className="se-btn" disabled={busy} onClick={()=>update(advanceScene(s),'Avançar cena')}>Nova cena</button>
    </div>}
    {s.conditions.map((x,i)=><ConditionItem key={x.id} item={x} i={i}/>)}
    <Add name="Condição" run={()=>update({conditions:addCondition(s.conditions)})}/>
  </Panel>
}

/** Rodada e condições na Mesa do computador, visíveis em qualquer seção. */
export function Round({locked}:{locked:boolean}){
  const {sheet:s,update,busy,readOnly}=useSheet()
  return <section className="bloco" aria-label="Rodada e condições">
    <div className="d-cabeca">
      <h2 aria-live="polite">Rodada {s.round}</h2>
      {!readOnly&&<button type="button" className="se-btn" disabled={busy||locked} onClick={()=>update(advanceRound(s),'Avançar rodada')}>Nova rodada</button>}
    </div>
    <fieldset disabled={locked}>
      {s.conditions.map((x,i)=><ConditionItem key={x.id} item={x} i={i} brief/>)}
      {!s.conditions.length&&<p className="se-muted">Nenhuma condição.</p>}
      {!readOnly&&<div className="d-dupla">
        <button type="button" className="se-link" onClick={()=>update({conditions:addCondition(s.conditions)})}><Icone nome="adicionar" tamanho={15}/>Condição</button>
        <button type="button" className="se-link" disabled={busy} onClick={()=>update(advanceScene(s),'Avançar cena')}>Nova cena</button>
      </div>}
    </fieldset>
  </section>
}
