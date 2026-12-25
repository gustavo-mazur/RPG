'use client'
import { useState, useEffect, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { calculate } from '@rpg/rules'
import { AspectWheel } from '@rpg/ui/src/AspectWheel'
import { useDesktop } from '@rpg/ui/src/layout'
import { Emblema, Icone } from '@rpg/ui/src/icones'
import { ApiError, type Character, message, request, type User } from '../client'
import { traduzirAntigo } from '../_rotas/enderecos'
import { Editor, Shared, unsaved } from './editor'
import { Campaign, Campaigns, INVITE, Invite, MasterSheet } from './campaigns'

type InstallEvent = Event & {prompt:()=>Promise<void>}
function Install({label='Instalar no celular'}:{label?:string}){
  const [event,save]=useState<InstallEvent>()
  const [tips,setTips]=useState(false)
  const [installed,setInstalled]=useState(false)
  useEffect(()=>{
    function ready(e:Event){e.preventDefault();save(e as InstallEvent)}
    function done(){setInstalled(true);setTips(false)}
    if(window.matchMedia('(display-mode: standalone)').matches) done()
    window.addEventListener('beforeinstallprompt',ready)
    window.addEventListener('appinstalled',done)
    return ()=>{window.removeEventListener('beforeinstallprompt',ready);window.removeEventListener('appinstalled',done)}
  },[])
  if(installed)return null
  return <>
    <button className="link-button" onClick={()=>{if(event){void event.prompt();save(undefined)}else setTips(!tips)}}><Icone nome="instalar" tamanho={16}/> {label}</button>
    {tips&&<aside className="help-box">
      <button aria-label="Fechar" className="icon-btn" onClick={()=>setTips(false)}><Icone nome="fechar" tamanho={24}/></button>
      <b>Adicionar à tela inicial</b>
      <p>No iPhone, abra no Safari e procure a opção no menu Compartilhar. No Android, abra o menu do Chrome e toque em Instalar aplicativo ou Adicionar à tela inicial.</p>
      <p>Use o endereço HTTPS da mesa. A ficha precisa de conexão para abrir.</p>
    </aside>}
  </>
}

function Header({children,wide=false}:{children?:ReactNode;wide?:boolean}){
  return <header className={'main-bar'+(wide?' d-barra':'')}><div className="bar-inside"><span className="wordmark">A Convergência</span>{children}</div></header>
}
function Auth({token}:{token:string}){
  const [mode,change]=useState<'login'|'register'|'forgot'|'reset'>(token?'reset':'login')
  const client=useQueryClient()
  const [notice,setNotice]=useState('')
  const [error,setError]=useState('')
  const needsName=mode==='register', needsEmail=mode!=='reset', needsPassword=mode!=='forgot'
  const schema=z.object({
    name:needsName?z.string().trim().min(1,'Informe o nome.').max(100):z.string().optional(),
    email:needsEmail?z.string().trim().email('Informe um e-mail válido.'):z.string().optional(),
    password:needsPassword?z.string().min(8,'Use pelo menos 8 caracteres.').max(128):z.string().optional()
  })
  const {register,handleSubmit,reset,formState:{errors,isSubmitting}}=useForm({resolver:zodResolver(schema)})
  const go=(value:typeof mode)=>{reset();change(value);setNotice('');setError('')}
  const submit=handleSubmit(async(data)=>{
    setNotice('');setError('')
    try{
      if(mode==='forgot'){
        await request('/auth/forgot','POST',{email:data.email})
        setNotice('Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação.')
      }else if(mode==='reset'){
        await request('/auth/reset','POST',{token,password:data.password})
        history.replaceState(null,'','/')
        go('login');setNotice('Senha atualizada. Entre com a nova senha.')
      }else{
        const user=await request<User>('/auth/'+mode,'POST',{email:data.email,password:data.password,...(needsName?{name:data.name}:{})})
        history.replaceState(null,'','/')
        client.setQueryData(['me'],user)
      }
    }catch(e){setError(mode==='reset'&&e instanceof ApiError&&e.status<500&&e.status!==429?'Este link de recuperação é inválido ou expirou. Volte e peça um novo em Esqueci a senha.':message(e))}
  })
  const title={login:'Entrar',register:'Criar conta',forgot:'Recuperar senha',reset:'Definir nova senha'}[mode]
  return <main className="portal">
    <div className="portal-cover">
      <div className="cover-print">
        <Emblema className="emblem" tamanho={154}/>
        <h1>A Convergência</h1>
        <div className="edition">RPG</div>
      </div>
    </div>
    <div className="entrance">
      <section className="painel painel-lilas">
        <h2 className="tarja">Ficha de personagem</h2>
        <form className="miolo gate" onSubmit={submit} noValidate>
          <h3>{title}</h3>
          {needsName&&<label>Nome do jogador<input autoComplete="name" placeholder="Seu nome" {...register('name')}/></label>}
          {needsEmail&&<label>E-mail<input type="email" autoComplete="email" placeholder="voce@exemplo.com" {...register('email')}/></label>}
          {needsPassword&&<label>Senha<input type="password" autoComplete={mode==='login'?'current-password':'new-password'} placeholder={mode==='login'?'Sua senha':'Pelo menos 8 caracteres'} {...register('password')}/></label>}
          {mode==='login'&&<button type="button" className="text-btn recover" onClick={()=>go('forgot')}>Esqueci a senha</button>}
          {(error||Object.keys(errors).length>0)&&<p role="alert" className="danger">{error||errors.name?.message||errors.email?.message||errors.password?.message}</p>}
          {notice&&<p role="status">{notice}</p>}
          <button type="submit" className="primary" disabled={isSubmitting}>{isSubmitting?'Aguarde…':mode==='forgot'?'Enviar link':title}<Icone nome="seta-direita" tamanho={18}/></button>
          {mode==='login'?<button type="button" className="secondary" onClick={()=>go('register')}>Criar conta</button>:
            <button type="button" className="text-btn" onClick={()=>{history.replaceState(null,'','/');go('login')}}>Voltar para entrar</button>}
        </form>
      </section>
      <Install/>
    </div>
  </main>
}

/** Moldura das telas da conta: barra com Sair e as áreas Personagens e Campanhas. */
function Screen({user,area,children}:{user:User;area:'personagens'|'campanhas';children:ReactNode}){
  const client=useQueryClient()
  const desktop=useDesktop()
  const [error,fail]=useState('')
  async function logout(){
    fail('')
    try{
      await request('/auth/logout','POST')
      client.clear()
      window.location.assign('/')
    }catch(e){fail(message(e))}
  }
  const link=(to:typeof area,href:string,label:string)=><a href={href} aria-current={area===to?'page':undefined}>{label}</a>
  return <>
    <Header wide={desktop}>{desktop&&<span className="d-conta-nome">{user.name}</span>}<button className="bar-button" onClick={logout}><Icone nome="sair" tamanho={17}/> Sair</button></Header>
    <main className={'library'+(desktop?' d-lista':'')}>
      <nav className="areas" aria-label="Áreas">{link('personagens','#','Personagens')}{link('campanhas','#campanhas','Campanhas')}</nav>
      {error&&<p role="alert" className="danger">{error}</p>}
      {children}
      <Install label={desktop?'Instalar aplicativo':undefined}/>
    </main>
  </>
}

function Library({user,open}:{user:User;open:(id:string)=>void}){
  const [error,fail]=useState('')
  const [loading,wait]=useState(false)
  const result=useQuery({queryKey:['characters',user.id],queryFn:()=>request<Character[]>('/characters')})
  async function act(task:()=>Promise<void>){
    fail('');wait(true)
    try{await task()}catch(e){fail(message(e))}finally{wait(false)}
  }
  const desktop=useDesktop()
  const drafts=result.data?.filter(c=>!c.active)??[], playing=result.data?.filter(c=>c.active)??[]
  // No computador o cartão leva a roda de aspectos e os máximos calculados pelas regras.
  const summary=(c:Character)=>{
    if(!c.active)return 'Continuar criação'
    if(!desktop)return 'PV '+c.sheet.pv+'   ·   PE '+c.sheet.pe+'   ·   Sobrecarga '+c.sheet.overload
    const max=calculate(c.sheet)
    return <>PV <b>{c.sheet.pv}</b> / {max.maxPv} · PE <b>{c.sheet.pe}</b> / {max.maxPe} · Sobrecarga <b>{c.sheet.overload}</b> / {max.maxOverload}<br/>{c.sheet.squad||'Sem esquadrão'}</>
  }
  const card=(c:Character)=><section className="painel" key={c.id}>
    <h2 className="tarja">{c.active?'Nível 1 · '+(c.sheet.rank||'Recruta'):'Rascunho'}</h2>
    <div className="miolo">
      <button className="open-sheet" onClick={()=>open(c.id)}>
        {c.portrait&&<img className="retrato" alt="" src={'/api/characters/'+c.id+'/portrait/thumb?v='+c.portrait}/>}
        {desktop&&<span className="d-roda-mini" aria-hidden="true"><AspectWheel values={c.sheet.aspects} current="" pick={()=>{}}/></span>}
        <span><strong>{c.name||'Novo personagem'}</strong>
        <small>{summary(c)}</small></span><Icone nome="chevron-direita" tamanho={24}/>
      </button>
      <div className="sheet-foot">
        <button disabled={loading} className="link-button" onClick={()=>act(async()=>open((await request<Character>('/characters/'+c.id+'/duplicate','POST',{})).id))}><Icone nome="copiar" tamanho={16}/> Duplicar</button>
        <button disabled={loading} className="link-button danger" onClick={()=>{if(confirm('Excluir '+(c.name||'este rascunho')+' e todo o seu histórico?'))void act(async()=>{await request('/characters/'+c.id,'DELETE');await result.refetch()})}}><Icone nome="excluir" tamanho={16}/> Excluir</button>
      </div>
    </div>
  </section>
  return <Screen user={user} area="personagens">
      <div className="lib-title"><div><h1>Personagens</h1><span>{desktop&&result.data?.length?playing.length+' em jogo · '+drafts.length+(drafts.length===1?' rascunho':' rascunhos'):user.name+' · Primeiro playtest'}</span></div>
        <button className="primary" disabled={loading} onClick={()=>act(async()=>open((await request<Character>('/characters','POST',{})).id))}><Icone nome="adicionar" tamanho={18}/>Criar personagem</button>
      </div>
      {error&&<p role="alert" className="danger">{error}</p>}
      {result.isPending?<p>Procurando fichas…</p>:result.error?<button className="secondary" onClick={()=>result.refetch()}>Tentar novamente</button>:
      !result.data.length?<section className="empty">
        <Emblema tamanho={126}/>
        <h2>Seu primeiro recruta</h2>
        <p>Crie um personagem para distribuir atributos, escolher habilidades e definir sua Essência. Você pode voltar ao rascunho a qualquer momento.</p>
      </section>:!desktop?<div className="roster">{result.data.map(card)}</div>:<>
        {playing.length>0&&<div className="roster">{playing.map(card)}</div>}
        {drafts.length>0&&<><h2 className="d-sub">Rascunhos</h2><div className="roster">{drafts.map(card)}</div></>}
      </>}
  </Screen>
}

function Home(){
  const [route,setRoute]=useState<string|null>(null)
  useEffect(()=>{
    let shown=window.location.hash.slice(1)
    const update=()=>{
      const next=window.location.hash.slice(1)
      // Voltar pelo navegador não descarta um painel em edição sem perguntar.
      if(unsaved.current&&next!==shown){
        if(!window.confirm('Descartar a edição sem salvar?')){history.replaceState(null,'','#'+shown);return}
        unsaved.current=false
      }
      shown=next
      // Só as telas já trocadas têm endereço novo: por enquanto isto não muda nada.
      const novo=traduzirAntigo(next)
      if(novo){window.location.replace(novo);return}
      setRoute(next)
    }
    update()
    window.addEventListener('hashchange',update)
    if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
    return ()=>window.removeEventListener('hashchange',update)
  },[])
  const shared=route?.startsWith('ler=')?route.slice(4):''
  const reset=route?.startsWith('reset=')?route.slice(6):''
  const {data:user,isPending,error,refetch}=useQuery({
    queryKey:['me'],enabled:route!==null&&!shared,
    queryFn:async()=>{try{return await request<User>('/auth/me')}catch(e){if(e instanceof ApiError&&e.status===401)return null;throw e}}
  })
  const invite=route?.startsWith('convite=')?route.slice(8):''
  useEffect(()=>{if(invite)sessionStorage.setItem(INVITE,invite)},[invite])
  // Entrar ou criar a conta limpa o endereço: o convite pendente volta.
  useEffect(()=>{
    if(!user||window.location.hash)return
    const pending=sessionStorage.getItem(INVITE)
    if(pending)window.location.replace('#convite='+pending)
  },[user,route])
  if(shared)return <Shared token={shared}/>
  if(route===null||isPending)return <main className="center-note"><Icone nome="livro-aberto" tamanho={24}/> Abrindo fichas…</main>
  if(error)return <main className="center-note">{message(error)} <button className="secondary" onClick={()=>refetch()}>Tentar novamente</button></main>
  if(!user||reset)return <Auth token={reset}/>
  if(route.startsWith('ficha='))return <Editor key={route} id={route.slice(6)} user={user} back={()=>{location.hash=''}}/>
  if(invite)return <Screen user={user} area="campanhas"><Invite key={invite} code={invite} user={user}/></Screen>
  if(route.startsWith('mestre=')){
    const [campaignId,characterId='']=route.slice(7).split('/')
    return <MasterSheet key={route} campaignId={campaignId} characterId={characterId}/>
  }
  if(route.startsWith('campanha='))return <Screen user={user} area="campanhas"><Campaign key={route} id={route.slice(9)} user={user}/></Screen>
  if(route==='campanhas')return <Screen user={user} area="campanhas"><Campaigns user={user}/></Screen>
  return <Library user={user} open={id=>{location.hash='ficha='+id}}/>
}
export default function Page(){
  const [client]=useState(()=>new QueryClient({defaultOptions:{queries:{retry:false,networkMode:'always',refetchOnWindowFocus:false}}}))
  return <QueryClientProvider client={client}><Home/></QueryClientProvider>
}
