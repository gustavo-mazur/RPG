// PROTÓTIPO. Tela Compartilhar: inventário T13. A leitura por link (T34) é a da base: le-link.
(()=>{
const D={links:[],novo:null,msg:'',seq:0}
const link=(d,h)=>({id:'l'+ ++D.seq,d,h})
const MUITOS=[['23/12','21:04'],['22/12','19:47'],['20/12','23:12'],['18/12','14:30'],['15/12','22:12'],['11/12','09:55'],['08/12','20:01'],['01/12','18:40'],['24/11','22:26'],['17/11','21:33'],['10/11','13:08'],['03/11','19:19']]
const token=()=>Array.from({length:22},()=>'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*56)]).join('')
const agora=()=>{const q=new Date(),z=v=>String(v).padStart(2,'0');return link(`${z(q.getDate())}/${z(q.getMonth()+1)}`,`${z(q.getHours())}:${z(q.getMinutes())}`)}
function gera(){const l=agora();D.links.unshift(l);D.novo={id:l.id,url:'https://exemplo/#ler='+token()};D.msg='';PF.link=true}
function poe(k){D.msg='';D.novo=null;D.seq=0;S.certo=null
 D.links=(k==='nenhum'?[]:k==='muitos'?MUITOS:[['22/12','19:47']]).map(x=>link(...x))
 if(k==='gerado')gera()
 PF.link=D.links.length>0}

/* Três formas para o mesmo lugar: vaga tracejada para gerar, faixa com o endereço, aviso de erro. */
function gerador(k){
 if(k==='erro')return `<section class="cp-gera cp-falha" aria-label="Gerar link"><div role="alert"><h2>O link não foi gerado</h2><p>Sem conexão com o servidor.</p></div>${bt('compartilhar-tenta','Tentar novamente','btn forte')}</section>`
 if(D.novo)return `<section class="cp-gera cp-novo" aria-label="Link recém-gerado"><h2>Seu link de leitura</h2><div class="cp-end"><input aria-label="Link de leitura" readonly value="${esc0(D.novo.url)}">${bt('compartilhar-copia',ic('copiar',18)+' Copiar','btn forte')}</div><p class="cp-msg" role="status">${esc0(D.msg.startsWith('Link revogado')?'':D.msg)}</p><div class="cp-agora"><p><b>Copie agora.</b> O endereço só aparece nesta sessão e não dá para ler depois.</p>${bt('compartilhar-gera','Gerar outro link','lk')}</div></section>`
 const indo=k==='gerando'
 return `<section class="cp-gera cp-vaga" aria-label="Gerar link">${bt('compartilhar-gera',`${ic(indo?'compartilhar':'adicionar',34)}<b>${indo?'Gerando link…':'Gerar link de leitura'}</b>`,'cp-criar',indo?'disabled aria-busy="true"':'')}<p>O endereço aparece só uma vez, nesta sessão. Copie na hora.</p></section>`}

function bilhete(l,parado){const certo=S.certo==='cp:'+l.id,novo=D.novo?.id===l.id
 return `<li class="cp-bilhete ${novo?'novo':''} ${certo?'certo':''}"><p class="cp-quando"><small>${novo?'Criado agora':'Criado em'}</small><b>${l.d}</b><time>${l.h}</time></p>${certo?'<p class="cp-perde">Quem usa este endereço perde o acesso.</p>':''}${bt('tira-cp:'+l.id,certo?'Confirmar revogação':'Revogar',certo?'btn':'lk',`${parado?'disabled':''} aria-label="${certo?'Confirmar revogação':'Revogar'} do link de ${l.d} às ${l.h}"`)}</li>`}
function ativos(k){const n=D.links.length
 const meio=k==='erro'?`<div class="cp-nada" role="alert"><p>Os links ativos não abriram. Sem conexão com o servidor.</p>${bt('compartilhar-tenta','Tentar novamente','btn')}</div>`
  :n?`<ul data-rola="compartilhar-links" class="${n<4?'poucos':''}">${D.links.map(l=>bilhete(l,k==='gerando')).join('')}</ul>`
  :`<div class="cp-nada cp-zero">${bt('compartilhar-gera',`${ic('adicionar',24)}<b>Nenhum link ativo</b><span>Gere o primeiro para mostrar a ficha.</span>`,'',k==='gerando'?'disabled':'')}</div>`
 return `<section class="cp-ativos" aria-label="Links ativos"><header><h2>Links ativos${k!=='erro'&&n?` <small>${n}</small>`:''}</h2><p class="cp-msg" role="status">${D.msg==='Link revogado.'?D.msg:''}</p></header>${meio}</section>`}

/* Miniatura da leitura por link, com os dados do Nivaldo. */
function previa(){const v=FICHAS[0].v
 return `<section class="cp-previa" aria-label="Prévia da leitura"><header><h2>Como a pessoa vê</h2>${bt('le-link','Abrir a leitura','btn forte')}</header>
 <div class="cp-janela"><p class="cp-topo"><b class="c-marca">A Convergência</b><span>Somente leitura</span></p>
  <div class="cp-heroi"><div class="cp-foto">${retrato()}</div><p class="cp-nome"><b>${nomePf()}</b><small>${esc0(PF.patente)||'Recruta'}, nível ${NIVEL}</small></p><div class="cp-bars">${barraG('pv','PV',v[0],v[1])}${barraG('pe','PE',v[2],v[3])}${barraG('so','Sobrecarga',v[4],v[5])}</div></div>
  <div class="cp-corpo"><ul class="cp-abas" aria-label="Seções que aparecem">${ABAS.filter(a=>a[0]!=='anotacoes').map(([id,n,i])=>`<li class="${id==='perfil'?'sel':''}">${ic(i,18)}<span>${n}</span></li>`).join('')}</ul>
   <article><h3>Descrição</h3><p>${esc0(PF.desc)||'Sem descrição registrada.'}</p></article><article class="cp-hist"><h3>História</h3><p>${esc0(PF.hist)||'Sem história registrada.'}</p></article></div></div></section>`}
const peca=(i,n,d)=>`<li>${ic(i,26)}<b>${n}</b><span>${d}</span></li>`
const alcance=()=>`<div class="cp-alcance"><section class="cp-ve" aria-label="A pessoa vê"><h2>Vê</h2><ul>${peca('nav-resumo','A ficha','Tudo, sem editar')}${peca('nav-perfil','O Perfil','Imagem, descrição e história')}</ul></section>
 <section class="cp-nao" aria-label="A pessoa não vê"><h2>Não vê</h2><ul>${peca('nav-anotacoes','Anotações','Só suas')}${peca('historico','Histórico','Só seu')}</ul></section></div>`

TELAS.compartilhar={area:'personagens',
 situacoes:[['tudo','Um link ativo'],['nenhum','Nenhum link'],['gerado','Link recém-gerado'],['muitos','Muitos links'],['gerando','Gerando'],['erro','Erro']],
 poe,
 html(){const k=sitT()
  return `<div class="cp"><header class="cp-tit">${bt('abre-ficha',ic('voltar',16)+' Ficha do Nivaldo','lk')}<h1>Compartilhar</h1><p>Quem tiver o link poderá ler esta ficha e o Perfil, com imagem e história, até você revogá-lo.</p></header>
  <div class="cp-esq">${gerador(k)}${ativos(k)}</div><div class="cp-dir">${previa()}${alcance()}</div></div>`}}
poe('tudo')

Object.assign(FAZ,{
 'compartilhar-gera'(){const k=sitT();if(k==='gerando'||k==='erro')return;gera();return '.cp-end .btn'},
 'compartilhar-tenta'(){poeSit('tudo')},
 'compartilhar-copia'(){const diz=(t,sel)=>{D.msg=t;const e=$('.cp-gera .cp-msg');if(e)e.textContent=t;if(sel)$('.cp-end input')?.select()};Promise.resolve().then(()=>navigator.clipboard.writeText(D.novo.url)).then(()=>diz('Link copiado.'),()=>diz('Selecione o endereço e copie o texto.',true))},
 'tira-cp'(id){if(S.certo!=='cp:'+id){S.certo='cp:'+id;return}S.certo=null;D.links=D.links.filter(l=>l.id!==id);if(D.novo?.id===id)D.novo=null;D.msg='Link revogado.';PF.link=D.links.length>0}})
document.addEventListener('focusin',e=>{if(e.target.matches('.cp-end input'))e.target.select()})
})()
