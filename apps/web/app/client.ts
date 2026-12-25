import type { Sheet } from '@rpg/schemas'
import type { Crop } from './image'

export type User = {id:string;name:string;email:string}
export type Character = {id:string;name:string;active:boolean;version:string;revision:number;updatedAt:string;sheet:Sheet;portrait?:string|null;profile?:ProfileView;
  /** Etapa em que a criação parou, de 1 a 7. Só vem ao abrir a ficha e na lista. */
  step?:number}
export type ProfileView = {description:string;history:string;revision:number;portrait:{version:string;crop:Crop}|null}
export type CampaignSummary = {id:string;name:string;role:'master'|'player'}
export type Basic = {id:string;name:string;player:string;portrait:string|null;mine:boolean}
export type Vital = Basic & {active:boolean;pv:number;maxPv:number;pe:number;maxPe:number;overload:number;maxOverload:number;defense:number;conditions:string[];memberId:string}
export type CampaignView =
  | {id:string;name:string;role:'master';code:string;members:{id:string;name:string}[];characters:Vital[]}
  | {id:string;name:string;role:'player';masterName:string;characters:Basic[]}
export type Entry = {id:string;action:string;createdAt:string}
export type Cast = {id:string;cardIds:string[];awaken:boolean;interrupted:boolean}

export class ApiError extends Error {
  constructor(public status:number, message:string){super(message)}
}

const sessaoPerdida=new Set<()=>void>()
/** Avisa quando um pedido é recusado porque a sessão terminou. Devolve como parar de ouvir. */
export function aoPerderSessao(ouvinte:()=>void){
  sessaoPerdida.add(ouvinte)
  return ()=>{sessaoPerdida.delete(ouvinte)}
}
function recusar(path:string, status:number, texto:string):never{
  // Em /auth o 401 é senha errada, e não sessão terminada.
  if(status===401&&!path.startsWith('/auth/'))sessaoPerdida.forEach(avisar=>avisar())
  throw new ApiError(status,texto)
}
export const message = (e:unknown) => e instanceof Error ? e.message : 'Não foi possível concluir a ação.'

export async function request<T>(path:string, method='GET', body?:unknown, token?:string):Promise<T>{
  let response:Response
  try{
    response=await fetch('/api'+path,{
      method,credentials:'same-origin',cache:'no-store',
      headers:{'X-RPG':'1',...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},
      body:body?JSON.stringify(body):undefined, signal:AbortSignal.timeout(30000)
    })
  }catch{throw new ApiError(0,'Sem conexão com o servidor.')}
  const result=await response.text()
  let data
  try{data=result?JSON.parse(result):null}catch{throw new ApiError(502,'Resposta inválida do servidor.')}
  if(!response.ok) recusar(path,response.status,Array.isArray(data?.message)? data.message.join(' '):data?.message||'Não foi possível concluir a operação.')
  return data as T
}

/** As imagens saem da API como JPEG, fora do JSON de `request`. */
export async function requestImage(path:string, token?:string):Promise<Blob>{
  let response:Response
  try{
    response=await fetch('/api'+path,{
      credentials:'same-origin',headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(30000)
    })
  }catch{throw new ApiError(0,'Sem conexão com o servidor.')}
  if(!response.ok) recusar(path,response.status,'Não foi possível abrir a imagem.')
  return response.blob()
}
