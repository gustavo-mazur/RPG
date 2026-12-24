// PROTÓTIPO. Tela campanhas: inventário T08 (e a moldura T06), Campaigns em apps/web/app/campaigns.tsx da branch campanha-e-perfil.
// Retratos do grupo e nome do mestre são dado novo: o app real hoje devolve só nome e papel.
(()=>{
const D={nome:'',codigo:'',erroN:'',erroC:'',lista:[]}
const g=(n,j,c)=>[n,j,c]
const base=()=>['turno','andar','poco'].map(id=>structuredClone(CAMPS.find(c=>c.id===id)))
const extra=()=>[
 {id:'vigilia',n:'A longa vigília dos que esperam o último ônibus da linha 42 depois do fim',papel:'Jogador',mestre:'Rafa',gente:[g('Ivo Pestana','Nina',1),g('Maria das Dores Albuquerque','Lia',2),g('Zeca Fontes','Mara',3),g('Célia do Arquivo','Téo',0),g('Bruno Tavares','Caio',1),g('Iara Lins','Bento',2)]},
 {id:'mare',n:'Maré de dentro',papel:'Mestre',mestre:'Duda',gente:[g('Irene Salgado','Lia',1),g('Tomé Quadros','Rafa',2),g('Dalva Reis','Bento',3),g('Ivo Pestana','Nina',0),g('Célia do Arquivo','Téo',2),g('Zeca Fontes','Mara',3),g('Iara Lins','Caio',1)]},
 {id:'elevador',n:'Elevador de serviço',papel:'Jogador',mestre:'Mara',gente:[g('Olga Tremembé','Duda',1),g('Bruno Tavares','Caio',2)]},
 {id:'arquivo',n:'Arquivo morto',papel:'Mestre',mestre:'Duda',gente:[]},
 {id:'feira',n:'Feira das três horas',papel:'Jogador',mestre:'Téo',gente:[g('Irene Salgado','Lia',1),g('Tomé Quadros','Rafa',2)]},
 {id:'turma',n:'Turma de recrutas de agosto',papel:'Mestre',mestre:'Duda',gente:[g('Iara Lins','Caio',3),g('Bruno Tavares','Nina',0)]}]
const poeLista=k=>{D.lista=k==='vazia'?[]:k==='muitas'?[...base(),...extra()]:base()}
const limpo=t=>t.replace(/[^a-z0-9]/gi,'').toUpperCase()
const conta=n=>n===0?'Ninguém na mesa ainda':cadaUm(n,'1 personagem','personagens')
const selo=m=>`<span class="campanhas-papel">${ic(m?'livro-aberto':'nav-perfil',15)}${m?'Mestre':'Jogador'}</span>`
const vaga=t=>`<span class="campanhas-vaga">${ic('adicionar',22)}<span>${t}</span></span>`

function pecaMestre(c,larga){const max=larga?5:4,l=c.gente.slice(0,max),resto=c.gente.length-l.length,vagas=Math.max(larga?4-l.length:2-l.length,l.length<max&&!resto?1:0)
 return bt('campanhas-abre:'+c.id,`<span class="campanhas-cab">${selo(true)}<b class="campanhas-nome">${esc0(c.n)}</b><span class="campanhas-sub">${conta(c.gente.length)}</span></span>
 <span class="campanhas-grupo">${l.map(([n,j,cor])=>`<span class="campanhas-carta">${desenho(cor)}<span class="campanhas-leg"><b>${esc0(n)}</b><small>${esc0(j)}</small></span></span>`).join('')}${Array.from({length:vagas},()=>vaga('Convidar')).join('')}${resto?`<span class="campanhas-resto"><b>+${resto}</b></span>`:''}</span>`,
 `campanhas-peca mestre ${larga?'larga':''}`,`aria-label="${esc0(`Abrir ${c.n}. Você é o mestre. ${conta(c.gente.length)}: ${c.gente.map(x=>x[0]).join(', ')}`)}"`)}

function pecaJogador(c,larga){const eu=c.gente.find(x=>x[1]===CONTA.nome),outros=c.gente.filter(x=>x!==eu),max=larga?6:3,l=outros.slice(0,max),resto=outros.length-l.length
 return bt('campanhas-abre:'+c.id,`<span class="campanhas-eu">${eu?`${desenho(eu[2])}<span class="campanhas-leg"><small>Seu personagem</small><b>${esc0(eu[0])}</b></span>`:vaga('Levar ficha')}</span>
 <span class="campanhas-info">${selo(false)}<b class="campanhas-nome">${esc0(c.n)}</b><span class="campanhas-mestre">Mestre <b>${esc0(c.mestre)}</b></span>
 <span class="campanhas-outros">${l.map(([n,j,cor])=>`<span class="campanhas-mini"><span class="campanhas-rosto">${desenho(cor)}</span><small>${esc0(j)}</small></span>`).join('')}${resto?`<span class="campanhas-mini"><span class="campanhas-rosto campanhas-mais">+${resto}</span><small>mais</small></span>`:''}</span></span>`,
 'campanhas-peca jogador '+(larga?'larga':''),`aria-label="${esc0(`Abrir ${c.n}. Você é jogador, mestre ${c.mestre}. ${eu?'Seu personagem: '+eu[0]:'Você ainda não levou ficha'}`)}"`)}

function lista(){const k=sitT()
 if(k==='procurando')return `<p class="campanhas-aviso" role="status">Procurando campanhas…</p><div class="campanhas-lista" aria-hidden="true"><div class="campanhas-oco larga"><i></i><i></i><i></i><i></i></div><div class="campanhas-oco"><i></i><i></i></div><div class="campanhas-oco"><i></i><i></i></div></div>`
 if(k==='erro')return `<div class="campanhas-fora"><h3>As campanhas não abriram</h3><p role="alert">Sem conexão com o servidor.</p>${bt('campanhas-tenta','Tentar novamente','btn forte')}</div>`
 if(!D.lista.length)return `<p class="campanhas-aviso">Você ainda não participa de nenhuma campanha. Crie a sua ou entre com o código de quem vai mestrar.</p>`
 const muitas=D.lista.length>4
 return `<div class="campanhas-lista ${muitas?'muitas':''}" data-rola="campanhas-lista">${D.lista.map((c,i)=>(c.papel==='Mestre'?pecaMestre:pecaJogador)(c,!muitas&&i===0&&D.lista.length%2===1)).join('')}</div>`}

const erro=(t,id)=>t?`<p class="campanhas-erro" id="${id}" role="alert">${t}</p>`:''
function formularios(){const c=limpo(D.codigo),n=Math.min(c.length,8)
 return `<div class="campanhas-lado">
 <form class="campanhas-criar" data-form="campanhas-criar" novalidate><h2>Nova campanha</h2><p>Você será o mestre e recebe um código para convidar o grupo.</p>
  <label for="campanhas-nome">Nome da campanha</label>
  <textarea id="campanhas-nome" name="nome" data-in="campanhas.nome" data-rola="campanhas-nome" maxlength="80" rows="2" ${D.erroN?'aria-invalid="true" aria-describedby="campanhas-en"':''}>${esc0(D.nome)}</textarea>
  <span class="campanhas-conta">${D.nome.length} de 80</span>${erro(D.erroN,'campanhas-en')}
  <button class="btn forte">Criar campanha</button></form>
 <form class="campanhas-entrar" data-form="campanhas-entrar" novalidate><h2>Entrar com código</h2>
  <label for="campanhas-codigo">Código do convite</label>
  <input id="campanhas-codigo" name="codigo" data-in="campanhas.codigo" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc0(D.codigo)}" ${D.erroC?'aria-invalid="true" aria-describedby="campanhas-ec"':''}>
  <span class="campanhas-casas" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>
  <span class="campanhas-conta">${c.length>8?`${c.length} caracteres, o código tem 8`:`${n} de 8 caracteres`}</span>${erro(D.erroC,'campanhas-ec')}
  <button class="btn forte">Entrar com código</button></form></div>`}

TELAS.campanhas={area:'campanhas',
 situacoes:[['tudo','Tudo certo'],['muitas','Muitas campanhas'],['vazia','Nenhuma campanha'],['procurando','Procurando'],['erro','Não abriu']],
 poe(k){Object.assign(D,{nome:'',codigo:'',erroN:'',erroC:''});poeLista(k)},
 html:()=>`<div class="campanhas ${sitT()==='procurando'||sitT()==='erro'||D.lista.length?'':'campanhas-sem'}"><header class="campanhas-tit"><h1>Campanhas</h1><span>${esc0(CONTA.nome)}</span><span class="campanhas-atalhos">${bt('campanhas-foca:nome','Criar campanha','btn')}${bt('campanhas-foca:codigo','Entrar com código','btn')}</span></header>
 <section class="campanhas-minhas" aria-labelledby="campanhas-h"><h2 id="campanhas-h">Suas campanhas</h2>${lista()}</section>${formularios()}</div>`}
poeLista('tudo')

/* Põe no painel do mestre o grupo da campanha aberta. */
function abreMestre(c){poeCamp(c.gente.length?'tudo':'vazia');const todos=[...COLEGAS,...MAISG];CAMP.nome=c.n;CAMP.nivaldo=false;CAMP.fichas=c.gente.map(([n,j,cor],i)=>({...(todos.find(x=>x.n===n)??{id:'g'+i,v:null,cond:[]}),n,jog:j,cor}));CAMP.jog=[...new Set(c.gente.map(x=>x[1]))];novoCod()}
const foca=id=>{queueMicrotask(()=>$('#campanhas-'+id)?.scrollIntoView({block:'nearest'}));return '#campanhas-'+id}
Object.assign(FAZ,{
 'campanhas-abre'(id){const c=D.lista.find(x=>x.id===id);if(c.papel==='Mestre'){abreMestre(c);FAZ.ver('m')}else{S.camp=c;FAZ.tela('campanha');poeSit(c.gente.some(g=>g[1]===CONTA.nome)?'tudo':'semficha')}},
 'campanhas-foca':foca,
 'campanhas-tenta'(){poeSit('tudo')}})
DIGITA.campanhas=(k,v)=>{D[k]=k==='nome'?v.replace(/\n/g,' '):v;D[k==='nome'?'erroN':'erroC']=''}
const falha=(campo,k,t)=>{D[k]=t;queueMicrotask(()=>foca(campo)&&$('#campanhas-'+campo)?.focus())}
ENVIA['campanhas-criar']=()=>{const n=D.nome.trim()
 if(!n)return falha('nome','erroN','Informe o nome da campanha.')
 if(sitT()==='erro')return falha('nome','erroN','Sem conexão com o servidor.')
 D.lista.unshift({id:'nova'+Date.now(),n,papel:'Mestre',mestre:CONTA.nome,gente:[]});D.nome='';abreMestre(D.lista[0]);FAZ.ver('m')}
ENVIA['campanhas-entrar']=()=>{const c=limpo(D.codigo)
 if(!c)return falha('codigo','erroC','Informe o código do convite.')
 S.convite=c;S.sit.convite='tudo';TELAS.convite.poe('tudo');D.codigo='';FAZ.tela('convite')}
/* Enter no nome envia, como num campo de uma linha. */
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='campanhas-nome'){e.preventDefault();e.target.form.requestSubmit()}})
})()
