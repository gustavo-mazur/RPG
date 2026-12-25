'use client'
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Panel } from '@rpg/ui/src/common'
import { Icone } from '@rpg/ui/src/icones'
import { useAutosave, type SaveState } from '../autosave'
import { ApiError, message, request, requestImage, type ProfileView } from '../client'
import { cropThumb, reduce, square, type Crop } from '../image'

type Owned = ProfileView & { shared: boolean }
type Portrait = ProfileView['portrait']
const center:Crop={x:.5,y:.5,zoom:1}
const base64=(blob:Blob)=>new Promise<string>((done,fail)=>{
  const reader=new FileReader()
  reader.onload=()=>done(String(reader.result).split(',')[1])
  reader.onerror=()=>fail(reader.error)
  reader.readAsDataURL(blob)
})

/** Imagem, descrição e história de quem é dono da ficha. */
export function Profile({path,storage}:{path:string;storage:string}){
  const {data,error,refetch}=useQuery({queryKey:['profile',path],queryFn:()=>request<Owned>(path+'/profile')})
  if(!data)return <Panel name="Imagem e história">
    {error?<><p role="alert">{message(error)}</p><button type="button" className="se-btn" onClick={()=>refetch()}>Tentar novamente</button></>:<p>Abrindo Perfil…</p>}
  </Panel>
  return <>
    {data.shared&&<p className="help-box perfil-aviso">Quem tem o link de leitura também vê este Perfil.</p>}
    <Picture path={path} portrait={data.portrait}/>
    <Texts path={path} storage={storage} data={data}/>
  </>
}

function Picture({path,portrait}:{path:string;portrait:Portrait}){
  const client=useQueryClient()
  const [busy,lock]=useState(false)
  const [error,fail]=useState('')
  const [framing,frame]=useState(false)
  const full=portrait&&path+'/portrait/full?v='+portrait.version
  const keep=(next:Portrait)=>client.setQueryData<Owned>(['profile',path],old=>old&&{...old,portrait:next})
  async function act(task:()=>Promise<void>){
    fail('');lock(true)
    try{await task()}catch(e){fail(message(e))}finally{lock(false)}
  }
  const choose=(file:File)=>act(async()=>{
    const image=await reduce(file)
    const thumb=await cropThumb(image,center)
    keep(await request<Portrait>(path+'/portrait','POST',{image:await base64(image),thumb:await base64(thumb),crop:center}))
    frame(false)
  })
  const adjust=(crop:Crop)=>act(async()=>{
    const thumb=await cropThumb(await requestImage(full!),crop)
    keep(await request<Portrait>(path+'/portrait','POST',{thumb:await base64(thumb),crop}))
    frame(false)
  })
  return <Panel name="Imagem">
    {portrait&&framing?<Framing src={'/api'+full} crop={portrait.crop} busy={busy} save={adjust} cancel={()=>frame(false)}/>:<>
      {portrait?<img className="perfil-imagem" alt="Imagem do personagem" src={'/api'+full}/>:<div className="perfil-vazio">Sem imagem</div>}
      <div className="perfil-acoes">
        <label className="se-btn">{portrait?'Trocar imagem':'Escolher imagem'}
          <input className="se-sr" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{
            const file=e.target.files?.[0]
            e.target.value=''
            if(file)void choose(file)
          }}/>
        </label>
        {portrait&&<>
          <button type="button" className="se-btn" disabled={busy} onClick={()=>frame(true)}>Ajustar enquadramento</button>
          <button type="button" className="se-btn se-remove" disabled={busy} onClick={()=>{if(window.confirm('Remover a imagem?'))void act(async()=>{
            await request(path+'/portrait','DELETE')
            keep(null)
          })}}><Icone nome="excluir" tamanho={16}/>Remover imagem</button>
        </>}
      </div>
    </>}
    {busy&&<p role="status">Preparando a imagem…</p>}
    {error&&<p role="alert" className="se-alert">{error}</p>}
  </Panel>
}

/** O recorte quadrado usado nos cartões: arraste a imagem e ajuste o zoom. */
function Framing({src,crop,busy,save,cancel}:{src:string;crop:Crop;busy:boolean;save:(crop:Crop)=>void;cancel:()=>void}){
  const [value,change]=useState(crop)
  const [size,measure]=useState<{width:number;height:number}>()
  const last=useRef<{x:number;y:number}|null>(null)
  const cut=size&&square(size.width,size.height,value)
  function move(event:PointerEvent<HTMLDivElement>){
    if(!last.current||!size)return
    const dx=event.clientX-last.current.x, dy=event.clientY-last.current.y
    last.current={x:event.clientX,y:event.clientY}
    const box=event.currentTarget.clientWidth
    change(old=>{
      const {side}=square(size.width,size.height,old)
      // Pontos da tela viram pontos da imagem; arrastar para a direita mostra o que está à esquerda.
      const shift=(at:number,delta:number,free:number)=>free>0?Math.max(0,Math.min(1,at-delta*side/box/free)):at
      return {...old,x:shift(old.x,dx,size.width-side),y:shift(old.y,dy,size.height-side)}
    })
  }
  return <>
    <div className="perfil-quadro" role="group" aria-label="Enquadramento da miniatura" onPointerMove={move}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);last.current={x:e.clientX,y:e.clientY}}}
      onPointerUp={()=>{last.current=null}} onPointerCancel={()=>{last.current=null}}>
      <img alt="" draggable={false} src={src} onLoad={e=>measure({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}
        style={size&&cut?{width:size.width/cut.side*100+'%',left:-cut.left/cut.side*100+'%',top:-cut.top/cut.side*100+'%'}:undefined}/>
    </div>
    <label className="se-field perfil-zoom">Zoom
      <input type="range" min={1} max={4} step={.1} value={value.zoom} onChange={e=>change({...value,zoom:Number(e.target.value)})}/>
    </label>
    <p>Arraste a imagem para escolher o que aparece nos cartões.</p>
    <div className="perfil-acoes">
      <button type="button" className="se-btn" onClick={cancel}>Cancelar</button>
      <button type="button" className="se-btn se-primary" disabled={busy||!size} onClick={()=>save(value)}>Salvar enquadramento</button>
    </div>
  </>
}

const states={salvo:'Texto salvo',salvando:'Gravando o texto…',aguardando:'Sem conexão: o texto está guardado neste aparelho.',conflito:'',recusado:''}

/** A situação de um texto com salvamento automático e, no conflito, as duas saídas. */
export function TextState({state,text,reload,failure}:{state:SaveState;text:string;reload:()=>void;failure?:string}){
  // O aviso da cópia some quando o texto muda.
  const [copy,report]=useState<{text:string;status:string}>()
  if(state==='recusado')return <p role="alert" className="se-alert">O texto não foi salvo: {failure} Ele continua guardado neste aparelho.</p>
  if(state!=='conflito')return <p><small aria-live="polite">{states[state]}</small></p>
  return <div role="alert">
    <p className="se-alert">Este texto mudou em outro aparelho</p>
    <div className="perfil-acoes">
      <button type="button" className="se-btn" onClick={async()=>{
        try{await navigator.clipboard.writeText(text);report({text,status:'Texto copiado.'})}
        catch{report({text,status:'Selecione o texto e copie.'})}
      }}><Icone nome="copiar" tamanho={16}/>Copiar meu texto</button>
      <button type="button" className="se-btn" onClick={reload}>Usar a versão salva</button>
    </div>
    {copy?.text===text&&<p role="status">{copy.status}</p>}
  </div>
}

function Texts({path,storage,data}:{path:string;storage:string;data:Owned}){
  const client=useQueryClient()
  const saved=useMemo(()=>({description:data.description,history:data.history,revision:data.revision}),[data.description,data.history,data.revision])
  const {value,set,state,reload,failure}=useAutosave<{description:string;history:string}>({key:storage,saved,send:async(text,revision)=>{
    try{
      const next=await request<Owned>(path+'/profile','PATCH',{revision,...text})
      client.setQueryData(['profile',path],next)
      return next
    }catch(e){
      if(e instanceof ApiError&&e.status===409)void client.invalidateQueries({queryKey:['profile',path]})
      throw e
    }
  }})
  const field=(label:string,name:'description'|'history',rows:number)=><label className="se-field">{label}
    <textarea rows={rows} maxLength={20_000} value={value[name]} onChange={e=>set({[name]:e.target.value})}/>
  </label>
  return <Panel name="Descrição e história" variant="painel-lilas">
    {field('Descrição','description',5)}
    {field('História','history',10)}
    <TextState state={state} text={value.description+'\n\n'+value.history} reload={reload}/>
  </Panel>
}

/**
 * O Perfil em leitura, sem controles. No link, a imagem vai com a credencial do link;
 * para o mestre, `id` é o da ficha e a imagem vai com o cookie da conta.
 */
export function SharedProfile({profile,token,id}:{profile:ProfileView;token?:string;id?:string}){
  const version=profile.portrait?.version
  const [blob,show]=useState('')
  const src=token?blob:'/api/characters/'+id+'/portrait/full?v='+version
  useEffect(()=>{
    if(!version||!token)return
    let url='', gone=false
    requestImage('/shared/portrait/full?v='+version,token).then(blob=>{
      if(!gone)show(url=URL.createObjectURL(blob))
    }).catch(()=>{})
    return ()=>{gone=true;show('');if(url)URL.revokeObjectURL(url)}
  },[version,token])
  return <>
    <Panel name="Imagem">
      {!version?<div className="perfil-vazio">Sem imagem</div>:src&&<img className="perfil-imagem" alt="Imagem do personagem" src={src}/>}
    </Panel>
    <Panel name="Descrição e história" variant="painel-lilas">
      <h3>Descrição</h3><p className="perfil-texto">{profile.description||'Sem descrição registrada.'}</p>
      <h3>História</h3><p className="perfil-texto">{profile.history||'Sem história registrada.'}</p>
    </Panel>
  </>
}
