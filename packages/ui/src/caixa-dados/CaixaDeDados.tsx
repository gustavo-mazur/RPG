'use client'

import {useEffect,useImperativeHandle,useRef,useState,type Ref} from 'react'
import {CaixaPlana} from './CaixaPlana'
import type {Cena} from './cena'
import {MOTIVO_PADRAO,pesosDe,type Conjuracao} from './selo'

export type {Conjuracao}
export type Conjunto='circuito'|'astrolabio'
export type Dado={faces:4|6|8|10|12|20,valor:number,mantido:boolean}
/** `id` novo joga os dados de novo. Com o mesmo `id`, mudar `mantido` só acende ou apaga. */
export type LanceSorteado={id:string|number,dados:Dado[]}
export type ControleDaCaixa={pular:()=>void}

type Props={
  conjunto?:Conjunto
  lance?:LanceSorteado|null
  /** Custo da conjuração em PE, de 1 a 12: um segmento do anel para cada. */
  custo?:number
  /** Sinal da Essência: caminho SVG de traço, em caixa de 24 × 24. */
  motivo?:string
  /** Nome que dá a volta no selo, na escrita do jogo. */
  inscricao?:string
  /** Cor da Essência para fundo escuro. */
  cor?:string
  conjuracao?:Conjuracao
  /** Sem o valor, segue a preferência do sistema. */
  reduzirMovimento?:boolean
  /** Os dados pararam, ou alguém pulou. O resultado em texto não deve esperar por isto. */
  aoTerminar?:()=>void
  className?:string
  ref?:Ref<ControleDaCaixa>
}

const SEM_DADOS:Dado[]=[]
const mesmaJogada=(a:LanceSorteado|null,b:LanceSorteado|null)=>a?.id===b?.id

export function CaixaDeDados({conjunto='circuito',lance=null,custo=1,motivo=MOTIVO_PADRAO,inscricao='A Convergência',cor='#D9A6F0',conjuracao='pronto',reduzirMovimento,aoTerminar,className,ref}:Props){
  const caixa=useRef<HTMLDivElement>(null),cena=useRef<Cena|null>(null)
  const [em3d,setEm3d]=useState<'carregando'|'pronto'|'plano'>('carregando')
  const [rolando,setRolando]=useState(false)
  const avisar=useRef(aoTerminar)
  useEffect(()=>{avisar.current=aoTerminar})
  useImperativeHandle(ref,()=>({pular:()=>cena.current?.pular()}),[])

  useEffect(()=>{
    const alvo=caixa.current!
    let viva=true,perdas=0,observar:ResizeObserver|undefined,naTela:IntersectionObserver|undefined,dentro=true
    const conferir=()=>cena.current?.mostrarNaTela(dentro&&!document.hidden)
    const desligar=()=>{
      observar?.disconnect();naTela?.disconnect();document.removeEventListener('visibilitychange',conferir)
      cena.current?.liberar();cena.current=null
    }
    import('./cena').then(({criarCena})=>{
      if(!viva)return
      cena.current=criarCena(alvo,{
        // Na segunda perda de contexto o 3D não volta: a placa de vídeo não está dando conta.
        perdeu(){setEm3d('plano');setRolando(false);if(++perdas>1)desligar()},
        voltou(){setEm3d('pronto')},
      })
      observar=new ResizeObserver(()=>cena.current?.medir(alvo.clientWidth,alvo.clientHeight));observar.observe(alvo)
      // Os avisos podem chegar juntos, como quando o painel entra deslizando: vale o último.
      naTela=new IntersectionObserver(avisos=>{dentro=avisos[avisos.length-1].isIntersecting;conferir()});naTela.observe(alvo)
      document.addEventListener('visibilitychange',conferir)
      cena.current.medir(alvo.clientWidth,alvo.clientHeight)
      setEm3d('pronto')
    }).catch(()=>{if(viva){desligar();setEm3d('plano')}})
    return ()=>{viva=false;desligar()}
  },[])

  useEffect(()=>{cena.current?.trocarConjunto(conjunto)},[em3d,conjunto])
  useEffect(()=>{cena.current?.vestir({custo,motivo,inscricao,cor,conjuracao})},[em3d,custo,motivo,inscricao,cor,conjuracao])

  useEffect(()=>{
    if(reduzirMovimento!==undefined){cena.current?.reduzir(reduzirMovimento);return}
    const preferencia=matchMedia('(prefers-reduced-motion: reduce)'),aplicar=()=>cena.current?.reduzir(preferencia.matches)
    aplicar();preferencia.addEventListener('change',aplicar)
    return ()=>preferencia.removeEventListener('change',aplicar)
  },[em3d,reduzirMovimento])

  const jogada=useRef<LanceSorteado|null>(null),pendente=useRef(false)
  useEffect(()=>{
    if(em3d==='carregando')return
    const nova=!mesmaJogada(jogada.current,lance)
    jogada.current=lance
    const terminar=()=>{if(pendente.current){pendente.current=false;setRolando(false);avisar.current?.()}}
    if(nova){
      pendente.current=!!lance?.dados.length
      setRolando(pendente.current&&em3d==='pronto')
      // Com o contexto perdido a cena também recebe o lance, para estar em dia se ele voltar.
      cena.current?.rolar(lance?.dados??SEM_DADOS,terminar)
    }
    if(em3d==='plano')terminar()
    else if(!nova&&lance)cena.current?.destacar(lance.dados.map(d=>d.mantido))
  },[em3d,lance])

  return <div ref={caixa} className={className} data-rolando={rolando||undefined} style={{position:'relative',overflow:'hidden',width:'100%',height:'100%'}}>
    {em3d!=='pronto'&&<CaixaPlana conjunto={conjunto} dados={lance?.dados??SEM_DADOS} custo={custo} motivo={motivo} inscricao={inscricao} cor={cor} pesos={pesosDe(conjuracao)}/>}
    {rolando&&<button type="button" aria-label="Pular a animação dos dados" title="Pular" onClick={()=>cena.current?.pular()}
      style={{position:'absolute',inset:0,zIndex:1,width:'100%',height:'100%',padding:0,border:0,background:'none',cursor:'pointer'}}/>}
  </div>
}
