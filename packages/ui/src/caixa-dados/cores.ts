import type {DiceColor,DiceSet} from '@rpg/schemas'

/** As cores do dado ficam só aqui. A cena e a versão plana leem daqui; trocar uma cor não refaz textura. */
export const CORES_DO_DADO={
  /** Plástico do dado. */
  corpo:'#F6DB08',
  /** Fundo do entalhe: algarismos, molduras e circuitos. */
  gravacao:'#14120C',
  /** Corpo da face que venceu, depois que o dado para. */
  realce:'#FFE81A',
  /** Entalhe das outras faces, depois que o dado para. */
  recuo:'#8F6A00',
  /** Corpo do dado que não conta no resultado. */
  fora:'#938A68',
  /** Lateral dele, só na versão plana. */
  foraMeia:'#746D52',
  /** Fio de luz nas arestas voltadas para cima. */
  fio:'#FFF694',
  /** Faixas chapadas das faces inclinadas, da menos à mais escura. */
  meia:'#E3C000',
  sombra:'#CDA400',
}

export type TintasDoDado=typeof CORES_DO_DADO

/** A cor de cada pessoa na campanha: o plástico do Circuito e a gema do Astrolábio. */
export const PALETA:Record<DiceColor,string>={
  amarelo:CORES_DO_DADO.corpo,azul:'#4C93FF',vermelho:'#FF4A3D',verde:'#43D65C',
  roxo:'#A77BFF',ciano:'#2FE0E6',rosa:'#FF51C8',branco:'#F1F3EE',
}
/** Uma cor só para cada conjunto, enquanto a pessoa não escolhe outra. */
const COR_DE_ORIGEM:Record<DiceSet,DiceColor>={circuito:'amarelo',astrolabio:'rosa'}
export const corOuOrigem=(conjunto:DiceSet,cor?:DiceColor|null)=>cor??COR_DE_ORIGEM[conjunto]
/** A cor dos ícones em volta da bandeja. */
export const corDosIcones=(conjunto:DiceSet,cor?:DiceColor|null)=>PALETA[corOuOrigem(conjunto,cor)]

const canais=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const hex=(c:number[])=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('')
/** De `a` até `b`, com `t` de 0 a 1. */
export const misturar=(a:string,b:string,t:number)=>{const x=canais(a),y=canais(b);return hex(x.map((v,i)=>v+(y[i]-v)*t))}

/** Os tons do Circuito em uma cor. O amarelo é o desenhado à mão; os outros seguem as mesmas distâncias. */
export function tintasDe(cor:DiceColor):TintasDoDado{
  if(cor==='amarelo')return CORES_DO_DADO
  const corpo=PALETA[cor],preto='#000000',fora=misturar(misturar(corpo,'#77777A',.62),preto,.16)
  return {
    corpo,gravacao:CORES_DO_DADO.gravacao,realce:misturar(corpo,'#FFFFFF',.14),recuo:misturar(corpo,preto,.45),
    fora,foraMeia:misturar(fora,preto,.2),fio:misturar(corpo,'#FFFFFF',.55),meia:misturar(corpo,preto,.1),sombra:misturar(corpo,preto,.2),
  }
}

/** Cópia dos tokens de `dossie/tokens.css`, porque a cena não lê variável CSS. Um teste confere. */
export const CORES_DA_CAIXA={
  tinta:'#05171a',
  folha:'#edebde',
  'folha-sombra':'#cfcdbd',
  chassi:'#07262a',
  'chassi-face':'#0f363b',
  'chassi-aresta':'#3f6568',
  'chassi-fundo':'#021316',
  metal:'#b9c6c8',
  'metal-luz':'#e6ecec',
  'metal-sombra':'#869a9d',
  trilho:'#95acab',
  'trilho-luz':'#cbd6d3',
}
export type CorDaCaixa=keyof typeof CORES_DA_CAIXA
