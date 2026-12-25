'use client'
import { useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Panel, useSheet } from '@rpg/ui/src/common'
import { Icone } from '@rpg/ui/src/icones'
import { useKept, useTable } from '@rpg/ui/src/kept'
import { useWide } from '@rpg/ui/src/layout'
import { tabs } from '@rpg/ui/src/sections'
import { useAutosave } from '../autosave'
import { ApiError, message, request } from '../client'
import { TextState } from './profile'

export type NoteView = {id:string;title:string;body:string;aboutId:string|null;revision:number;createdAt:string;updatedAt:string}
type Props = {
  base:string
  /** Personagens a que uma nota do mestre pode ser ligada. */
  about?:{id:string;name:string}[]
}
type Change = (run:(notes:NoteView[])=>NoteView[])=>void

const norm=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const when=(s:string)=>new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})

// A aba e a Mesa leem a mesma consulta: o que uma grava aparece na outra.
const useNotes=(base:string)=>useQuery({queryKey:['notes',base],queryFn:()=>request<NoteView[]>(base+'/notes')})

/** Anotar na hora pela Mesa. Só cria; editar e excluir ficam na aba. */
export function QuickNotes({base}:{base:string}){
  const client=useQueryClient()
  const {data,error,refetch}=useNotes(base)
  const {go}=useSheet()
  const {close}=useTable()
  const wide=useWide()
  // O texto e o id do envio sobrevivem a fechar a Mesa: repetir sem resposta não duplica a nota.
  const [draft,write]=useKept('nota',{text:'',id:''})
  const [busy,lock]=useState(false)
  const [failure,fail]=useState('')
  async function save(){
    fail('');lock(true)
    const text=draft.text, id=draft.id||crypto.randomUUID()
    write(now=>({...now,id}))
    try{
      let note=await request<NoteView>(base+'/notes','POST',{id,title:'',body:text})
      // O envio anterior chegou com outro texto: a mesma nota recebe o que está no campo.
      if(note.body!==text&&note.revision===0)
        note=await request<NoteView>(base+'/notes/'+id,'PATCH',{revision:0,title:note.title,body:text})
      // Uma nota já editada na aba não é sobrescrita: o texto vira uma nota nova.
      else if(note.body!==text)
        note=await request<NoteView>(base+'/notes','POST',{id:crypto.randomUUID(),title:'',body:text})
      write(now=>({text:now.text===text?'':now.text,id:''}))
      if(!client.getQueryData(['notes',base]))void client.invalidateQueries({queryKey:['notes',base]})
      client.setQueryData<NoteView[]>(['notes',base],old=>old&&[note,...old.filter(n=>n.id!==note.id)]
        .sort((a,b)=>b.createdAt.localeCompare(a.createdAt)))
    }catch(e){fail(message(e))}finally{lock(false)}
  }
  return <section className="bloco" aria-label="Anotações">
    <div className="d-cabeca"><h2>Anotações</h2>
      {/* Por cima do conteúdo, a Mesa sai da frente da aba. */}
      <button type="button" className="se-link" onClick={()=>{go(tabs.indexOf('Anotações'));if(!wide)close()}}>Ver todas</button>
    </div>
    <form className="d-rapida" onSubmit={e=>{e.preventDefault();void save()}}>
      <label className="se-field">Anotar algo da sessão<textarea rows={3} maxLength={20_000} value={draft.text} onChange={e=>write(now=>({...now,text:e.target.value}))}/></label>
      <button type="submit" className="se-btn" disabled={busy||!draft.text.trim()}>Salvar anotação</button>
    </form>
    {failure&&<p role="alert" className="se-alert">{failure}</p>}
    {!data&&error&&<><p role="alert">{message(error)}</p><button type="button" className="se-btn" onClick={()=>refetch()}>Tentar novamente</button></>}
    {!!data?.length&&<ul className="d-log">{data.slice(0,3).map(note=><li key={note.id}>
      <span className="d-nota">{note.title||note.body||'Sem texto'}</span>
      <small><time dateTime={note.createdAt}>{when(note.createdAt)}</time></small>
    </li>)}</ul>}
  </section>
}

/** As anotações guardadas em `base`, da mais nova para a mais antiga, com busca no aparelho. */
export function Notes({base,about}:Props){
  const path=base+'/notes'
  const client=useQueryClient()
  const {data,error,refetch}=useNotes(base)
  const [search,seek]=useState('')
  const [filter,pick]=useState('')
  // Quem saiu da campanha deixa de filtrar.
  const who=about?.some(one=>one.id===filter)?filter:''
  const [busy,lock]=useState(false)
  const [failure,fail]=useState('')
  // Repetir um envio sem resposta usa o mesmo id, e o servidor devolve a mesma nota.
  const next=useRef('')
  const change:Change=run=>client.setQueryData<NoteView[]>(['notes',base],old=>old&&run(old))
  async function create(){
    fail('');lock(true)
    try{
      const id=next.current||=crypto.randomUUID()
      const note=await request<NoteView>(path,'POST',{id,title:'',body:''})
      next.current=''
      seek('');pick('')
      change(notes=>[note,...notes.filter(n=>n.id!==note.id)])
    }catch(e){fail(message(e))}finally{lock(false)}
  }
  if(!data)return <Panel name="Anotações">
    {error?<><p role="alert">{message(error)}</p><button type="button" className="se-btn" onClick={()=>refetch()}>Tentar novamente</button></>:<p>Abrindo anotações…</p>}
  </Panel>
  const found=data.filter(note=>(!who||note.aboutId===who)&&norm(note.title+'\n'+note.body).includes(norm(search.trim())))
  return <Panel name="Anotações">
    <label className="se-field">Buscar<input type="search" value={search} onChange={e=>seek(e.target.value)}/></label>
    {about&&<label className="se-field">Filtrar por personagem<select value={who} onChange={e=>pick(e.target.value)}>
      <option value="">Todos</option>
      {about.map(one=><option key={one.id} value={one.id}>{one.name}</option>)}
    </select></label>}
    <button type="button" className="se-btn se-primary" disabled={busy} onClick={create}>Nova anotação</button>
    {failure&&<p role="alert" className="se-alert">{failure}</p>}
    {found.map(note=><Card key={note.id} base={base} about={about} note={note} change={change}/>)}
    {!found.length&&<p>{data.length?'Nenhuma anotação encontrada.':'Nenhuma anotação ainda.'}</p>}
  </Panel>
}

type Text={title:string;body:string;aboutId?:string|null}

function Card({base,about,note,change}:Props&{note:NoteView;change:Change}){
  const client=useQueryClient()
  const path=base+'/notes/'+note.id
  const [failure,fail]=useState('')
  // A nota do jogador não tem vínculo, e a rota dele recusa o campo.
  const linked=!!about
  const saved=useMemo(()=>({title:note.title,body:note.body,revision:note.revision,...(linked&&{aboutId:note.aboutId})}),
    [linked,note.title,note.body,note.revision,note.aboutId])
  const {value,set,state,reload,failure:refusal}=useAutosave<Text>({key:'texto:'+path,saved,send:async(text,revision)=>{
    const patch=(data:Text)=>request<NoteView>(path,'PATCH',{revision,...data})
    try{
      const next=await patch(text).catch(e=>{
        // O personagem ligado saiu da campanha: o texto é salvo, e o vínculo fica como o servidor o tem.
        if(!(e instanceof ApiError&&e.status===400&&text.aboutId))throw e
        void client.invalidateQueries({queryKey:['campaign']})
        return patch({title:text.title,body:text.body})
      })
      change(notes=>notes.map(n=>n.id===next.id?next:n))
      return next
    }catch(e){
      if(e instanceof ApiError&&e.status===409)void client.invalidateQueries({queryKey:['notes',base]})
      throw e
    }
  }})
  async function remove(){
    if(!window.confirm('Excluir esta anotação?'))return
    fail('')
    try{
      await request(path,'DELETE')
      // Descarta o rascunho, para não reenviar o texto de uma nota que não existe mais.
      reload()
      change(notes=>notes.filter(n=>n.id!==note.id))
    }catch(e){fail(message(e))}
  }
  return <article className="nota">
    <label className="se-field">Título<input maxLength={120} value={value.title} onChange={e=>set({title:e.target.value})}/></label>
    <p><small>{when(note.createdAt)}</small></p>
    {about&&<label className="se-field">Personagem<select value={about.some(one=>one.id===value.aboutId)?value.aboutId!:''} onChange={e=>set({aboutId:e.target.value||null})}>
      <option value="">Nenhum</option>
      {about.map(one=><option key={one.id} value={one.id}>{one.name}</option>)}
    </select></label>}
    <label className="se-field">Texto<textarea rows={5} maxLength={20_000} value={value.body} onChange={e=>set({body:e.target.value})}/></label>
    <TextState state={state} text={value.title+'\n\n'+value.body} reload={reload} failure={refusal}/>
    <button type="button" className="se-btn se-remove" onClick={remove}><Icone nome="excluir" tamanho={16}/>Excluir anotação</button>
    {failure&&<p role="alert" className="se-alert">{failure}</p>}
  </article>
}
