'use client'
import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Icone, Salvar } from '@rpg/ui/src/icones'
import SheetEditor from '@rpg/ui'
import type { Previa } from '@rpg/ui/src/kept'
import { useDesktop } from '@rpg/ui/src/layout'
import { ApiError, request, message, type Character, type User } from '../client'
import { Notes, QuickNotes } from './notes'
import { Profile, SharedProfile } from './profile'
import type { Pedido, Registro, Situacao } from '../../ficha/sessao'
import { useFicha } from '../../ficha/usar-ficha'

type Props = {id:string;user:User;back:()=>void}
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

const labels:Record<Situacao,string>={abrindo:'Abrindo…','nao-abriu':'Abrindo…',salva:'Alterações salvas',salvando:'Salvando…',
  aguardando:'Aguardando reconexão',conflito:'Falha ao salvar',recusada:'Falha ao salvar'}

export function Editor({id,user,back}:Props){
  const path='/characters/'+encodeURIComponent(id)
  const {sessao,estado}=useFicha(user.id,id)
  const {situacao,falha,personagem:record,ficha:sheet,previa,historico,reaberta:editing}=estado
  // Avisos que não são de salvamento, como não haver o que desfazer.
  const [notice,warn]=useState('')
  // No celular o menu mostra tudo; no computador, Compartilhar ou Histórico na coluna da direita.
  const [menu,toggle]=useState<false|'all'|'share'|'log'>(false)
  const [issued,show]=useState<Issued>()
  const [leaving,lock]=useState(false)
  const desktop=useDesktop()
  const loaded=!!record&&!!sheet
  const conflict=situacao==='conflito',refused=situacao==='recusada',retries=situacao==='aguardando'
  const busy=estado.ocupada||conflict
  // O histórico só é buscado enquanto aparece: no menu, na coluna da direita ou junto do Desfazer.
  const [logVisible,watch]=useState(false)
  const showLog=logVisible||menu==='log'||menu==='all'
  useEffect(()=>showLog?sessao.verHistorico():undefined,[showLog,sessao])
  const dirty=!!previa?.mudou
  useEffect(()=>{unsaved.current=dirty;return ()=>{unsaved.current=false}},[dirty])

  // Um pedido recusado diz o motivo; a falha de um pedido aceito aparece pela situação da ficha.
  function send(pedido:Pedido){
    warn(pedido.aceito?'':pedido.mensagem??'')
    return pedido.aceito
  }
  async function undo(){
    const result=await sessao.desfazer(last=>confirm('Desfazer “'+last.action+'”?'))
    // Conflito e recusa já aparecem pela situação.
    if(result.ok)warn('')
    else if(['sem-conexao','nada-a-desfazer'].includes(result.motivo))warn(result.mensagem)
  }
  const leave=async()=>{
    if(leaving)return
    if(dirty){
      if(!confirm('Descartar a edição sem salvar?'))return
      sessao.previa.cancelar()
      unsaved.current=false
    }
    if(!loaded||!estado.pendentes){back();return}
    lock(true)
    // Uma conexão travada não prende a pessoa na tela.
    await Promise.race([sessao.esvaziar(),new Promise(resolve=>setTimeout(resolve,3000))])
    lock(false)
    if(!sessao.estado().pendentes||confirm('Ainda há mudanças sem confirmação. Voltar à lista e retomar depois?'))back()
  }
  async function discard(){
    if(!confirm('Descartar as mudanças locais pendentes e abrir a última versão salva no servidor?'))return
    const result=await sessao.descartar()
    if(result.ok)location.reload()
    else warn(result.mensagem)
  }
  const failure=conflict||refused||situacao==='nao-abriu'?falha?.mensagem:''
  const issue=failure||notice
  const entries=(list:Registro[])=>list.length?list.map(op=><p key={op.id}>{op.action}<br/><small>{when(op.createdAt)}</small></p>):<p>Nenhuma ação registrada.</p>
  const side=menu==='log'?'log':menu?'share':undefined
  const extra=desktop&&side?{
    title:side==='log'?'Histórico':'Compartilhar',close:()=>toggle(false),
    content:side==='log'?<div className="d-historico">{entries(historico.registros)}</div>:<Share path={path} issued={issued} show={show}/>,
  }:undefined
  return <>
    <header className={'main-bar'+(desktop?' d-barra':'')}><div className="bar-inside">
      <button className="bar-button" onClick={leave}><Icone nome="voltar" tamanho={18}/> Fichas</button>
      {desktop&&<span className="wordmark">A Convergência</span>}
      <span className="save-status" role="status">{loaded&&<Salvar estado={situacao==='salva'?'salvo':situacao==='salvando'?'salvando':'falhou'} tamanho={15}/>}{labels[situacao]}</span>
      {desktop?<>
        <button className="bar-button" aria-expanded={side==='share'} disabled={!record} onClick={()=>toggle(side==='share'?false:'share')}><Icone nome="compartilhar" tamanho={17}/> Compartilhar</button>
        <button className="bar-button" aria-expanded={side==='log'} disabled={!record} onClick={()=>toggle(side==='log'?false:'log')}><Icone nome="historico" tamanho={17}/> Histórico</button>
      </>:<button aria-label="Menu da ficha" className="bar-button" aria-expanded={!!menu} onClick={()=>toggle(menu?false:'all')}><Icone nome={menu?'fechar':'menu'} tamanho={24}/></button>}
    </div></header>
    <main className={'workspace'+(desktop?' d-area':'')}>
      {estado.semArmazenamento&&<p className="danger">Armazenamento local indisponível. Aguarde o salvamento antes de sair.</p>}
      {(issue||retries)&&<section className="failure">
        <p role="alert">{issue||'Alterações pendentes. Tentaremos novamente ao recuperar a conexão.'}</p>
        {!loaded&&<button className="secondary" onClick={()=>location.reload()}>Recarregar</button>}
        {(retries||refused)&&<button className="secondary" onClick={sessao.tentarDeNovo}><Icone nome="tentar-novamente" tamanho={16}/> Tentar novamente</button>}
        {(conflict||refused)&&<><p>{refused&&'Suas mudanças continuam guardadas neste aparelho. '}Revise a ficha antes de descartar a cópia local.</p>
          <button className="secondary" onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}));a.download='ficha-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}>Baixar cópia local</button>
          <button className="secondary" onClick={discard}>Usar versão do servidor</button></>}
        {!failure&&notice&&loaded&&<button className="text-btn" onClick={()=>warn('')}>Fechar</button>}
      </section>}
      {record&&sheet&&<>
        {!desktop&&menu&&<section className="painel editor-menu"><h2 className="tarja">Ficha · {record.version}</h2><div className="miolo">
          <Share path={path} issued={issued} show={show}/>
          <h3><Icone nome="historico" tamanho={19}/> Histórico</h3>
          {historico.desfazivel&&<button className="link-button" disabled={busy||!!previa} onClick={undo}><Icone nome="desfazer" tamanho={16}/>Desfazer última ação</button>}
          {entries(historico.registros)}
        </div></section>}
        {editing&&<section className="help-box">
          <b>Editando uma ficha pronta</b>
          <p>Mude o que precisar e {desktop?'clique':'toque'} em Concluir edição na etapa 7, Revisão. O dano, os PE gastos e a Sobrecarga são mantidos.</p>
          <button className="secondary" disabled={busy} onClick={()=>{if(confirm('Cancelar a edição e voltar à ficha como estava antes?'))send(sessao.cancelarReabertura())}}><Icone nome="desfazer" tamanho={16}/> Cancelar edição</button>
        </section>}
        <SheetEditor key={String(record.active)} sheet={sheet} active={record.active} editing={editing} readOnly={conflict} locked={estado.ocupada} undoReady={historico.situacao==='atual'||historico.situacao==='falhou'} busy={busy}
          onChange={(v,action,conjuracao)=>send(action?sessao.agir(v,action,{conjuracao}):sessao.editar(v))}
          sessao={{espera:{all:estado.espera,set:sessao.esperar},previa:{...sessao.previa,atual:previa as Previa['atual'],salvar:()=>send(sessao.previa.salvar())},onHistorico:watch}}
          onComplete={()=>send(sessao.concluir())} onUndo={undo} log={historico.registros} extra={extra}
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
