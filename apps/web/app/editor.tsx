'use client'
import { useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Icone, Salvar } from '@rpg/ui/src/icones'
import { get, set, del } from 'idb-keyval'
import type { Sheet } from '@rpg/schemas'
import type { Section } from '@rpg/rules'
import SheetEditor from '@rpg/ui'
import { useDesktop } from '@rpg/ui/src/layout'
import { ApiError, request, message, type Cast, type Character, type User, type Entry } from './client'
import { Notes, QuickNotes } from './notes'
import { Profile, SharedProfile } from './profile'

type Change = {sheet?:Sheet;action?:string;cast?:Cast;section?:Section;operationId:string;revision:number;path:string}
type Props = {id:string;user:User;back:()=>void}
type Log = Entry & {canUndo:boolean;editing:boolean}
const when=(s:string)=>new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})

// Painel em edição com mudanças não salvas. A página consulta antes de trocar de endereço.
export const unsaved={current:false}

// O ngrok gratuito limita os acessos do mês. A leitura consulta pouco: a cada 30 s, só com a aba
// visível, ao voltar para a aba e nunca mais depois de um link revogado.
const readEvery=30_000
export const gone=(e:unknown)=>e instanceof ApiError&&e.status===404
// Também é a consulta do mestre, no painel da campanha e na ficha aberta.
export const live={refetchInterval:(q:{state:{error:unknown}})=>gone(q.state.error)?false as const:readEvery,
  refetchIntervalInBackground:false,refetchOnWindowFocus:true,staleTime:5000}

export function Shared({token}:{token:string}){
  const desktop=useDesktop()
  const {data,error,isPending}=useQuery({queryKey:['shared',token],queryFn:()=>request<Character>('/shared/character','GET',undefined,token),...live})
  if(error||!data)return <main className="center-note">{isPending?'Abrindo ficha…':message(error)}<a href="/" style={{display:'inline-flex',alignItems:'center',minHeight:44,padding:'0 12px'}}>Início</a></main>
  return <>
    <header className={'main-bar'+(desktop?' d-barra':'')}><div className="bar-inside"><span className="wordmark">A Convergência</span><span>Somente leitura</span></div></header>
    <main className={'workspace'+(desktop?' d-area':'')}><SheetEditor sheet={data.sheet} active={data.active} readOnly busy={false} onChange={()=>{}} onComplete={()=>{}} onUndo={()=>{}}
      profile={data.profile&&<SharedProfile profile={data.profile} token={token}/>}/></main>
  </>
}

type Issued={id:string;url:string}|undefined
// O link gerado fica no Editor: assim ele não se perde quando o painel muda de lugar.
function Share({path,issued,show}:{path:string;issued:Issued;show:(value:Issued)=>void}){
  const {data,refetch,error}=useQuery({queryKey:['links',path],queryFn:()=>request<{id:string;createdAt:string}[]>(path+'/shares')})
  const [status,report]=useState('')
  const [busy,lock]=useState(false)
  const client=useQueryClient()
  async function change(id?:string){
    if(busy)return
    report('');lock(true)
    try{
      if(id){
        await request(path+'/shares/'+id,'DELETE')
        if(id===issued?.id)show(undefined)
        report('Link revogado.')
      }else{
        const value=await request<{token:string;id:string}>(path+'/shares','POST',{})
        show({id:value.id,url:location.origin+'/#ler='+value.token})
      }
      await refetch()
      // O aviso do Perfil depende de haver link ativo.
      void client.invalidateQueries({queryKey:['profile',path]})
    }catch(e){report(message(e))}finally{lock(false)}
  }
  return <section className="share">
    <h3>Compartilhar com o mestre</h3>
    <p>Quem tiver o link poderá ler esta ficha e o Perfil, com imagem e história, até você revogá-lo. Copie o link assim que gerar.</p>
    <button className="secondary" disabled={busy} onClick={()=>change()}><Icone nome="compartilhar" tamanho={17}/> Gerar link de leitura</button>
    {issued&&<div className="copy-row">
      <input aria-label="Link de leitura" readOnly onFocus={e=>e.target.select()} value={issued.url}/>
      <button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(issued.url);report('Link copiado.')}catch{report('Selecione o endereço e copie o texto.')}}}><Icone nome="copiar" tamanho={16}/> Copiar</button>
    </div>}
    {error&&<p role="alert">{message(error)}</p>}
    {status&&<p role="status">{status}</p>}
    {data?.map(link=><div className="sheet-foot" key={link.id}><small>{when(link.createdAt)}</small><button className="link-button danger" disabled={busy} onClick={()=>change(link.id)}>Revogar</button></div>)}
  </section>
}

export function Editor({id,user,back}:Props){
  const path='/characters/'+encodeURIComponent(id)
  const key='rpg:'+user.id+':'+id
  const [sheet,setSheet]=useState<Sheet>()
  const [record,display]=useState<Character>()
  const [status,report]=useState('Abrindo…')
  const [issue,warn]=useState('')
  // No celular o menu mostra tudo; no computador, Compartilhar ou Histórico na coluna da direita.
  const [menu,toggle]=useState<false|'all'|'share'|'log'>(false)
  const [issued,show]=useState<Issued>()
  const desktop=useDesktop()
  const history=useRef<Log[]>([])
  const [pending,count]=useState(0)
  // Há uma ação (ou conclusão, ou desfazer) na fila: enquanto não for gravada, a ficha não aceita edição.
  const [acting,lock]=useState(false)
  const [blocked,block]=useState(false)
  // Há um painel da ficha em edição, ainda sem salvar.
  const [drafting,draft]=useState(false)
  const [loaded,ready]=useState(false)
  const queue=useRef<Change[]>([])
  const inFlight=useRef(false)
  const revision=useRef(0)
  const timer=useRef<number>(0)
  const conflict=useRef(false)
  const live=useRef(false)
  const url=path+'/actions'
  const logs=useQuery({queryKey:['log',id,record?.revision],queryFn:()=>request<Log[]>(url),enabled:!!record})
  const [storageWarning,storageError]=useState(false)
  const writes=useRef<Promise<unknown>>(Promise.resolve())
  function persist(){
    const copy=queue.current.slice()
    writes.current=writes.current.then(()=>copy.length?set(key,copy):del(key)).catch(()=>storageError(true))
    count(copy.length)
    lock(copy.some(v=>!!v.path))
  }
  async function send(){
    clearTimeout(timer.current)
    if(inFlight.current||conflict.current||!queue.current.length)return
    inFlight.current=true
    report('Salvando…')
    warn('')
    try{
      while(queue.current.length){
        const {path:suffix,...body}=queue.current[0]
        await writes.current
        const c=await request<Character>(path+suffix,suffix?'POST':'PATCH',body)
        revision.current=c.revision
        queue.current.shift()
        persist()
        display(c)
        if(!queue.current.length)setSheet(c.sheet)
      }
      report('Alterações salvas')
    }catch(e){
      const code=e instanceof ApiError?e.status:0
      if(!code||code>=500){
        report('Aguardando reconexão')
        if(live.current)timer.current=window.setTimeout(send,5000)
      }else{
        conflict.current=true
        report('Falha ao salvar')
        warn(message(e))
      }
    }finally{inFlight.current=false}
  }
  useEffect(()=>{
    live.current=true
    let canceled=false
    async function load(){
      try{
        const [c,local]=await Promise.all([request<Character>(path),get<Change[]>(key).catch(()=>{storageError(true);return undefined})])
        if(canceled)return
        revision.current=c.revision
        // A antiga rota /reopen não existe mais: um pedido guardado por uma versão anterior é descartado.
        queue.current=(local??[]).filter(v=>v.path!=='/reopen')
        if(local&&queue.current.length!==local.length)persist()
        display(c)
        setSheet(queue.current.findLast(v=>!!v.sheet)?.sheet??c.sheet)
        count(queue.current.length)
        lock(queue.current.some(v=>!!v.path))
        ready(true)
        if(queue.current.length)void send()
        else report('Alterações salvas')
      }catch(e){if(!canceled)warn(message(e))}
    }
    void load()
    const resume=()=>{if(queue.current.length)void send()}
    const protect=(event:BeforeUnloadEvent)=>{if(queue.current.length||unsaved.current){event.preventDefault();event.returnValue=true}}
    window.addEventListener('online',resume)
    window.addEventListener('beforeunload',protect)
    return ()=>{
      canceled=true;live.current=false
      window.removeEventListener('online',resume)
      window.removeEventListener('beforeunload',protect)
      clearTimeout(timer.current)
      resume()
    }
  },[key,path])

  function add(suffix:string,edit?:Sheet,action?:string,cast?:Cast,section?:Section){
    if(blocked||conflict.current||(suffix&&queue.current.length))return false
    // Enquanto uma ação está na fila, uma edição comum partiria da ficha anterior à ação e a desfaria ao ser enviada.
    if(!suffix&&queue.current.some(v=>v.path))return false
    const q=queue.current
    // Uma ação confirmada conserva o mesmo identificador em todas as tentativas.
    // Só é seguro agrupar edições que ainda não foram enviadas.
    if(!suffix&&q.length>1&&!q[q.length-1].path)q.pop()
    q.push({path:suffix,revision:revision.current+q.length,operationId:crypto.randomUUID(),sheet:edit,action,cast,section})
    if(edit)setSheet(edit)
    persist()
    report('Salvando…')
    clearTimeout(timer.current)
    if(suffix)void send()
    else timer.current=window.setTimeout(send,450)
    return true
  }
  const busy=!!pending||blocked
  async function undo(){
    if(busy)return
    // O histórico só vale para a revisão atual (a chave da consulta muda a cada revisão).
    if(logs.isError){warn('Não foi possível consultar o histórico. Tentando de novo.');void logs.refetch();return}
    if(logs.isPending)return
    const last=logs.data?.[0]
    if(!last?.canUndo){warn('Nenhuma ação disponível para desfazer.');return}
    if(confirm('Desfazer “'+last.action+'”?'))add('/actions/'+last.id+'/undo')
  }
  const editing=!!record&&!record.active&&!!logs.data?.[0]?.editing
  const leave=async()=>{
    if(unsaved.current){
      if(!confirm('Descartar a edição sem salvar?'))return
      unsaved.current=false
    }
    if(!loaded||!pending){back();return}
    if(!inFlight.current)await send()
    if(!queue.current.length||confirm('Ainda há mudanças sem confirmação. Voltar à lista e retomar depois?'))back()
  }
  async function discard(){
    if(!confirm('Descartar as mudanças locais pendentes e abrir a última versão salva no servidor?'))return
    block(true)
    await writes.current
    await del(key)
    location.reload()
  }
  const retries=status==='Aguardando reconexão'
  // Só para exibir: enquanto a revisão nova carrega, a lista anterior continua na tela.
  if(logs.data)history.current=logs.data
  const entries=(list?:Log[])=>list?.length?list.map(op=><p key={op.id}>{op.action}<br/><small>{when(op.createdAt)}</small></p>):<p>Nenhuma ação registrada.</p>
  const side=menu==='log'?'log':menu?'share':undefined
  const extra=desktop&&side?{
    title:side==='log'?'Histórico':'Compartilhar',close:()=>toggle(false),
    content:side==='log'?<div className="d-historico">{entries(history.current)}</div>:<Share path={path} issued={issued} show={show}/>,
  }:undefined
  return <>
    <header className={'main-bar'+(desktop?' d-barra':'')}><div className="bar-inside">
      <button className="bar-button" onClick={leave}><Icone nome="voltar" tamanho={18}/> Fichas</button>
      {desktop&&<span className="wordmark">A Convergência</span>}
      <span className="save-status" role="status">{loaded&&<Salvar estado={!busy?'salvo':status==='Salvando…'?'salvando':'falhou'} tamanho={15}/>}{status}</span>
      {desktop?<>
        <button className="bar-button" aria-expanded={side==='share'} disabled={!record} onClick={()=>toggle(side==='share'?false:'share')}><Icone nome="compartilhar" tamanho={17}/> Compartilhar</button>
        <button className="bar-button" aria-expanded={side==='log'} disabled={!record} onClick={()=>toggle(side==='log'?false:'log')}><Icone nome="historico" tamanho={17}/> Histórico</button>
      </>:<button aria-label="Menu da ficha" className="bar-button" aria-expanded={!!menu} onClick={()=>toggle(menu?false:'all')}><Icone nome={menu?'fechar':'menu'} tamanho={24}/></button>}
    </div></header>
    <main className={'workspace'+(desktop?' d-area':'')}>
      {storageWarning&&<p className="danger">Armazenamento local indisponível. Aguarde o salvamento antes de sair.</p>}
      {(issue||retries)&&<section className="failure">
        <p role="alert">{issue||'Alterações pendentes. Tentaremos novamente ao recuperar a conexão.'}</p>
        {!loaded&&<button className="secondary" onClick={()=>location.reload()}>Recarregar</button>}
        {retries&&<button className="secondary" onClick={send}><Icone nome="tentar-novamente" tamanho={16}/> Tentar novamente</button>}
        {conflict.current&&<><p>Revise a ficha antes de descartar a cópia local.</p>
          <button className="secondary" onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}));a.download='ficha-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}>Baixar cópia local</button>
          <button className="secondary" onClick={discard}>Usar versão do servidor</button></>}
        {!conflict.current&&issue&&loaded&&<button className="text-btn" onClick={()=>warn('')}>Fechar</button>}
      </section>}
      {record&&sheet&&<>
        {!desktop&&menu&&<section className="painel editor-menu"><h2 className="tarja">Ficha · {record.version}</h2><div className="miolo">
          <Share path={path} issued={issued} show={show}/>
          <h3><Icone nome="historico" tamanho={19}/> Histórico</h3>
          {logs.data?.[0]?.canUndo&&<button className="link-button" disabled={busy||drafting} onClick={undo}><Icone nome="desfazer" tamanho={16}/>Desfazer última ação</button>}
          {entries(logs.data)}
        </div></section>}
        {editing&&<section className="help-box">
          <b>Editando uma ficha pronta</b>
          <p>Mude o que precisar e {desktop?'clique':'toque'} em Concluir edição na etapa 7, Revisão. O dano, os PE gastos e a Sobrecarga são mantidos.</p>
          <button className="secondary" disabled={busy} onClick={()=>{if(confirm('Cancelar a edição e voltar à ficha como estava antes?'))add('/reopen/cancel')}}><Icone nome="desfazer" tamanho={16}/> Cancelar edição</button>
        </section>}
        <SheetEditor key={String(record.active)} sheet={sheet} active={record.active} editing={editing} readOnly={conflict.current} locked={acting} undoReady={!logs.isPending} busy={busy}
          onChange={(v,action,cast,section)=>add(action?'/actions':'',v,action,cast,section)}
          onDraft={(open,dirty)=>{unsaved.current=dirty;draft(open)}}
          onComplete={()=>add('/complete')} onUndo={undo} log={history.current} extra={extra}
          quickNotes={<QuickNotes base={path}/>}
          profile={<Profile path={path} storage={'texto:'+user.id+':'+id+':perfil'}/>}
          notes={<div className="se-stack">
            <p className="help-box notas-aviso">Só você vê estas anotações. O mestre não tem acesso.</p>
            <Notes base={path}/>
          </div>}/>
      </>}
    </main>
  </>
}
