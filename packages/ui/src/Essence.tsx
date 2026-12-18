import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { suits, forms, effects, times, ranges } from '@rpg/catalog'
import type { Sheet, Manifestation } from '@rpg/schemas'
import { applyResources, castCost } from '@rpg/rules'
import { freshOpen, useSheet, Panel, Select, Field, Check, Num, Add, Delete, Note, remove, replace, toggle, signed, title, uid } from './common'

const suitArt=['espadas','ouros','paus','copas']

function Casting({tech:t}:{tech:Manifestation}){
  const {sheet:s,update,busy}=useSheet()
  const [cards,setCards]=useState<string[]>([])
  const [awake,setAwake]=useState(false)
  const [outcome,setOutcome]=useState('Sucesso')
  const cost=castCost(s,t,cards,awake)
  const interrupted=outcome==='Interrupção'
  const debit=cost.total===null?null:interrupted?Math.ceil(cost.total/2):cost.total
  const ready=debit!==null&&cost.total!==null&&cost.total<=s.pe&&!cost.errors.length
  const confirm=()=>{
    if(!ready||busy)return
    const delta=applyResources(s,{pe:-debit,overload:cost.overload})
    update(delta,'Conjurar '+t.name+' · '+outcome+' · −'+debit+' PE',{id:t.id,cardIds:cards,awaken:awake,interrupted})
    setCards([]);setAwake(false);setOutcome('Sucesso')
  }
  return <div className="se-focus">
    <h3>Conjurar {t.name}</h3>
    {s.cards.map(x=><Check key={x.id} checked={cards.includes(x.id)} set={()=>setCards(toggle(cards,x.id))}>{x.name} · {x.cost??'?'} PE{x.carried?'':' · Fora do baralho'}</Check>)}
    {s.abilities.some(x=>x.id==='despertar-simples')&&<Check checked={awake} set={setAwake}>Despertar Simples</Check>}
    <p>Cartas {signed(cost.cardCost)} · Custo total {cost.total??'?'} PE{cost.dt!==null?' · DT '+cost.dt:''}</p>
    <p>{t.resolution==='passive'?'Superar ou alcançar a DT.':t.resolution==='direct'?'O alvo resiste se superar sua Conjuração.':'Supere a Defesa do alvo.'}</p>
    <Select label="Resolução da conjuração" options={['Sucesso','Falha','Interrupção'].map(id=>({id,name:id}))} value={outcome} set={setOutcome}/>
    <Note notes={cost.errors}/>
    {cost.total!==null&&cost.total>s.pe&&<p className="se-alert">PE insuficientes para conjurar.</p>}
    {debit!==null&&<p>PE {s.pe} → {s.pe-debit} · Sobrecarga {s.overload} → {s.overload+cost.overload}</p>}
    <button className="se-btn se-primary" disabled={!ready||busy} onClick={confirm}>Confirmar conjuração</button>
  </div>
}

function Technique({tech:t,i}:{tech:Manifestation,i:number}){
  const {sheet:s,update,active,readOnly}=useSheet()
  const [cast,setCast]=useState(false)
  const edit=(patch:Partial<Manifestation>)=>update({manifestations:replace(s.manifestations,i,patch)})
  const c=castCost(s,t)
  return <details ref={freshOpen(!t.name)} className="se-detail">
    <summary>{t.name||'Nova manifestação'} · {c.total??'?'} PE</summary>
    <Field label="Manifestação" value={t.name} set={name=>edit({name})}/>
    <Field label="Descrição" multi value={t.description} set={description=>edit({description})}/>
    <Select label="Forma de manifestação" options={forms.filter(f=>s.essence.forms.includes(f.id)||t.form===f.id)} placeholder="Escolha uma forma conhecida" value={t.form} set={form=>edit({form})}/>
    {t.effects.map((id,j)=><div className="se-row" key={j}><span>{j===0?'Principal':'Adicional'} · {title(effects,id)}</span>{!readOnly&&<button className="se-link" aria-label={"Retirar efeito "+title(effects,id)} onClick={()=>edit({effects:remove(t.effects,j)})}>Retirar</button>}</div>)}
    {t.effects.length<3&&!readOnly&&<Select label={'Efeitos · '+t.effects.length+' / 3'} options={effects.filter(e=>s.essence.effects.includes(e.id)&&(!t.effects.includes(e.id)||!e.replication.toLowerCase().includes('não se aplica')))} placeholder="Adicionar efeito conhecido" value="" set={id=>{if(id)edit({effects:[...t.effects,id]})}}/>}
    <div className="se-grid">
      <Select label="Tempo" options={times} value={t.time} set={time=>edit({time})}/>
      <Select label="Alcance" options={ranges} value={t.range} set={range=>edit({range})}/>
      <Field label="Dano" value={t.damage} set={damage=>edit({damage})}/>
      <Select<Manifestation['resolution']> label="Resolução" options={[{id:'passive',name:'Passiva'},{id:'trajectory',name:'Trajetória'},{id:'direct',name:'Direta'}]} value={t.resolution} set={resolution=>edit({resolution})}/>
    </div>
    <Check checked={t.complex} set={complex=>edit({complex})}>Técnica complexa</Check>
    <Num label="Subtotal de efeitos, incluindo 1 PE inicial" optional min={1} value={t.subtotal} set={v=>edit({subtotal:Number.isNaN(v)?null:v})}/>
    <Field label="Justificativa do custo informado" value={t.reason} set={reason=>edit({reason})}/>
    <p>Custo: efeitos {t.subtotal??'pendente'} · tempo {signed(c.time)} · alcance {signed(c.range)} · total {c.total??'pendente'} PE{c.dt!==null?' · DT '+c.dt:''}</p>
    <Note notes={c.errors}/>
    {active&&!readOnly&&<><button className="se-btn" onClick={()=>setCast(!cast)}><Sparkles size={16}/>{cast?'Cancelar':'Conjurar'}</button>{cast&&<Casting tech={t}/>}</>}
    <Delete name="manifestação" run={()=>update({manifestations:remove(s.manifestations,i)})}/>
  </details>
}

export function Essence(){
  const {sheet:s,update,stats,active}=useSheet()
  const e=s.essence
  const edit=(patch:Partial<Sheet['essence']>)=>update({essence:{...e,...patch}})
  const techniques=<Panel name="Manifestações" variant="painel-lilas">
    {s.manifestations.map((t,i)=><Technique key={t.id} tech={t} i={i}/>)}
    {(!e.forms.length||!e.effects.length)&&<p>Indique as formas e efeitos conhecidos na seção Essência para montar uma técnica.</p>}
    <Add name="Nova manifestação" run={()=>update({manifestations:[...s.manifestations,{id:uid(),name:'',description:'',form:e.forms[0]??'',effects:e.effects.slice(0,1),time:'padrao',range:'curto',resolution:'direct',complex:false,subtotal:null,reason:'',damage:''}]})}/>
  </Panel>
  return <>
    {active&&techniques}
    <Panel name="Essência">
      <Field label="Elemento ou conceito" value={e.concept} set={concept=>edit({concept})} hint="Ex. Vibração"/>
      <Field label="Forma primária" value={e.primaryForm} set={primaryForm=>edit({primaryForm})} hint="Ex. Ondas"/>
      <Field label="Efeito primário" value={e.primaryEffect} set={primaryEffect=>edit({primaryEffect})} hint="Ex. Dano"/>
      <Field label="Descrição" value={e.description} multi set={description=>edit({description})}/>
      <details><summary>Formas conhecidas · {e.forms.length}</summary>{forms.map(f=><Check key={f.id} checked={e.forms.includes(f.id)} set={()=>edit({forms:toggle(e.forms,f.id)})}>{f.name}</Check>)}</details>
      <details><summary>Efeitos conhecidos · {e.effects.length}</summary>{effects.map(x=><div key={x.id}>
        <Check checked={e.effects.includes(x.id)} set={()=>edit({effects:toggle(e.effects,x.id)})}>{x.name}</Check>
        <small>{x.description} Replicação · {x.replication}</small>
      </div>)}</details>
    </Panel>
    <Panel name="Cartas de Modificação">
      <p>{s.cards.filter(x=>x.known).length}/{stats.maxCards} conhecidas · {s.cards.filter(x=>x.carried).length}/{stats.maxCarried} transportadas</p>
      {suits.map((suit,i)=><div key={suit.id} className="se-cluster">
        <div className="carta"><img src={'/design/assets/'+suitArt[i]+'.png'} alt={suitArt[i]}/><div>
          <h3><img className="rotulo-original" src={'/design/rotulos/'+suit.id+'.svg'} alt={suit.name}/></h3>
          <Check label={"Naipe conhecido: "+suit.name} checked={e.suits.includes(suit.id)} set={()=>edit({suits:toggle(e.suits,suit.id)})}>Naipe conhecido</Check>
        </div></div>
        {s.cards.map((card,j)=>{
          if(card.suit!==suit.id)return null
          const patch=(p:Partial<typeof card>)=>update({cards:replace(s.cards,j,p)})
          return <details key={card.id} ref={freshOpen(!card.name)}>
            <summary>{card.name||'Nova carta'} · {card.cost??'?'} PE</summary>
            <Field label="Nome da carta" value={card.name} set={name=>patch({name})}/>
            <Field label="Descrição" multi value={card.description} set={description=>patch({description})}/>
            <Num label="Custo em PE" optional value={card.cost} set={v=>patch({cost:Number.isNaN(v)?null:v})}/>
            <Field label="Origem do custo" value={card.reason} set={reason=>patch({reason})}/>
            <div className="se-grid">
              <Check label={"Conhecida: "+(card.name||"carta nova")} checked={card.known} set={known=>patch({known})}>Conhecida</Check>
              <Check label={"Transportada: "+(card.name||"carta nova")} checked={card.carried} set={carried=>patch({carried})}>Transportada</Check>
            </div>
            <Delete name="carta" run={()=>update({cards:remove(s.cards,j)})}/>
          </details>
        })}
        <Add name={'Carta de '+suit.name} run={()=>update({cards:[...s.cards,{id:uid(),name:'',description:'',suit:suit.id,cost:null,known:true,carried:true}]})}/>
      </div>)}
    </Panel>
    {!active&&techniques}
  </>
}

