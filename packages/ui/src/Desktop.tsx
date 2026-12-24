import { useContext, useEffect, useState } from 'react'
import { abilities, skills } from '@rpg/catalog'
import { creationIssues, gradeDice, grade, type Place } from '@rpg/rules'
import { useSheet, title, targets, signed, Panel, Note, Num } from './common'
import { Identity, Attributes, Wheel, PickSkills, PickAbilities } from './Character'
import { Draft, Editable, Pending } from './Panels'
import { Essence, Casting, ManifestationRows, pendingCast } from './Essence'
import { Inventory, Adjustments, Round } from './Inventory'
import { unarmed, useUnarmedDamage, useAdjust, adjustLabels, resourceNames, Roll, rollStart, pendingRoll, useSkillList, SkillRow, Defense, DefenseModifier, Learned, AbilityUse, AttackRoll, attackRollProps, damageText, type Resource, type RollState } from './Session'
import { Explanation, Review, useFormulas, type Total } from './SheetEditor'
import { KeptContext, useTable } from './kept'
import { useWide } from './layout'
import { useMesaHidden } from './mesa'
import { Icone, Pe, Pv, TrilhaSobrecarga } from './icones'
import { steps, tabs, tabIcons } from './sections'

type Props={tab:number,step:number,opened:boolean,fix:(place:Place)=>void,error:string}

// Onde cada pendência da criação se resolve.
const stepOf:Record<Place,number>={identity:0,attributes:1,aspects:1,skills:2,abilities:3,essence:4,effects:4,cards:4,items:5,proficiencies:5,adjustments:5}
const sectionLabels={attributes:'Atributos',aspects:'Aspectos',skills:'Perícias',abilities:'Habilidades'}
const storage='rpg:atalhos'

/** Ficha no computador: lateral fixa, conteúdo em colunas e a Mesa à direita. */
export function DesktopSheet({tab,step,opened,fix,error}:Props){
  const {sheet:s,active,readOnly,locked,extra,go,profile,notes}=useSheet()
  const {draft}=useContext(Draft)!
  const table=useTable()
  const wide=useWide()
  const [hidden,setHidden]=useMesaHidden()
  const [shortcuts,setShortcuts]=useState(()=>localStorage.getItem(storage)!=='nao')

  const sections=tabs.slice(0,notes?7:6)

  // Atalhos 1 a 7 e "/": desligados ao digitar, com diálogo aberto ou com tecla modificadora.
  useEffect(()=>{
    if(!shortcuts||!active)return
    const press=(e:KeyboardEvent)=>{
      if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
      const target=e.target as HTMLElement
      if(target.closest?.('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=true]'))return
      if(document.querySelector('dialog[open],[role=dialog]'))return
      const section=sections.findIndex((_,i)=>String(i+1)===e.key)
      if(section>=0){e.preventDefault();go(section)}
      else if(e.key==='/'){
        e.preventDefault();go(1)
        requestAnimationFrame(()=>document.getElementById('d-busca')?.focus())
      }
    }
    window.addEventListener('keydown',press)
    return ()=>window.removeEventListener('keydown',press)
  })

  // Na criação os valores ficam à direita; em telas menores, na lateral.
  // Fechada nas telas largas, a Mesa aparece só enquanto há ação, Compartilhar ou Histórico.
  const mesa=active?(wide&&!hidden)||(opened&&(!wide||!!table.action))||!!extra:(wide||!!extra)
  const toggle=()=>{
    if(!mesa&&wide){
      setHidden(false)
      requestAnimationFrame(()=>document.getElementById('d-fechar')?.focus())
    }else if(!mesa)table.open(table.action??'')
    else{table.close();if(wide)extra?.close()}
  }
  // Nas telas largas "Fechar Mesa" vale para as próximas visitas. O que não foi confirmado fica em espera.
  const dismiss=()=>{
    table.close()
    if(!wide)return
    setHidden(true)
    extra?.close()
    requestAnimationFrame(()=>document.querySelector<HTMLElement>('.d-abrir')?.focus())
  }
  return <div className={'se d-ficha'+(wide?(mesa?'':' d-sem-mesa'):' d-estreito')}>
    <aside className="d-lado" aria-label="Personagem">
      <div className="d-nome">
        <h1>{s.name||(active?'Personagem':'Novo personagem')}</h1>
        <span>{active?[s.rank||'Recruta','Nível 1',s.squad].filter(Boolean).join(' · '):'Criação · etapa '+(step+1)+' de 7'}</span>
      </div>
      {active&&<Vitals/>}
      {draft&&<p className="d-aviso" role="status"><b>Prévia da edição, não salva.</b> Salve ou cancele para registrar dano, PE, Sobrecarga, rolagem ou rodada.</p>}
      {active?<>
        <nav className="d-nav" aria-label="Seções da ficha">{sections.map((label,i)=>{
          return <button type="button" key={label} aria-current={i===tab?'page':undefined} aria-keyshortcuts={shortcuts?String(i+1):undefined} onClick={()=>go(i)}>
            <Icone nome={tabIcons[i]} tamanho={19}/>{label}{shortcuts&&<kbd aria-hidden="true">{i+1}</kbd>}
          </button>
        })}</nav>
        {(!wide||hidden)&&<button type="button" className="se-btn d-abrir" aria-expanded={mesa} onClick={toggle}>Mesa · Rodada {s.round}</button>}
        <label className="se-check d-atalhos"><input type="checkbox" checked={shortcuts} onChange={e=>{
          setShortcuts(e.target.checked)
          localStorage.setItem(storage,e.target.checked?'sim':'nao')
        }}/><span>Atalhos de teclado<small>1 a {sections.length} trocam de seção, / busca perícia</small></span></label>
      </>:<>
        <StepNav step={step}/>
        {!wide&&<Values step={step} first/>}
      </>}
    </aside>

    <div className="d-meio" role="region" aria-labelledby="d-titulo">
      {error&&<p role="alert" className="se-alert">{error}</p>}
      <h2 id="d-titulo" className="d-topo">{active?tabs[tab]:steps[step]}</h2>
      {active?<>{tab<5&&<fieldset disabled={!!locked} key={'tab'+tab}><div className="se-stack">
        <Pending fix={fix}/>
        {tab===0&&<Summary/>}
        {tab===1&&<Editable section="skills" edit={<PickSkills/>}><SkillGrid shortcuts={shortcuts}/></Editable>}
        {tab===2&&<Battle/>}
        {tab===3&&<Essence/>}
        {tab===4&&<div className="d-mochila"><Inventory/></div>}
      </div></fieldset>}
      {tab===5&&<div className="se-stack">
        <Pending fix={fix}/>
        <div className="d-grade d-perfil">
          <fieldset disabled={!!locked||readOnly}><Identity/></fieldset>
          <div className="d-col">{profile}</div>
        </div>
      </div>}
      {tab===6&&notes}
      </>:<>
        <fieldset disabled={!!locked} key={'step'+step}><div className={'se-stack d-passo d-passo-'+step}>
          {step===0&&<Identity/>}
          {step===1&&<><Attributes/><Wheel/></>}
          {step===2&&<PickSkills/>}
          {step===3&&<PickAbilities/>}
          {step===4&&<Essence/>}
          {step===5&&<><div className="d-col"><Inventory/></div><div className="d-col"><Panel name="Defesa"><DefenseModifier/></Panel><Adjustments/></div></>}
          {step===6&&<Review/>}
        </div></fieldset>
        {step===0&&<div className="d-passo-0 se-stack se-depois">{profile}</div>}
        <nav className="d-acoes" aria-label="Avançar e voltar">
          {step>0?<button className="se-btn" type="button" onClick={()=>go(step-1)}><Icone nome="chevron-esquerda" tamanho={18}/>{steps[step-1]}</button>:<span/>}
          {step<6&&<button className="se-btn se-primary" type="button" onClick={()=>go(step+1)}>Continuar para {steps[step+1]}<Icone nome="chevron-direita" tamanho={18}/></button>}
        </nav>
      </>}
    </div>

    {mesa&&<Mesa step={step} wide={wide} readOnly={readOnly} dismiss={dismiss}/>}
  </div>
}

function Vitals(){
  const {sheet:s,stats:c,readOnly,locked}=useSheet()
  const {draft}=useContext(Draft)!
  const adjust=useAdjust()
  const [explain,setExplain]=useState<Total|null>(null)
  const blocked=!!draft||!!locked
  const rows=[
    {id:'pv',label:'PV',value:s.pv,max:c.maxPv,minus:'Registrar dano',plus:'Registrar cura',art:<Pv atual={s.pv} maximo={c.maxPv} tamanho={24}/>},
    {id:'pe',label:'PE',value:s.pe,max:c.maxPe,minus:'Gastar PE',plus:'Recuperar PE',art:<Pe atual={s.pe} maximo={c.maxPe} tamanho={24}/>},
    {id:'overload',label:'Sobrecarga',value:s.overload,max:c.maxOverload,minus:'Reduzir Sobrecarga',plus:'Acumular Sobrecarga',art:<Icone nome="ico-sobrecarga" tamanho={22}/>},
    {id:'defense',label:'Defesa',value:c.defense,max:null,minus:'',plus:'',art:<Icone nome="ico-defesa" tamanho={22}/>},
  ] as const
  // O foco volta para a lateral quando o ajuste fecha.
  const back=(selector:string)=>requestAnimationFrame(()=>document.querySelector<HTMLElement>('.d-vitais '+selector)?.focus())
  return <div className="d-vitais">
    <span className="d-sr" aria-live="polite">{rows.map(x=>x.label+' '+x.value).join(', ')}</span>
    {rows.map(row=>{
      const form=!readOnly&&adjust.key===row.id?row.id as Resource:null
      const cancel=()=>{adjust.close();back('[data-abrir="'+row.id+(adjust.increase?'+':'-')+'"]')}
      return <div className={'d-vital'+(row.id==='overload'&&c.excess?' d-excesso':'')} data-recurso={row.id} key={row.id}>
        {row.art}
        <button type="button" className="d-valor" title="Ver como foi calculado" aria-expanded={explain===row.id} onClick={()=>setExplain(explain===row.id?null:row.id)}>
          <small>{row.label}</small> <b>{row.value}</b>{row.max!==null&&<i> / {row.max}</i>}
        </button>
        {row.minus&&!readOnly&&[false,true].map(up=><button key={String(up)} type="button" className="d-pm" data-abrir={row.id+(up?'+':'-')} disabled={blocked}
          aria-label={up?row.plus:row.minus} title={up?row.plus:row.minus} aria-expanded={!!form&&adjust.increase===up} onClick={()=>adjust.open(row.id as Resource,up)}>
          <Icone nome={up?'adicionar':'diminuir'} tamanho={16}/>
        </button>)}
        {row.id==='overload'&&<TrilhaSobrecarga atual={s.overload} limite={c.maxOverload} className="trilha-sobrecarga"/>}
        {form&&<form className="d-ajuste" noValidate key={form+adjust.increase} aria-label={'Alterar '+resourceNames[form]}
          onSubmit={e=>{e.preventDefault();adjust.confirm();back('[data-recurso="'+row.id+'"] .d-valor')}}
          onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}}}>
          <fieldset disabled={blocked}>
            <Num focus label={adjustLabels[form][adjust.increase?1:0]} value={adjust.value} set={adjust.setValue} min={1}/>
            <p aria-live="polite">{adjust.preview}</p>
            <div className="linha">
              <button type="button" className="se-btn" onClick={cancel}>Cancelar</button>
              <button type="submit" className="se-btn se-primary" disabled={!adjust.ready}>Confirmar</button>
            </div>
          </fieldset>
        </form>}
        {explain===row.id&&<Explanation id={row.id} total={row.max??row.value} close={()=>setExplain(null)}/>}
      </div>
    })}
    {s.pv===0&&<p className="se-alert">Condição crítica · 0 PV</p>}
    {c.excess>0&&<p className="se-alert">Sobrecarga {c.excess} acima do limite.</p>}
  </div>
}

function Summary(){
  return <div className="d-grade d-resumo">
    <div className="d-col"><Editable section="attributes" edit={<Attributes/>}><Attributes/></Editable></div>
    <div className="d-col"><Editable section="aspects" edit={<Wheel/>}><Wheel/></Editable></div>
    <div className="d-col"><Editable section="abilities" edit={<PickAbilities/>}><Learned/></Editable></div>
  </div>
}

function SkillGrid({shortcuts}:{shortcuts:boolean}){
  const {readOnly}=useSheet()
  const {query,setQuery,trained,setTrained,list}=useSkillList()
  const {action,open}=useTable()
  const kept=useContext(KeptContext).all
  const {sheet:s}=useSheet()
  return <Panel name="Perícias" variant="painel-lilas">
    <div className="d-filtro">
      <label className="se-field">Buscar perícia<input id="d-busca" type="search" placeholder={shortcuts?'Tecle / para buscar':''} value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label className="se-check"><input type="checkbox" checked={trained} onChange={e=>setTrained(e.target.checked)}/>Somente treinadas</label>
    </div>
    <div className="d-pericias">{list.map(x=>{
      const name='test:'+x.id, muted=grade(s,x.id)?'':' sem'
      return readOnly?<details key={x.id}><summary className={'pericia'+muted}><SkillRow id={x.id}/></summary><p>{x.description}</p></details>
        :<button type="button" key={x.id} className={'pericia'+muted+(pendingRoll(kept[name])?' pendente':'')} title={x.description} aria-pressed={action===name} onClick={()=>open(name)}>
          <SkillRow id={x.id}/>{pendingRoll(kept[name])&&<span className="d-sr">Rolagem em andamento</span>}
        </button>
    })}</div>
    {!list.length&&<p>Nenhuma perícia encontrada.</p>}
  </Panel>
}

function Battle(){
  const {sheet:s,stats:c,readOnly}=useSheet()
  const {action,open}=useTable()
  const {all,set}=useContext(KeptContext)
  const damage=useUnarmedDamage()
  // "Rolar" da defesa ativa já abre com a opção marcada, sem apagar dados rolados antes.
  const react=(id:string)=>{
    if(!pendingRoll(all['test:'+id]))set('test:'+id,previous=>{
      const state=(previous as RollState|undefined)??rollStart(id)
      return {...state,opts:{...state.opts,activeDefense:true}}
    })
    open('test:'+id)
  }
  return <div className="d-grade d-combate">
    <div className="d-col">
      <Panel name="Ataques">
        {!c.attacks.length&&<p>Equipe uma arma na mochila para vê-la aqui.</p>}
        <ul className="d-linhas"><li className={action===unarmed.roll.name?'aberta':''}>
          <div><b>{unarmed.name}</b><small>{damage}{pendingRoll(all[unarmed.roll.name])&&<em className="d-pendente">Em andamento</em>}</small></div>
          {!readOnly&&<button type="button" className="se-btn" aria-label="Atacar com ataque desarmado" aria-pressed={action===unarmed.roll.name} onClick={()=>open(unarmed.roll.name)}>Atacar</button>}
        </li>{c.attacks.map(x=>{
          const name='attack:'+x.id
          return <li key={x.id} className={action===name?'aberta':''}>
            <div><b>{x.name} · {damageText(x)}</b><small>{[x.damageType,'Crítico '+(x.critical||'—'),'Alcance '+(x.range||'—')].filter(Boolean).join(' · ')}{pendingRoll(all[name])&&<em className="d-pendente">Em andamento</em>}</small></div>
            {!readOnly&&<button type="button" className="se-btn" aria-label={'Atacar com '+x.name} aria-pressed={action===name} onClick={()=>open(name)}>Atacar</button>}
          </li>
        })}</ul>
      </Panel>
      <Panel name="Manifestações" variant="painel-lilas">
        {s.manifestations.length?<ManifestationRows/>:<p>Nenhuma manifestação. Monte uma na seção Essência.</p>}
      </Panel>
    </div>
    <div className="d-col">
      <Defense/>
      <Panel name="Defesa ativa">
        <ul className="d-linhas">{[['reflexos','para esquivar'],['resistencia','para bloquear']].map(([id,use])=>{
          const level=grade(s,id), dice=gradeDice(level).filter(Boolean).map(d=>'d'+d).join(' + ')
          return <li key={id} className={action==='test:'+id?'aberta':''}>
            <div><b>{title(skills,id)}</b><small>{dice||'Sem treino'} · grau {level} · {use}{pendingRoll(all['test:'+id])&&<em className="d-pendente">Em andamento</em>}</small></div>
            {!readOnly&&<button type="button" className="se-btn" aria-label={'Rolar '+title(skills,id)} aria-pressed={action==='test:'+id} onClick={()=>react(id)}>Rolar</button>}
          </li>
        })}</ul>
      </Panel>
    </div>
    <div className="d-col"><Adjustments compact/></div>
  </div>
}

function StepNav({step}:{step:number}){
  const {sheet:s,go}=useSheet()
  const issues=creationIssues(s)
  return <nav className="d-nav" aria-label="Etapas de criação">{steps.map((name,i)=>{
    const missing=i<6?issues.filter(x=>stepOf[x.place]===i).length:0
    return <button type="button" key={name} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>
      <span className="d-numero">{i+1}</span> <span>{name}</span>
      {missing>0?<span className="d-extra falta"> falta {missing}</span>:i<5&&<span className="d-extra"><Icone nome="confirmado" tamanho={16}/><span className="d-sr"> completa</span></span>}
    </button>
  })}</nav>
}

/** Valores derivados e o que falta na etapa atual. */
function Values({step,first=false}:{step:number,first?:boolean}){
  const {sheet:s,stats:c}=useSheet()
  const rows=useFormulas()
  const issues=creationIssues(s).filter(x=>step===6||stepOf[x.place]===step)
  // Na lateral estreita o que falta vem antes das fórmulas, para não sumir abaixo da tela.
  const missing=<>
    <h2>Falta nesta etapa</h2>
    {issues.length?<ul className="d-falta">{issues.map(x=><li key={x.message}>{x.message}</li>)}</ul>:<p>Nada pendente.</p>}
  </>
  return <section className="d-valores" aria-label="Valores da ficha">
    {first&&missing}
    <h2>Valores da ficha</h2>
    <dl className="d-conta" aria-live="polite">{rows.map(x=><div key={x.id} data-valor={x.id}>
      <dt><span>{x.label}</span> <span>{x.total}</span></dt><dd>{x.text}</dd>
    </div>)}</dl>
    <details><summary>Parcelas de cada total</summary>
      {c.parts.map((p,i)=><div className="se-row d-parte" key={i}><span>{title(targets,p.target)} · {p.name}{p.page>0?' · p. '+p.page:''}</span><b>{signed(p.value)}</b></div>)}
    </details>
    <Note notes={c.warnings}/>
    {!first&&missing}
  </section>
}

/** Título e conteúdo da ação aberta, a partir do seu identificador. */
function useAction(){
  const {sheet:s,stats:c,readOnly}=useSheet()
  const {action}=useTable()
  const damage=useUnarmedDamage()
  if(!action||readOnly)return null
  const [kind,id,extra]=action.split(':')
  if(kind==='test'){
    const skill=skills.find(x=>x.id===id)
    return skill?{title:skill.name,body:<Roll key={action} id={id} name={action}/>}:null
  }
  if(action===unarmed.roll.name)return {title:unarmed.name,body:<div key={action}><p>{damage}</p><Roll {...unarmed.roll}/></div>}
  if(kind==='attack'){
    const x=c.attacks.find(x=>x.id===id)
    return x?{title:x.name,body:<div key={action}>{x.melee&&<AttackRoll id={x.id}/>}<Roll {...attackRollProps(x)}/></div>}:null
  }
  if(kind==='cast'){
    const tech=s.manifestations.find(x=>x.id===id)
    return tech?{title:'Conjurar '+(tech.name||'manifestação'),body:<Casting key={action} tech={tech}/>}:null
  }
  if(kind==='ability'&&s.abilities[Number(id)]?.id===extra)return {title:title(abilities,extra),body:<AbilityUse key={action} id={extra} name={action}/>}
  return null
}

/** Rótulo de uma rolagem ou conjuração deixada em espera. */
function usePending(){
  const {sheet:s,stats:c,readOnly}=useSheet()
  const {action}=useTable()
  const all=useContext(KeptContext).all
  if(readOnly)return []
  return Object.entries(all).flatMap(([key,state])=>{
    const [kind,id]=key.split(':')
    if(key===action)return []
    const label=kind==='test'&&pendingRoll(state)?title(skills,id)
      :kind==='attack'&&pendingRoll(state)?(key===unarmed.roll.name?unarmed.name:c.attacks.find(x=>x.id===id)?.name)
      :kind==='cast'&&pendingCast(state)?s.manifestations.find(x=>x.id===id)?.name:undefined
    return label?[{key,label}]:[]
  })
}

function Mesa({step,wide,readOnly,dismiss}:{step:number,wide:boolean,readOnly:boolean,dismiss:()=>void}){
  const {active,busy,locked,undoReady,onUndo,log,extra,quickNotes}=useSheet()
  const {draft}=useContext(Draft)!
  const {open,close}=useTable()
  const current=useAction()
  const pending=usePending()
  // Por cima do conteúdo, Esc fecha de qualquer lugar; fixa, só com o foco dentro dela.
  useEffect(()=>{
    const press=(e:KeyboardEvent)=>{
      if(e.key!=='Escape'||e.defaultPrevented)return
      if(!wide||(e.target as HTMLElement).closest?.('.d-mesa')){e.preventDefault();close()}
    }
    window.addEventListener('keydown',press)
    return ()=>window.removeEventListener('keydown',press)
  })
  const fromExtra=extra?.title
  useEffect(()=>{if(fromExtra)document.querySelector('.d-mesa')?.scrollTo({top:0})},[fromExtra])
  // Abaixo de 1280 px o foco entra na Mesa quando ela abre pelo botão.
  useEffect(()=>{if(!wide&&!current)document.getElementById('d-fechar')?.focus()},[])
  const time=(iso:string)=>{
    const date=new Date(iso)
    const today=date.toDateString()===new Date().toDateString()
    return date.toLocaleString('pt-BR',today?{hour:'2-digit',minute:'2-digit'}:{day:'2-digit',month:'2-digit'})
  }
  return <aside className="d-mesa" role={wide?undefined:'dialog'} aria-label={active?'Mesa':'Valores da ficha'}>
    {(!wide||active)&&<button type="button" id="d-fechar" className="se-link d-fechar" onClick={dismiss}><Icone nome="fechar" tamanho={15}/>Fechar Mesa</button>}
    {extra&&<section className="bloco" aria-label={extra.title}>
      <div className="d-cabeca"><h2>{extra.title}</h2><button type="button" className="se-link" aria-label={'Fechar '+extra.title} onClick={extra.close}><Icone nome="fechar" tamanho={15}/>Fechar</button></div>
      {extra.content}
    </section>}
    {active?<>
      {current&&<section className="bloco" aria-label="Ação em andamento">
        <div className="d-cabeca"><h2 id="d-acao" tabIndex={-1}>{current.title}</h2>{wide&&<button type="button" className="se-link" onClick={close}><Icone nome="fechar" tamanho={15}/>Fechar</button>}</div>
        {draft&&<p className="d-aviso">Salve ou cancele a edição de {sectionLabels[draft]} para continuar.</p>}
        <fieldset disabled={!!draft||!!locked}>{current.body}</fieldset>
      </section>}
      {pending.length>0&&<section className="bloco d-espera" aria-label="Em espera">
        <b>Em espera, sem confirmar</b>
        {pending.map(x=><button type="button" key={x.key} className="se-link" onClick={()=>open(x.key)}>Retomar {x.label}</button>)}
      </section>}
      <Round locked={!!draft||!!locked}/>
      {log&&<section className="bloco" aria-label="Últimas ações">
        <div className="d-cabeca"><h2>Últimas ações</h2>
          {!readOnly&&<button type="button" className="se-link" aria-label="Desfazer última ação" disabled={busy||undoReady===false||!!draft} onClick={onUndo}><Icone nome="desfazer" tamanho={15}/>Desfazer</button>}
        </div>
        {extra?.title!=='Histórico'&&<ul className="d-log">{log.slice(0,6).map(x=><li key={x.id}><span>{x.action}</span><small><time dateTime={x.createdAt}>{time(x.createdAt)}</time></small></li>)}</ul>}
        {!log.length&&<p>Nenhuma ação registrada.</p>}
      </section>}
      {quickNotes}
    </>:wide&&<Values step={step}/>}
  </aside>
}
