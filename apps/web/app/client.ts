import type { Sheet } from '@rpg/schemas'

export type User = {id:string;name:string;email:string}
export type Character = {id:string;name:string;active:boolean;version:string;revision:number;updatedAt:string;sheet:Sheet}
export type Entry = {id:string;action:string;createdAt:string}
export type Cast = {id:string;cardIds:string[];awaken:boolean;interrupted:boolean}

export class ApiError extends Error {
  constructor(public status:number, message:string){super(message)}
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
  if(!response.ok) throw new ApiError(response.status,Array.isArray(data?.message)? data.message.join(' '):data?.message||'Não foi possível concluir a operação.')
  return data as T
}
