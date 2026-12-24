import {CircleGeometry,Group,Mesh,MeshBasicMaterial,Quaternion,Scene,Vector3,WebGLRenderer,type BufferGeometry,type DataTexture,type ShaderMaterial} from 'three'
import type {Conjunto} from './CaixaDeDados'
import {criarBandeja} from './bandeja'
import {enquadrar} from './enquadro'
import {PASSO,lancar,type Lance} from './lance'
import {contornoDoDado,esmalte,sombraDoDado} from './esmalte'
import {gravura} from './gravura'
import {malhaDe} from './malha'
import {pintorDoSelo} from './pintura'
import {RAIO_DO_SELO,pesosDe,selo,type Conjuracao,type Pesos} from './selo'
import {solido,type Faces} from './solidos'
import {endireitar,malhasNoFim,noInstante} from './trajeto'

export type DadoDaCena={faces:Faces,valor:number,mantido:boolean}
export type AparenciaDoSelo={custo:number,motivo:string,inscricao:string,cor:string,conjuracao:Conjuracao}

/** O trajeto toca um pouco mais rápido que o cálculo: a mesma queda, com gravidade maior. */
const RITMO=1.25
const FATIA=7
const suave=(t:number)=>t*t*(3-2*t)
const mover=(de:number,ate:number,passo:number)=>de<ate?Math.min(ate,de+passo):Math.max(ate,de-passo)

/** As três malhas dividem a mesma forma: o corpo, o contorno em volta e a sombra no fundo. */
type Peca={malhas:Mesh<BufferGeometry,ShaderMaterial>[],pele:ReturnType<typeof esmalte>,dentro:Quaternion,mantido:boolean}

export function criarCena(alvo:HTMLElement,avisos:{perdeu:()=>void,voltou:()=>void}){
  const renderer=new WebGLRenderer({antialias:true,alpha:true})
  const canvas=renderer.domElement
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block'
  alvo.append(canvas)

  const cena=new Scene(),dados=new Group(),contorno=contornoDoDado(),sombra=sombraDoDado()
  cena.add(dados)
  // Forma e textura de cada tipo de dado: feitas uma vez e usadas em todos os lances.
  const moldes=new Map<Faces,{geometria:BufferGeometry,gravacao:DataTexture}>(),emPreparo=new Map<Faces,ReturnType<typeof gravura>>()
  /** Adianta um molde até o prazo. Devolve nada se faltou tempo. */
  function preparar(f:Faces,prazo:number){
    if(!moldes.has(f)){
      if(!emPreparo.has(f))emPreparo.set(f,gravura(f))
      for(;;){
        const r=emPreparo.get(f)!.next()
        if(r.done){moldes.set(f,{geometria:malhaDe(f),gravacao:r.value});emPreparo.delete(f);break}
        if(performance.now()>prazo)return
      }
    }
    return moldes.get(f)
  }
  const molde=(f:Faces)=>preparar(f,Infinity)!

  /** Prepara os seis dados aos poucos, com a caixa parada, para o primeiro lance não engasgar. */
  function aquecer(faltam:Faces[]){
    if(morta||!faltam.length)return
    const m=preparar(faltam[0],performance.now()+FATIA)
    if(!m){aquecendo=window.setTimeout(()=>aquecer(faltam),8);return}
    renderer.initTexture(m.gravacao)
    if(faltam[0]===20&&palco){
      const {material}=esmalte(m.gravacao,new Vector3(0,1,0)),provas=[material,contorno,sombra].map(x=>new Mesh(m.geometria,x))
      cena.add(...provas)
      // Sem render: só a compilação dos materiais.
      renderer.compileAsync(cena,palco.camera).finally(()=>material.dispose())
      cena.remove(...provas)
    }
    aquecendo=window.setTimeout(()=>aquecer(faltam.slice(1)),40)
  }

  let conjunto:Conjunto='circuito'
  let palco:ReturnType<typeof montar>|null=null
  let aparencia:AparenciaDoSelo|null=null
  let pesos:Pesos=pesosDe('pronto'),recuo=0
  let pecas:Peca[]=[],lance:Lance|null=null,quadro=0,terminou:(()=>void)|null=null
  let pedido:DadoDaCena[]=[],vez=0,calculando=0,aquecendo=0
  let parado=false,visivel=true,quadroPedido=0,antes=0,morta=false

  function montar(largura:number,altura:number){
    const e=enquadrar(largura/altura),{poco}=e
    const bandeja=criarBandeja(e.oval)
    sombra.uniforms.uPoco.value.set(poco.x,poco.z)
    const plano=new CircleGeometry(1,96).rotateX(-Math.PI/2).scale(poco.x,1,poco.z)
    const unidade=Math.min(poco.z,poco.x)/RAIO_DO_SELO
    const pintor=pintorDoSelo(aparencia?.cor??'#D9A6F0',poco.x/unidade,poco.z/unidade)
    const matSelo=new MeshBasicMaterial({map:pintor.mapa,transparent:true,depthWrite:false})
    const chao=new Mesh(plano,matSelo),grupo=new Group().add(bandeja.malha,chao)
    cena.add(grupo)
    return {...e,pintor,matSelo,cor:aparencia?.cor,largura,altura,liberar(){
      cena.remove(grupo);bandeja.liberar();plano.dispose();pintor.mapa.dispose();matSelo.dispose()
    }}
  }

  function pintarSelo(){
    if(!palco||!aparencia)return
    palco.pintor.pintar(selo({...aparencia,pesos:{sucesso:suave(pesos.sucesso),falha:suave(pesos.falha),interrupcao:suave(pesos.interrupcao)}}))
  }

  const pos=new Vector3(),giro=new Quaternion()
  function posicionar(){
    if(!lance)return
    pecas.forEach((p,i)=>{
      noInstante(lance!.trajetos[i],quadro,pos,giro)
      giro.multiply(p.dentro)
      for(const m of p.malhas){m.position.copy(pos);m.quaternion.copy(giro)}
    })
  }
  function limparPecas(){
    for(const p of pecas)p.pele.material.dispose()
    dados.clear();pecas=[];lance=null
  }

  const rolando=()=>!!lance&&quadro<lance.quadros-1
  /** Avança o que estiver mudando. Devolve se ainda falta alguma coisa. */
  function avancar(dt:number){
    let falta=false
    if(lance){
      if(rolando()){
        quadro=parado?lance.quadros-1:Math.min(lance.quadros-1,quadro+dt*RITMO/PASSO)
        posicionar()
        falta=true
        if(!rolando())concluir()
      }else for(const p of pecas){
        const {uFoco,uApagado}=p.pele.uniformes,apagado=p.mantido?0:1
        if(uFoco.value===1&&uApagado.value===apagado)continue
        uFoco.value=parado?1:mover(uFoco.value,1,dt/.25)
        uApagado.value=parado?apagado:mover(uApagado.value,apagado,dt/.25)
        falta=true
      }
    }
    if(aparencia&&palco){
      const meta=pesosDe(aparencia.conjuracao)
      let mudou=false
      for(const k of ['sucesso','falha','interrupcao'] as const)if(pesos[k]!==meta[k]){
        pesos={...pesos,[k]:parado?meta[k]:mover(pesos[k],meta[k],dt/.65)};mudou=true
      }
      if(mudou){pintarSelo();falta=true}
      const longe=pecas.length?1:0
      if(recuo!==longe){recuo=parado?longe:mover(recuo,longe,dt/.35);falta=true}
      palco.matSelo.opacity=1-.55*suave(recuo)
    }
    return falta
  }
  function concluir(){const f=terminou;terminou=null;f?.()}

  function pedir(){
    if(quadroPedido||morta||!visivel||!palco)return
    quadroPedido=requestAnimationFrame(agora=>{
      quadroPedido=0
      const falta=avancar(antes?Math.min(.05,(agora-antes)/1000):1/60)
      renderer.render(cena,palco!.camera)
      antes=falta?agora:0
      if(falta)pedir()
    })
  }

  function mostrar(bruto:Lance,noFim:boolean){
    limparPecas()
    const novo=endireitar(bruto,pedido),giros=malhasNoFim(novo,pedido)
    lance=novo;quadro=noFim?novo.quadros-1:0
    pecas=pedido.map((d,i)=>{
      const m=molde(d.faces),pele=esmalte(m.gravacao,solido(d.faces).faces.find(f=>f.valor===d.valor)!.normal)
      pele.uniformes.uArcano.value=conjunto==='astrolabio'
      const malhas=[pele.material,contorno,sombra].map(x=>new Mesh(m.geometria,x))
      for(const x of malhas){x.scale.setScalar(novo.escala);x.frustumCulled=false}
      dados.add(...malhas)
      return {malhas,pele,mantido:d.mantido,dentro:giros[i]}
    })
    posicionar()
    if(noFim)concluir()
    pedir()
  }

  /** Calcula o lance em fatias curtas, para a tela continuar respondendo. */
  function calcular(noFim:boolean){
    clearTimeout(calculando)
    if(!palco||!pedido.length)return
    const minha=++vez,conta=lancar(pedido.map(d=>d.faces),palco.arena)
    const fatia=()=>{
      if(minha!==vez||morta)return
      const ate=performance.now()+FATIA
      for(const d of pedido)if(!preparar(d.faces,ate)){calculando=window.setTimeout(fatia);return}
      for(;;){
        const r=conta.next()
        if(r.done)return mostrar(r.value,noFim||parado)
        if(performance.now()>ate)break
      }
      calculando=window.setTimeout(fatia)
    }
    fatia()
  }

  const perdeu=()=>avisos.perdeu(),voltou=()=>{avisos.voltou();pedir()}
  canvas.addEventListener('webglcontextlost',perdeu)
  canvas.addEventListener('webglcontextrestored',voltou)

  return {
    medir(largura:number,altura:number){
      if(!largura||!altura||(palco?.largura===largura&&palco.altura===altura))return
      if(!palco)aquecendo=window.setTimeout(()=>aquecer([20,6,8,10,12,4]),200)
      const outraForma=!palco||Math.abs(palco.largura/palco.altura-largura/altura)>.01
      // Sempre em dobro: em tela comum, o contorno e os circuitos ficariam serrilhados.
      renderer.setPixelRatio(2)
      renderer.setSize(largura,altura,false)
      if(outraForma){
        palco?.liberar()
        palco=montar(largura,altura)
        pintarSelo()
        // As paredes mudaram de lugar: os dados caem de novo, já parados.
        if(lance)calcular(true)
      }else Object.assign(palco!,{largura,altura})
      pedir()
    },
    rolar(novos:DadoDaCena[],aoTerminar?:()=>void){
      pedido=novos;terminou=aoTerminar??null
      vez++;clearTimeout(calculando)
      if(novos.length)calcular(false)
      else limparPecas()
      pedir()
    },
    trocarConjunto(novo:Conjunto){
      conjunto=novo
      for(const p of pecas)p.pele.uniformes.uArcano.value=novo==='astrolabio'
      pedir()
    },
    destacar(mantidos:boolean[]){
      pedido=pedido.map((d,i)=>({...d,mantido:mantidos[i]}))
      pecas.forEach((p,i)=>{p.mantido=mantidos[i]})
      pedir()
    },
    pular(){if(lance&&rolando()){quadro=lance.quadros-1;posicionar();concluir();pedir()}},
    vestir(nova:AparenciaDoSelo){
      const primeira=!aparencia
      aparencia=nova
      if(primeira)pesos=pesosDe(nova.conjuracao)
      if(palco&&palco.cor!==nova.cor){const {largura,altura}=palco;palco.liberar();palco=montar(largura,altura)}
      pintarSelo();pedir()
    },
    reduzir(sim:boolean){parado=sim;pedir()},
    mostrarNaTela(sim:boolean){visivel=sim;antes=0;if(sim)pedir();else {cancelAnimationFrame(quadroPedido);quadroPedido=0}},
    liberar(){
      morta=true;vez++;clearTimeout(calculando);clearTimeout(aquecendo);cancelAnimationFrame(quadroPedido)
      canvas.removeEventListener('webglcontextlost',perdeu)
      canvas.removeEventListener('webglcontextrestored',voltou)
      limparPecas();palco?.liberar();palco=null
      moldes.forEach(m=>{m.geometria.dispose();m.gravacao.dispose()});moldes.clear();emPreparo.clear()
      contorno.dispose();sombra.dispose()
      renderer.dispose();renderer.forceContextLoss();canvas.remove()
    },
  }
}
export type Cena=ReturnType<typeof criarCena>
