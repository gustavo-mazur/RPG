import {StrictMode,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {CaixaDeDados,type Conjunto,type Conjuracao,type ControleDaCaixa,type Dado,type LanceSorteado} from '../../../../packages/ui/src/caixa-dados/CaixaDeDados'

type Faces=Dado['faces']
const COMBINACOES:[string,Faces[],number][]=[
  ['1d20',[20],1],['d20 + d8 + d6',[20,8,6],2],['d20 + d10 + 2d6',[20,10,6,6],3],['Os seis',[4,6,8,10,12,20],3],
  ['4d6',[6,6,6,6],4],['3d4',[4,4,4],3],['2d10',[10,10],2],['2d12',[12,12],2],['Dez dados',[20,12,10,8,8,6,6,6,4,4],5],
]
const ESTADOS:[Conjuracao,string][]=[['pronto','Pronto'],['sucesso','Sucesso'],['falha','Falha'],['interrupcao','Interrupção']]
const TAMANHOS:[string,number,number][]=[['Jogar, 545 × 262',545,262],['Grande',1090,524],['Quadrado',360,360],['Celular',343,200],['Em pé',260,380]]
const MOTIVOS:[string,string|undefined][]=[
  ['Espiral',undefined],
  ['Maré','M3.5 14.5C6 8.5 10 8.5 12 12.5S18 16.5 20.5 9.5M7 18.8H14.5'],
  ['Broto','M12 20.5C12 15 9.5 12.5 5 11.5M12 20.5C12.4 12 15 7.5 19.5 5.5A7 7 0 0 1 14.6 13.2'],
]
const sortear=(f:number)=>crypto.getRandomValues(new Uint32Array(1))[0]%f+1

/** Aceita ?dados=20:20,8:3x&custo=5&estado=falha&tamanho=1 para abrir direto em uma situação. O "x" marca o dado que não conta. */
const busca=new URLSearchParams(location.search)
const inicial:Dado[]=(busca.get('dados')??'').split(',').filter(Boolean).map(t=>{const [f,v]=t.replace('x','').split(':').map(Number);return {faces:f as Faces,valor:v,mantido:!t.endsWith('x')}})

function Demonstracao(){
  const [conjunto,setConjunto]=useState<Conjunto>(busca.get('conjunto')==='astrolabio'?'astrolabio':'circuito')
  const [lance,setLance]=useState<LanceSorteado|null>(inicial.length?{id:0,dados:inicial}:null)
  const [custo,setCusto]=useState(+(busca.get('custo')??3)),[estado,setEstado]=useState((busca.get('estado')??'pronto') as Conjuracao)
  const [tamanho,setTamanho]=useState(+(busca.get('tamanho')??0)),[motivo,setMotivo]=useState(+(busca.get('motivo')??0))
  const [reduzir,setReduzir]=useState(false),[aberta,setAberta]=useState(true),[parou,setParou]=useState(true)
  const caixa=useRef<ControleDaCaixa>(null),[,largura,altura]=TAMANHOS[tamanho]
  const rolar=(faces:Faces[],manter:number)=>{
    const valores=faces.map(sortear),ordem=faces.map((_,i)=>i).sort((a,b)=>+(faces[b]===20)-+(faces[a]===20)||valores[b]-valores[a]).slice(0,manter)
    setParou(false)
    setLance({id:Date.now(),dados:faces.map((f,i)=>({faces:f,valor:valores[i],mantido:ordem.includes(i)}))})
  }
  return <>
    <h1>Caixa de dados</h1>
    <main>
      <div className="palco">
        <div id="caixa" data-parou={parou} style={{width:largura,height:altura,maxWidth:'100%'}}>
          {aberta&&<CaixaDeDados conjunto={conjunto} ref={caixa} lance={lance} custo={custo} conjuracao={estado} motivo={MOTIVOS[motivo][1]} inscricao="Nivaldo Epaminondas" reduzirMovimento={reduzir||undefined} aoTerminar={()=>setParou(true)}/>}
        </div>
        <p className="resultado" aria-live="polite">{lance?.dados.length?<>
          <strong>Total {lance.dados.filter(d=>d.mantido).reduce((s,d)=>s+d.valor,0)}</strong>
          {' · '}{lance.dados.map(d=>`d${d.faces}: ${d.valor}${d.mantido?'':' (fora)'}`).join(', ')}
        </>:'Nenhum dado na caixa.'}</p>
      </div>
      <div className="controles">
        <fieldset><legend>Dados</legend>
          <button className="b" aria-pressed={conjunto==='circuito'} onClick={()=>setConjunto('circuito')}>Circuito</button>
          <button className="b" aria-pressed={conjunto==='astrolabio'} onClick={()=>setConjunto('astrolabio')}>Astrolábio Arcano</button>
        </fieldset>
        <fieldset><legend>Rolar</legend>
          {COMBINACOES.map(([nome,f,m])=><button key={nome} className="b" onClick={()=>rolar(f,m)}>{nome}</button>)}
          <button className="b" onClick={()=>caixa.current?.pular()}>Pular</button>
          <button className="b" onClick={()=>setLance(null)}>Recolher</button>
        </fieldset>
        <fieldset><legend>Conjuração</legend>
          {ESTADOS.map(([id,nome])=><button key={id} className="b" aria-pressed={estado===id} onClick={()=>setEstado(id)}>{nome}</button>)}
        </fieldset>
        <fieldset><legend>Custo: {custo} PE</legend><input type="range" min="1" max="12" value={custo} aria-label="Custo em PE" onChange={e=>setCusto(+e.target.value)}/></fieldset>
        <fieldset><legend>Sinal da Essência</legend>
          {MOTIVOS.map(([nome],i)=><button key={nome} className="b" aria-pressed={motivo===i} onClick={()=>setMotivo(i)}>{nome}</button>)}
        </fieldset>
        <fieldset><legend>Tamanho</legend>
          {TAMANHOS.map(([nome],i)=><button key={nome} className="b" aria-pressed={tamanho===i} onClick={()=>setTamanho(i)}>{nome}</button>)}
        </fieldset>
        <fieldset>
          <label><input type="checkbox" checked={reduzir} onChange={e=>setReduzir(e.target.checked)}/> Reduzir movimento</label>
          <label><input type="checkbox" checked={aberta} onChange={e=>setAberta(e.target.checked)}/> Mostrar a caixa</label>
        </fieldset>
      </div>
    </main>
  </>
}
createRoot(document.getElementById('raiz')!).render(<StrictMode><Demonstracao/></StrictMode>)
