import {createContext, useContext, useState, type ReactNode} from 'react'
import { Icone } from './icones'
import type { Sheet } from '@rpg/schemas'
import { calculate, type Section } from '@rpg/rules'
import { skills } from '@rpg/catalog'
import { useDesktop } from './layout'

export type EditorProps = {
  sheet: Sheet
  active: boolean
  editing?: boolean
  readOnly: boolean
  busy: boolean
  // Uma ação está sendo gravada: os campos ficam bloqueados, mas os painéis continuam montados.
  locked?: boolean
  // O histórico carregado corresponde à revisão atual; sem isso não se sabe qual é a última ação.
  undoReady?: boolean
  // Devolve false quando a mudança não pôde entrar na fila de salvamento.
  onChange: (sheet: Sheet, action?:string,cast?:{id:string,cardIds:string[],awaken:boolean,interrupted:boolean},section?:Section) => boolean|void
  // Há um painel em edição (`open`) e ele tem mudanças não salvas (`dirty`).
  onDraft?: (open:boolean,dirty:boolean) => void
  onComplete: () => void
  onUndo: () => void
  // Histórico recente, do mais novo ao mais antigo. A leitura compartilhada não o recebe.
  log?: {id:string,action:string,createdAt:string}[]
  // Compartilhar ou Histórico, abertos pela barra do computador dentro da coluna da direita.
  extra?: {title:string,content:ReactNode,close:()=>void}
  // Perfil e Anotações chegam prontos de quem tem acesso à rede. Sem `notes`, a aba não aparece.
  profile?: ReactNode
  notes?: ReactNode
  /** Campo de anotação rápida da Mesa, no computador. */
  quickNotes?: ReactNode
}
type State = EditorProps & {
  stats: ReturnType<typeof calculate>
  update: (patch:Partial<Sheet>, action?:string,cast?:{id:string,cardIds:string[],awaken:boolean,interrupted:boolean}) => void
  go: (step:number) => void
}
export const Store = createContext<State|null>(null)
export const useSheet = () => useContext(Store)!
export type Option = {id: string, name: string}
export function title(opts: readonly Option[], id:string){return opts.find(o=>o.id===id)?.name ?? id}
// Abre o cartão apenas na criação do item; depois o jogador controla a abertura.
export const freshOpen=(fresh:boolean)=>(el:HTMLDetailsElement|null)=>{if(el&&!el.dataset.init){el.dataset.init="1";if(fresh)el.open=true}}
export function toggle(ids:string[],id:string){return ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]}
export function replace<T>(items:T[],i:number,value:Partial<T>){return items.map((item,k)=>k===i?{...item,...value}:item)}
export function remove<T>(items:T[],i:number){return items.filter((_,k)=>k!==i)}
export const signed = (num:number)=>num>0?'+'+num:String(num)
export const targets:Option[] = [
  {id:'pv',name:'PV máximos'}, {id:'pe',name:'PE máximos'}, {id:'overload',name:'Limite de Sobrecarga'},
  {id:'defense',name:'Defesa'},{id:'dodge',name:'Esquiva'},{id:'block',name:'Bloqueio'},
  {id:'movement',name:'Deslocamento'},{id:'damage',name:'Dano'},...skills
]
// Botão do painel (ex.: Editar), oferecido por quem envolve o painel.
export const PanelAction = createContext<ReactNode>(null)
export function Panel({name,children,variant=''}:{name:string,children:ReactNode,variant?:string}){
  const action=useContext(PanelAction)
  // No computador o botão fica junto da tarja; o miolo recorta o que sai dele.
  const desktop=useDesktop()
  return <section className={'painel '+variant}><h2 className="tarja">{name}</h2>{desktop&&action}<div className="miolo">{!desktop&&action}<PanelAction.Provider value={null}>{children}</PanelAction.Provider></div></section>
}
export function Field({label,value,set,multi=false,hint='',max=120}:{label:string,value?:string,set:(v:string)=>void,multi?:boolean,hint?:string,max?:number}){
  const {readOnly}=useSheet()
  return <label className="se-field">{label}
    {multi?<textarea readOnly={readOnly} rows={3} value={value??''} maxLength={1000} placeholder={hint} onChange={e=>set(e.target.value)}/>:
      <input readOnly={readOnly} value={value??''} placeholder={hint} maxLength={max} onChange={e=>set(e.target.value)}/>}
  </label>
}
export function Num({label,value,set,min=0,max=9999,optional=false,decimal=false,focus=false}:{label:string,value?:number|null,set:(n:number)=>void,min?:number,max?:number,optional?:boolean,decimal?:boolean,focus?:boolean}){
  const {readOnly}=useSheet()
  const [blank,setBlank]=useState(false)
  return <label className="se-field">{label}
    <input readOnly={readOnly} autoFocus={focus} onFocus={focus?e=>e.target.select():undefined} type="number" placeholder={optional?'Pendente':'0'} inputMode={decimal?'decimal':min<0?'text':'numeric'} step={decimal?'0.01':1} min={min} max={max}
      value={blank?'':value??''} onBlur={()=>setBlank(false)} onChange={e=>{
        const v=e.target.value;setBlank(!v)
        if (!v) set(optional?NaN:min>0?min:0)
        else set(Math.max(min,Math.min(max,decimal?Number(v):Math.trunc(Number(v)))))
      }}/>
  </label>
}
export function Select<T extends string>({label,options,value,set,placeholder}:{label:string,options:readonly {id:T,name:string}[],value:T|undefined,set:(v:T)=>void,placeholder?:string}){
  const {readOnly}=useSheet()
  return <label className="se-field">{label}<select disabled={readOnly} value={value??''} onChange={e=>set(e.target.value as T)}>
    {placeholder!==undefined&&<option value="">{placeholder}</option>}
    {options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
  </select></label>
}
export function Check({children,checked,set,disabled=false,label}:{children:ReactNode,checked:boolean,set:(v:boolean)=>void,disabled?:boolean,label?:string}){
  const {readOnly}=useSheet()
  return <label className="se-check"><input type="checkbox" aria-label={label} checked={checked} disabled={readOnly||disabled} onChange={e=>set(e.target.checked)}/>{children}</label>
}
export function Stepper({name,value,min=0,max=3,set}:{name:string,value:number,min?:number,max?:number,set:(v:number)=>void}){
  return <div className="se-stepper">
    <button type="button" aria-label={'Diminuir '+name} disabled={value<=min} onClick={()=>set(value-1)}><Icone nome="diminuir" tamanho={17}/></button>
    <output aria-label={name}>{value}</output>
    <button type="button" aria-label={'Aumentar '+name} disabled={value>=max} onClick={()=>set(value+1)}><Icone nome="adicionar" tamanho={17}/></button>
  </div>
}
export function Add({name,run}:{name:string,run:()=>void}){
  const {readOnly}=useSheet()
  if(readOnly)return null
  return <button type="button" className="se-btn" onClick={run}><Icone nome="adicionar" tamanho={17}/>{name}</button>
}
export function Delete({name,run}:{name:string,run:()=>void}){
  const {readOnly}=useSheet()
  if(readOnly)return null
  return <button type="button" className="se-btn se-remove" onClick={()=>{if(window.confirm('Remover '+name+'?'))run()}}><Icone nome="excluir" tamanho={16}/>Remover {name}</button>
}
export function Note({notes}:{notes:string[]}){
  if(!notes.length)return null
  return <ul className="se-notes">{notes.map((n,i)=><li key={i}>{n}</li>)}</ul>
}
export function uid(){
  return globalThis.crypto.randomUUID()
}

