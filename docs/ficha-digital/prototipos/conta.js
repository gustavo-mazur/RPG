// PROTÓTIPO. Base das telas fora da ficha: ?tela=nome&sit=situação. Cada tela mora em telas/<nome>.js e telas/<nome>.css.
const CONTA={nome:'Duda'}
/* Dados que mais de uma tela mostra. v = PV, máx, PE, máx, Sobrecarga, máx, Defesa. cor = desenho de exemplo. */
const FICHAS=[{id:'nivaldo',n:'Nivaldo Epaminondas',patente:'Recruta',nivel:1,esq:'',cor:0,v:[17,17,5,6,0,3,16],camp:'andar'},{id:'olga',n:'Olga Tremembé',patente:'Veterana',nivel:5,esq:'3º Esquadrão',cor:1,v:[31,38,9,14,2,4,15],camp:''},{id:'plinio',n:'Plínio Sá',patente:'Recruta',nivel:1,esq:'',cor:3,v:[4,13,3,8,1,2,12],camp:'poco'},{id:'r1',n:'Samira Duque',rasc:true,etapa:3,cor:2,camp:''},{id:'r2',n:'',rasc:true,etapa:1,cor:0,camp:''}]
const CAMPS=[{id:'andar',n:'O andar que não existe',papel:'Jogador',mestre:'Helena',gente:[['Nivaldo Epaminondas','Duda',0],['Irene Salgado','Lia',1],['Tomé Quadros','Rafa',2],['Dalva Reis','Bento',3]]},{id:'poco',n:'Poço de Sal',papel:'Jogador',mestre:'Bento',gente:[['Plínio Sá','Duda',3],['Ivo Pestana','Nina',1]]},{id:'turno',n:'Turno da madrugada',papel:'Mestre',mestre:'Duda',gente:[['Célia do Arquivo','Téo',2],['Zeca Fontes','Mara',3],['Irene Salgado','Lia',1]]}]
const TELAS={}, DIGITA={}, ENVIA={}
const NOMES_T=[['personagens','Personagens'],['criacao','Criar personagem'],['campanhas','Campanhas'],['convite','Convite'],['campanha','Campanha do jogador'],['compartilhar','Compartilhar'],['entrada','Entrar'],['avisos','Avisos do app']]
S.t='';S.sit={}
const topoConta=atual=>`<header class="topo c-topo"><div class="t-esq"><b class="c-marca">A Convergência</b></div><nav class="abas" aria-label="Áreas da conta">${[['personagens','Personagens','nav-perfil'],['campanhas','Campanhas','livro-aberto']].map(([id,n,i])=>bt('tela:'+id,`${ic(i,18)}<span>${n}</span>`,atual===id?'sel':'',atual===id?'aria-current="page"':'')).join('')}</nav><div class="t-dir"><span>${esc0(CONTA.nome)}</span>${bt('instalar',ic('instalar',17)+'<span>Instalar</span>','lk c-inst','aria-label="Instalar aplicativo"')}${bt('tela:entrada','Sair','lk')}</div></header>`
function telaC(){const t=TELAS[S.t];return `<div class="T ${t.semTopo?'sem-topo':''}">${t.semTopo?'':topoConta(t.area)}<main data-rola="tela">${t.html()}</main>${pop()}<p class="oculto" role="status">${esc0(S.recibo)}</p></div>`}
const barraT=()=>`<select data-irtela aria-label="Outras telas"><option value="">Outras telas</option>${NOMES_T.filter(x=>TELAS[x[0]]).map(([k,n])=>`<option value="${k}" ${S.v==='c'&&S.t===k?'selected':''}>${n}</option>`).join('')}</select>${S.v==='c'&&TELAS[S.t].situacoes?`<select data-sitt aria-label="Situação da tela">${TELAS[S.t].situacoes.map(([k,n])=>`<option value="${k}" ${sitT()===k?'selected':''}>${n}</option>`).join('')}</select>`:''}`
/* Situação escolhida na barra amarela. A primeira da lista é a normal. */
const sitT=()=>S.sit[S.t]??TELAS[S.t].situacoes?.[0][0]
const poeSit=k=>{S.sit[S.t]=k;S.pop=null;TELAS[S.t].poe?.(k)}
Object.assign(FAZ,{
 /* Instalar volta para onde a pessoa estava. */
 instalar(){S.antes=S.t;S.sit.avisos='instalar';FAZ.tela('avisos')}, 'fecha-avisos'(){FAZ.tela(S.antes||'personagens');S.antes=''},
 /* Abre a criação em uma situação: rascunho vazio ou no meio. */
 criacao(k){FAZ.tela('criacao');poeSit(k)},
 tela(x){if(!TELAS[x])return;if(x==='convite')S.convitePend=true;else if(!['entrada','avisos'].includes(x))S.convitePend=false;S.v='c';S.t=x;S.ler=false;S.pop=null;S.recibo=''},'abre-ficha'(){S.v='b';S.ler=false;S.pop=null;S.aba='jogar'},'le-link'(){S.v='b';S.ler='link';S.lerEst='tudo';S.pop=null;S.aba='jogar'}})
document.addEventListener('change',e=>{if(e.target.matches('[data-irtela]')){if(S.ed){S.aviso=true}else if(e.target.value)FAZ.tela(e.target.value);render()}else if(e.target.matches('[data-sitt]')){poeSit(e.target.value);render()}})
function iniciaT(){const t=url.get('tela');if(!TELAS[t])return;S.v='c';S.t=t;S.convitePend=t==='convite';const s=url.get('sit');if(TELAS[t].situacoes?.some(x=>x[0]===s))poeSit(s)}
