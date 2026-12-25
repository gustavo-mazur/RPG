import type {DiceColor} from '@rpg/schemas'
import {CircleGeometry,Group,Mesh,MeshBasicMaterial,Quaternion,Scene,Vector3,WebGLRenderer,type BufferGeometry,type DataTexture,type ShaderMaterial} from 'three'
import type {Conjunto} from './CaixaDeDados'
import {criarBandeja} from './bandeja'
import {enquadrar} from './enquadro'
import {PASSO,lancar,type Lance} from './lance'
import {contornoDoDado,esmalte,sombraDoDado} from './esmalte'
import {gravura} from './gravura'
import {INTEIRO,lugares,type Lugar} from './lugares'
import {malhaDe} from './malha'
import {pintorDoSelo} from './pintura'
import {RAIO_DO_SELO,pesosDe,selo,type Conjuracao,type Pesos} from './selo'
import {solido,type Faces} from './solidos'
import {endireitar,malhasNoFim,noInstante} from './trajeto'

export type DadoDaCena={faces:Faces,valor:number,mantido:boolean}
/** Os dados de uma pessoa, na cor dela. `vez` nova joga de novo. */
export type GrupoDaCena={id:string,vez:string|number,dados:DadoDaCena[],conjunto:Conjunto,cor?:DiceColor|null,/** Já tinham caído: aparecem parados. */parado?:boolean}
export type AparenciaDoSelo={custo:number,motivo:string,inscricao:string,cor:string,conjuracao:Conjuracao}

/** O trajeto toca um pouco mais rápido que o cálculo: a mesma queda, com gravidade maior. */
const RITMO=1.25
const FATIA=7
const suave=(t:number)=>t*t*(3-2*t)
const mover=(de:number,ate:number,passo:number)=>de<ate?Math.min(ate,de+passo):Math.max(ate,de-passo)

/** As três malhas dividem a mesma forma: o corpo, o contorno em volta e a sombra no fundo. */
type Peca={malhas:Mesh<BufferGeometry,ShaderMaterial>[],pele:ReturnType<typeof esmalte>,dentro:Quaternion,mantido:boolean}
/**
 * Um lance e os dados dele. A conta é sempre a da caixa inteira; `onde` encolhe o resultado para o lugar da pessoa,
 * e por isso um grupo nunca bate no outro nem precisa ser jogado de novo quando chega mais gente.
 */
type Grupo={
  pedido:DadoDaCena[],pecas:Peca[],lance:Lance|null,quadro:number,terminou:(()=>void)|null
  vez:number,calculando:number,noFim:boolean,chave:string|number,conjunto:Conjunto|null,cor?:DiceColor|null
  lugar:Lugar,onde:Lugar
}
const vazio=():Grupo=>({pedido:[],pecas:[],lance:null,quadro:0,terminou:null,vez:0,calculando:0,noFim:false,chave:'',conjunto:null,lugar:INTEIRO,onde:INTEIRO})
/** Quadros da entrada por fora da caixa, antes de o primeiro dado tocar o fundo. */
const ENTRADA=34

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
  /** Os próprios dados, e os de cada pessoa da campanha. */
  const meu=vazio(),pessoas=new Map<string,Grupo>()
  const todos=()=>[meu,...pessoas.values()]
  let corMinha:DiceColor|null=null,aquecendo=0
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
  function posicionar(g:Grupo){
    if(!g.lance||!palco)return
    const {arena}=palco,{x,z,raio}=g.onde,encolhido=raio<1
    // Encolhido, o começo do lance cairia no lugar do vizinho: a pessoa joga de fora da caixa, do lado em que o lance já vinha.
    const falta=encolhido?Math.max(0,1-g.quadro/ENTRADA)**2:0,lado=Math.sign(g.lance.trajetos[0]?.[0]??1)||1,fora=falta*lado*arena.x*1.7
    g.pecas.forEach((p,i)=>{
      noInstante(g.lance!.trajetos[i],g.quadro,pos,giro)
      giro.multiply(p.dentro)
      pos.multiplyScalar(raio);pos.x+=x*arena.x+fora;pos.z+=z*arena.z
      if(falta)pos.y+=falta*3
      for(const m of p.malhas){m.position.copy(pos);m.quaternion.copy(giro);m.scale.setScalar(g.lance!.escala*raio)}
    })
  }
  function limparPecas(g:Grupo){
    for(const p of g.pecas){p.pele.material.dispose();dados.remove(...p.malhas)}
    g.pecas=[];g.lance=null
  }
  /** Leva o grupo ao lugar dele quando alguém chega ou sai. Devolve se ainda falta. */
  function deslizar(g:Grupo,dt:number){
    const {onde:o,lugar:l}=g
    if(o===l)return false
    const k=1-Math.exp(-dt*9),perto=Math.abs(o.x-l.x)+Math.abs(o.z-l.z)+Math.abs(o.raio-l.raio)<.002
    g.onde=parado||perto?l:{x:o.x+(l.x-o.x)*k,z:o.z+(l.z-o.z)*k,raio:o.raio+(l.raio-o.raio)*k}
    posicionar(g)
    return true
  }

  const rolando=(g:Grupo)=>!!g.lance&&g.quadro<g.lance.quadros-1
  /** Avança o que estiver mudando. Devolve se ainda falta alguma coisa. */
  function avancar(dt:number){
    let falta=false
    for(const g of todos()){
      if(!g.lance)continue
      if(deslizar(g,dt))falta=true
      if(rolando(g)){
        g.quadro=parado?g.lance.quadros-1:Math.min(g.lance.quadros-1,g.quadro+dt*RITMO/PASSO)
        posicionar(g)
        falta=true
        if(!rolando(g))concluir(g)
      }else for(const p of g.pecas){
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
      const longe=todos().some(g=>g.pecas.length)?1:0
      if(recuo!==longe){recuo=parado?longe:mover(recuo,longe,dt/.35);falta=true}
      palco.matSelo.opacity=1-.55*suave(recuo)
    }
    return falta
  }
  function concluir(g:Grupo){const f=g.terminou;g.terminou=null;f?.()}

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

  function mostrar(g:Grupo,bruto:Lance){
    limparPecas(g)
    const {pedido}=g,noFim=g.noFim||parado,novo=endireitar(bruto,pedido),giros=malhasNoFim(novo,pedido)
    g.lance=novo;g.quadro=noFim?novo.quadros-1:0
    g.pecas=pedido.map((d,i)=>{
      const m=molde(d.faces),pele=esmalte(m.gravacao,solido(d.faces).faces.find(f=>f.valor===d.valor)!.normal)
      pele.pintar(g.conjunto??conjunto,g.conjunto?g.cor:corMinha)
      const malhas=[pele.material,contorno,sombra].map(x=>new Mesh(m.geometria,x))
      for(const x of malhas)x.frustumCulled=false
      dados.add(...malhas)
      return {malhas,pele,mantido:d.mantido,dentro:giros[i]}
    })
    posicionar(g)
    if(noFim)concluir(g)
    pedir()
  }

  /** Calcula o lance em fatias curtas, para a tela continuar respondendo. */
  function calcular(g:Grupo,noFim:boolean){
    clearTimeout(g.calculando)
    g.noFim=noFim
    if(!palco||!g.pedido.length)return
    const minha=++g.vez,conta=lancar(g.pedido.map(d=>d.faces),palco.arena)
    const fatia=()=>{
      if(minha!==g.vez||morta)return
      const ate=performance.now()+FATIA
      for(const d of g.pedido)if(!preparar(d.faces,ate)){g.calculando=window.setTimeout(fatia);return}
      for(;;){
        const r=conta.next()
        if(r.done)return mostrar(g,r.value)
        if(performance.now()>ate)break
      }
      g.calculando=window.setTimeout(fatia)
    }
    fatia()
  }
  function parar(g:Grupo){g.vez++;clearTimeout(g.calculando)}
  function destacar(g:Grupo,mantidos:boolean[]){
    g.pedido=g.pedido.map((d,i)=>({...d,mantido:mantidos[i]}))
    g.pecas.forEach((p,i)=>{p.mantido=mantidos[i]})
  }
  function repintar(g:Grupo){for(const p of g.pecas)p.pele.pintar(g.conjunto??conjunto,g.conjunto?g.cor:corMinha)}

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
        // Quem ainda estava sendo calculado ou no ar também precisa da caixa nova.
        for(const g of todos())if(g.pedido.length)calcular(g,!!g.lance||g.noFim)
      }else Object.assign(palco!,{largura,altura})
      pedir()
    },
    rolar(novos:DadoDaCena[],aoTerminar?:()=>void){
      parar(meu)
      meu.pedido=novos;meu.terminou=aoTerminar??null
      if(novos.length)calcular(meu,false)
      else limparPecas(meu)
      pedir()
    },
    /** Os dados das outras pessoas, todos de uma vez. Quem não está na lista sai da caixa. */
    porGrupos(lista:GrupoDaCena[],aoParar?:(id:string,vez:string|number)=>void){
      for(const [id,g] of pessoas)if(!lista.some(x=>x.id===id)){parar(g);limparPecas(g);pessoas.delete(id)}
      const nos=lugares(lista.length)
      lista.forEach((x,i)=>{
        let g=pessoas.get(x.id)
        const l=nos[i],nova=!g||g.chave!==x.vez
        if(!g)pessoas.set(x.id,g={...vazio(),lugar:l,onde:l})
        else if(g.lugar.x!==l.x||g.lugar.z!==l.z||g.lugar.raio!==l.raio){g.lugar=l;if(!g.lance)g.onde=l}
        const outraCor=g.conjunto!==x.conjunto||g.cor!==x.cor
        g.conjunto=x.conjunto;g.cor=x.cor
        if(nova){
          parar(g)
          Object.assign(g,{pedido:x.dados,chave:x.vez,terminou:()=>aoParar?.(x.id,x.vez)})
          calcular(g,!!x.parado)
        }else{
          destacar(g,x.dados.map(d=>d.mantido))
          if(outraCor)repintar(g)
        }
      })
      pedir()
    },
    trocarConjunto(novo:Conjunto,cor:DiceColor|null=null){
      conjunto=novo;corMinha=cor
      repintar(meu)
      pedir()
    },
    destacar(mantidos:boolean[]){destacar(meu,mantidos);pedir()},
    pular(){
      for(const g of todos())if(rolando(g)){g.quadro=g.lance!.quadros-1;posicionar(g);concluir(g)}
      pedir()
    },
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
      morta=true;todos().forEach(parar);clearTimeout(aquecendo);cancelAnimationFrame(quadroPedido)
      canvas.removeEventListener('webglcontextlost',perdeu)
      canvas.removeEventListener('webglcontextrestored',voltou)
      todos().forEach(limparPecas);palco?.liberar();palco=null
      moldes.forEach(m=>{m.geometria.dispose();m.gravacao.dispose()});moldes.clear();emPreparo.clear()
      contorno.dispose();sombra.dispose()
      renderer.dispose();renderer.forceContextLoss();canvas.remove()
    },
  }
}
export type Cena=ReturnType<typeof criarCena>
