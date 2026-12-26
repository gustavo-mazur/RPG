import type {DiceColor,DiceSet} from '@rpg/schemas'
import {BackSide,Color,Matrix3,ShaderMaterial,Vector2,Vector3,type Texture} from 'three'
import {astrolabio} from './astrolabio'
import {CORES_DA_CAIXA,CORES_DO_DADO,PALETA,corOuOrigem,tintasDe} from './cores'

const cor=(c:string)=>({value:new Color(c)})
/** Contorno preto em volta do dado, em unidades da cena. É o mesmo em dado grande ou pequeno. */
const TRACO=.1

const NEUTRO=new Vector3(.74,.81,.94)
/** Leva os rosas da gema para outra cor: o tom forte vira a cor pedida e o fraco clareia. O rosa fica como foi desenhado. */
function matizDe(cor:DiceColor){
  const m=new Matrix3()
  if(cor==='rosa')return m
  const {r,g,b}=new Color(PALETA[cor])
  return m.set(r,1,r*.25, g,1,g*.25, b,1,b*.25)
}

/**
 * Corpo do dado em tinta chapada: cada face tem um tom só, conforme o lado para onde olha, e a aresta é um fio.
 * As cores e os dois estados entram por uniforme, sem recompilar nem refazer textura.
 * `foco` acende a face vencedora e recua o entalhe das outras. `apagado` tira o dado da conta.
 */
export function esmalte(gravacao:Texture,vencedora:Vector3){
  const c=CORES_DO_DADO,uniformes={
    uArcano:{value:false},uGravacao:{value:gravacao},
    uCorpo:cor(c.corpo),uTinta:cor(c.gravacao),uRealce:cor(c.realce),uRecuo:cor(c.recuo),uFora:cor(c.fora),uFio:cor(c.fio),uMeia:cor(c.meia),uSombra:cor(c.sombra),
    uMatiz:{value:new Matrix3()},uVeu:{value:NEUTRO.clone()},uCorDaPessoa:cor('#FFFFFF'),uForca:{value:0},
    uVencedora:{value:vencedora},uFoco:{value:0},uApagado:{value:0},
  }
  const material=new ShaderMaterial({uniforms:uniformes,
    vertexShader:`
      varying vec2 vUv;varying vec3 vFace,vMundo;
      attribute vec3 inicio,fim;
      attribute float faixa;
      varying vec3 vInicio,vFim;
      varying float vFaixa;
      varying vec3 vPonto,vOlhar;
      void main(){
        vInicio=inicio;vFim=fim;vFaixa=faixa;
        vPonto=position;
        vOlhar=normalize(-modelViewMatrix[3].xyz*mat3(modelViewMatrix));
        vUv=uv;vFace=normal;vMundo=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D uGravacao;
      uniform vec3 uCorpo,uTinta,uRealce,uRecuo,uFora,uFio,uMeia,uSombra,uVencedora;
      uniform float uFoco,uApagado;
      varying vec2 vUv;varying vec3 vFace,vMundo;
      ${astrolabio}
      void main(){
        // A luz vem de cima da tela, um pouco à esquerda.
        float luz=dot(normalize(vMundo),normalize(vec3(-.22,.86,-.46)));
        float vence=smoothstep(.96,.995,dot(normalize(vFace),uVencedora));
        // As arestas apontam para o canto vazio da textura.
        bool aresta=vUv.x+vUv.y<1e-5;
        if(uArcano){
          gl_FragColor=vec4(resina(luz,vence,aresta),1.);
          #include <colorspace_fragment>
          return;
        }
        vec3 corpo=luz>.62?uCorpo:luz>.3?uMeia:uSombra;
        if(aresta)corpo=luz>.55?uFio:uSombra;
        else corpo=mix(corpo,uRealce,vence*uFoco);
        // O dado fora da conta usa as mesmas faixas, em cinza.
        corpo=mix(corpo,uFora*(dot(corpo,vec3(1.))/dot(uCorpo,vec3(1.))),uApagado);
        vec3 fundo=mix(uTinta,mix(uRecuo,uFora*.3,uApagado),(1.-vence)*uFoco);
        gl_FragColor=vec4(mix(corpo,fundo,aresta?0.:texture2D(uGravacao,vUv).r),1.);
        #include <colorspace_fragment>
      }`,
  })
  function pintar(conjunto:DiceSet,cor?:DiceColor|null){
    const qual=corOuOrigem(conjunto,cor),t=tintasDe(qual),u=uniformes,{r,g,b}=new Color(PALETA[qual])
    u.uArcano.value=conjunto==='astrolabio'
    for(const [alvo,tom] of [[u.uCorpo,t.corpo],[u.uTinta,t.gravacao],[u.uRealce,t.realce],[u.uRecuo,t.recuo],[u.uFora,t.fora],[u.uFio,t.fio],[u.uMeia,t.meia],[u.uSombra,t.sombra]] as const)alvo.value.set(tom)
    u.uCorDaPessoa.value.set(PALETA[qual]);u.uForca.value=cor?.85:0
    u.uMatiz.value=matizDe(qual)
    u.uVeu.value.copy(NEUTRO).lerp(new Vector3(r,g,b),.4)
  }
  return {material,uniformes,pintar}
}

/** Casca virada do avesso, um pouco maior que o dado: só a beira aparece, e vira o contorno. */
export const contornoDoDado=()=>new ShaderMaterial({side:BackSide,uniforms:{uCor:cor(CORES_DA_CAIXA.tinta)},
  vertexShader:`
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      p.xyz+=normalize(mat3(modelMatrix)*normal)*${TRACO};
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`
    uniform vec3 uCor;
    void main(){
      gl_FragColor=vec4(uCor,1.);
      #include <colorspace_fragment>
    }`,
})

/** O próprio dado achatado no fundo da caixa: sombra de borda dura. No ar ela se afasta; no chão, encosta. */
export const sombraDoDado=()=>new ShaderMaterial({uniforms:{uCor:cor(CORES_DA_CAIXA['chassi-fundo']),uPoco:{value:new Vector2(1,1)}},
  vertexShader:`
    varying vec2 vChao;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      p.xyz+=normalize(mat3(modelMatrix)*normal)*${TRACO};
      float alto=max(p.y,0.);
      vChao=vec2(p.x+alto*.1,p.z+alto*.38);
      gl_Position=projectionMatrix*viewMatrix*vec4(vChao.x,.012,vChao.y,1.);
    }`,
  fragmentShader:`
    uniform vec3 uCor;uniform vec2 uPoco;
    varying vec2 vChao;
    void main(){
      // O dado entra por cima da borda: a sombra só existe depois que ele chega ao poço.
      if(length(vChao/uPoco)>1.)discard;
      gl_FragColor=vec4(uCor,1.);
      #include <colorspace_fragment>
    }`,
})
