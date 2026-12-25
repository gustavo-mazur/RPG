import {Mesh,Texture,type BufferGeometry,type Material,type Object3D} from 'three'
import {afterEach,beforeEach,expect,it,vi} from 'vitest'

// Sem placa de vídeo no teste: o renderizador de mentira anota o que foi enviado e a cena precisa devolver tudo.
const usados=new Set<BufferGeometry|Material|Texture>(),soltos=new Set<unknown>()
const placa={dispose:vi.fn(),forceContextLoss:vi.fn(),render:vi.fn()}
const anotar=(x:BufferGeometry|Material|Texture)=>{
  if(usados.has(x))return
  usados.add(x)
  ;(x as Texture).addEventListener('dispose',()=>soltos.add(x))
}
vi.mock('three',async original=>{
  const three=await original<typeof import('three')>()
  return {...three,
    PMREMGenerator:class{fromScene(){return {texture:new three.Texture(),dispose:vi.fn()}}dispose(){}},
    WebGLRenderer:class{
      shadowMap={};info={memory:{},render:{}};domElement=document.createElement('canvas')
      setPixelRatio(){}setSize(){}initTexture(t:Texture){anotar(t)}
      compileAsync(){return Promise.resolve()}
      dispose=placa.dispose;forceContextLoss=placa.forceContextLoss
      render(cena:Object3D){
        placa.render()
        cena.traverse(o=>{if(o instanceof Mesh){
          anotar(o.geometry);anotar(o.material)
          for(const v of Object.values(o.material))if(v instanceof Texture&&v!==(cena as never as {environment:Texture}).environment)anotar(v)
        }})
      }
    }}
})
import {criarCena} from './cena'

const nada=():unknown=>new Proxy(()=>{},{get:(_,k)=>k==='data'?new Uint8ClampedArray(4):nada(),set:()=>true,apply:()=>nada()})
let ouvintes:Map<string,number>
const tela=()=>({style:{},width:0,height:0,getContext:nada,remove:vi.fn(),
  addEventListener:(n:string)=>ouvintes.set(n,(ouvintes.get(n)??0)+1),removeEventListener:(n:string)=>ouvintes.set(n,(ouvintes.get(n)??0)-1)})
beforeEach(()=>{
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout','performance']})
  ouvintes=new Map();usados.clear();soltos.clear();vi.clearAllMocks()
  vi.stubGlobal('requestAnimationFrame',(f:(t:number)=>void)=>setTimeout(()=>f(performance.now()),16))
  vi.stubGlobal('cancelAnimationFrame',(n:number)=>clearTimeout(n))
  vi.stubGlobal('window',globalThis);vi.stubGlobal('document',{createElement:tela});vi.stubGlobal('Path2D',class{})
})
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()})

const abrir=()=>{
  const cena=criarCena({append:vi.fn()} as never,{perdeu:vi.fn(),voltou:vi.fn()})
  cena.vestir({custo:3,motivo:'M1 1L5 5',inscricao:'Nome',cor:'#fff',conjuracao:'pronto'})
  cena.medir(545,262)
  return cena
}
const dados=[{faces:20,valor:17,mantido:true},{faces:6,valor:2,mantido:false}] as const

it('avisa quando para, fica sem desenhar em repouso e devolve tudo ao fechar',()=>{
  const cena=abrir(),fim=vi.fn()
  cena.rolar([...dados],fim)
  vi.advanceTimersByTime(6000)
  expect(fim).toHaveBeenCalledTimes(1)
  const antes=placa.render.mock.calls.length
  vi.advanceTimersByTime(3000)
  expect(placa.render).toHaveBeenCalledTimes(antes)
  cena.medir(360,360);vi.advanceTimersByTime(3000)
  cena.liberar()
  expect(usados.size).toBeGreaterThan(20)
  expect([...usados].filter(x=>!soltos.has(x))).toEqual([])
  expect(placa.dispose).toHaveBeenCalled();expect(placa.forceContextLoss).toHaveBeenCalled()
  expect([...ouvintes.values()].every(n=>n===0)).toBe(true)
  expect(vi.getTimerCount()).toBe(0)
})
it('trocar o conjunto redesenha o lance parado sem concluir de novo',()=>{
  const cena=abrir(),fim=vi.fn()
  cena.reduzir(true);cena.rolar([...dados],fim);vi.advanceTimersByTime(3000)
  const antes=placa.render.mock.calls.length
  cena.trocarConjunto('astrolabio');vi.advanceTimersByTime(100)
  cena.trocarConjunto('circuito');vi.advanceTimersByTime(100)
  expect(placa.render).toHaveBeenCalledTimes(antes+2)
  expect(fim).toHaveBeenCalledTimes(1)
  cena.liberar()
})
it('fechar no meio do lance não avisa nem deixa relógio ligado',()=>{
  const cena=abrir(),fim=vi.fn()
  cena.rolar([...dados],fim);vi.advanceTimersByTime(150);cena.liberar()
  expect(vi.getTimerCount()).toBe(0)
  vi.advanceTimersByTime(5000)
  expect(fim).not.toHaveBeenCalled()
})
it('com movimento reduzido vai direto ao fim',()=>{
  const cena=abrir(),fim=vi.fn()
  cena.reduzir(true);cena.rolar([...dados],fim);vi.advanceTimersByTime(400)
  expect(fim).toHaveBeenCalledTimes(1)
  cena.liberar()
})
it('escondida, a cena não desenha',()=>{
  const cena=abrir();vi.advanceTimersByTime(500)
  cena.mostrarNaTela(false)
  const antes=placa.render.mock.calls.length
  cena.rolar([...dados]);vi.advanceTimersByTime(3000)
  expect(placa.render).toHaveBeenCalledTimes(antes)
  cena.liberar()
})
it('cada pessoa tem o seu lance: avisa por grupo, e mudar só o dado que conta não joga de novo',()=>{
  const cena=abrir(),parou=vi.fn(),g=(id:string,vez=1)=>({id,vez,dados:[...dados],conjunto:'circuito' as const,cor:'azul' as const})
  cena.porGrupos([g('ana'),g('bia')],parou);vi.advanceTimersByTime(6000)
  expect(parou.mock.calls.map(c=>c[0]).sort()).toEqual(['ana','bia'])
  cena.porGrupos([{...g('ana'),dados:dados.map(d=>({...d,mantido:true}))},g('bia'),g('caio')],parou);vi.advanceTimersByTime(6000)
  expect(parou).toHaveBeenCalledTimes(3)
  cena.porGrupos([g('ana',2)],parou);vi.advanceTimersByTime(6000)
  expect(parou).toHaveBeenLastCalledWith('ana',2);expect(parou).toHaveBeenCalledTimes(4)
  cena.porGrupos([],parou);vi.advanceTimersByTime(1000);cena.liberar()
  expect([...usados].filter(x=>!soltos.has(x))).toEqual([])
  expect(vi.getTimerCount()).toBe(0)
})
it('a caixa que muda de forma antes de o lance sair não perde a queda nem o aviso',()=>{
  const cena=abrir(),parou=vi.fn()
  cena.porGrupos([{id:'ana',vez:1,dados:[...dados],conjunto:'astrolabio'}],parou)
  cena.medir(360,190);vi.advanceTimersByTime(6000)
  expect(parou).toHaveBeenCalledTimes(1);cena.liberar()
})
