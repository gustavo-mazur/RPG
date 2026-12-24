// PROTÓTIPO. O que vale para todas as abas: pendências, situação do salvamento, atalhos e bloqueio (inventário T12, T23 e T32).
// ?situacao=pendente|falha|local|abrindo|erro|texto|textos, ou a lista "Situação" da barra amarela.
const lista=l=>l.join(', '), cadaUm=(q,um,mais)=>q===1?um:`${q} ${mais}`

/* Pendências da ficha inteira, com o lugar de corrigir. A edição do Personagem continua com a própria barra. */
function pendTodas(){const l=[],p=(onde,t)=>l.push([onde,t]),{erro,falta}=pendencias(),L=LE(),nome=x=>x||'sem nome'
 erro.forEach(t=>p('personagem',t+'.'));if(falta.length)p('personagem',`Falta escolher: ${lista(falta)}.`)
 if(temHab('Primeiro Socorros')&&!ITENS.some(x=>x.tipo==='Kit'))p('mochila','Primeiro Socorros pede um kit de primeiros socorros.')
 const vazio=[['conceito','conceito'],['forma','forma primária'],['efeito','efeito primário']].filter(([k])=>!ESS[k].trim()).map(x=>x[1]);if(vazio.length)p('essencia',`Complete a Essência: ${lista(vazio)}.`)
 if(ESS.efeitos.length>L.efeitos)p('essencia',`Conhece ${ESS.efeitos.length} efeitos e o limite é ${L.efeitos}.`)
 const con=CARTAS.filter(c=>c[5]),mao=CARTAS.filter(c=>c[6]),fora=con.filter(c=>!ESS.naipes.includes(c[2]))
 if(con.length>L.conhece)p('essencia',`Conhece ${cadaUm(con.length,'1 carta','cartas')} e o limite é ${L.conhece}.`)
 if(mao.length>L.leva)p('essencia',`Leva ${cadaUm(mao.length,'1 carta','cartas')} na mão e o limite é ${L.leva}.`)
 if(CARTAS.some(c=>!c[1].trim()))p('essencia','Há carta sem nome.')
 if(fora.length)p('essencia',`Naipe não dominado em ${lista(fora.map(c=>nome(c[1])))}.`)
 MAN.forEach(m=>{if(!m[1].trim())p('essencia','Há manifestação sem nome.')
  if((m[8]&&!ESS.formas.includes(m[8]))||m[9].some(e=>!ESS.efeitos.includes(e)))p('essencia',`${nome(m[1])} usa forma ou efeito que você não conhece.`)
  tecnica(m).erros.forEach(e=>p('essencia',`${nome(m[1])}: ${e}`))})
 if(MOC.prof.length<2)p('mochila','Escolha pelo menos 2 proficiências.')
 if(ITENS.some(x=>!x.n.trim())||MOC.imp.some(x=>!x.n.trim()))p('mochila','Há item ou implante sem nome.')
 if(MOC.aj.some(a=>!a.motivo.trim()))p('mochila','Há ajuste da mesa sem motivo. Ele não soma.')
 if(!PF.nome.trim())p('perfil','Informe o nome do personagem.')
 return l}
const botaoPend=()=>{const n=S.ed?0:pendTodas().length;return n?bt('pend',cadaUm(n,'1 pendência','pendências'),'t-pend',`aria-expanded="${S.pop?.t==='pend'}"`):''}
pops.pend=()=>{const l=pendTodas(),onde=[...new Set(l.map(x=>x[0]))];return ['Pendências',onde.map(o=>`<section class="pe-grupo"><ul>${l.filter(x=>x[0]===o).map(x=>`<li>${esc0(x[1])}</li>`).join('')}</ul>${bt('vai:'+o,`Corrigir em ${ABAS.find(a=>a[0]===o)[1]}`,'btn')}</section>`).join('')||'<p>Nada pendente.</p>']}

/* Salvamento da ficha. Os textos do Perfil e das Anotações têm situação própria (PF.estado). */
const SALVA={salvo:['salvo','Salvo'],salvando:['salvando','Salvando…'],pendente:['falhou','Aguardando reconexão'],falha:['falhou','Falha ao salvar'],local:['salvo','Salvo'],abrindo:['salvando','Abrindo…'],erro:['falhou','Ficha não aberta']}
const sitFicha=()=>svg(G.salvar({estado:SALVA[S.salva][0]}),15)+' '+SALVA[S.salva][1]
const TARJA={pendente:()=>['Alterações pendentes. Tentaremos novamente ao recuperar a conexão.',bt('tentar','Tentar novamente','btn')],
 falha:()=>['A ficha mudou no servidor. Ela fica só para leitura até você escolher qual versão vale.',bt('baixa',ic('copiar',16)+' Baixar cópia local','btn')+bt('tira-local',S.certo==='local'?'Descartar mudanças locais':'Usar versão do servidor','btn')],
 local:()=>['Armazenamento local indisponível. Aguarde o salvamento antes de sair.',bt('tentar','Fechar aviso','btn')]}
const tarja=()=>{const t=TARJA[S.salva]?.();return t?`<div class="tarja-s" role="alert"><p>${t[0]}</p><div class="linha">${t[1]}</div></div>`:''}
const espera0=()=>`<div class="B abrindo"><header class="topo"><div class="t-esq">${bt('fichas',ic('voltar',16)+' Fichas','lk')}<span class="salvo">${sitFicha()}</span></div></header><div class="abre-meio">${S.salva==='erro'?`<h2>A ficha não abriu</h2><p role="alert">Sem conexão com o servidor.</p>${bt('tentar','Recarregar','btn forte')}`:'<p role="status">Abrindo ficha…</p>'}</div></div>`
let marca='',relogioF
const assina=()=>JSON.stringify([foto(),S.pv,S.pe,S.so,S.rodada,S.conds,S.defMod,ITENS,MOC,MAN,CARTAS,ESS,PF.nome,PF.jogador,PF.patente,PF.esquadrao,PF.motivacao])
/* Chamada a cada desenho: se a ficha mudou, mostra Salvando… e depois Salvo. */
function pulsa(){if(S.ed)return;const m=assina(),mudou=marca&&m!==marca;marca=m;if(!mudou||!['salvo','salvando'].includes(S.salva))return
 const pinta=()=>{const e=$('.salvo');if(e)e.innerHTML=sitFicha()};S.salva='salvando';pinta();clearTimeout(relogioF);relogioF=setTimeout(()=>{if(S.salva==='salvando'){S.salva='salvo';pinta()}},450)}
/* Em conflito só dá para ler. Na fila, dá para editar, mas não para confirmar outra ação. Textos e notas seguem livres. */
const LIVRE=['tela','cond','imp','aba','ver','nivel','explica','red','rod','hist','fecha','pend','vai','teclado','atalhos','fichas','veper','veatr','asp','sobreasp','vehab','todas','area','nota','item','abre-man','abre-carta','baixa','tira-local','tentar','novaarea','nova','fixar','apagar','nota-rapida','vertudo','versao-salva','copia-texto','recarrega','enquadra','salva-corte','tira-img']
const NA_FILA=['conjurar','confirma-teste','confirma-uso','confirma-ajuste','rodada','cena','desfazer','paga','salva-ed','nova-cond','tira-cond']
function trava(){if(S.v!=='b'||!['falha','pendente'].includes(S.salva))return
 const so=S.salva==='falha';$('.B').classList.toggle('leitura',so);document.querySelectorAll('#app button[data-do]').forEach(b=>{const k=b.dataset.do.split(':')[0];if(so?!LIVRE.includes(k):NA_FILA.includes(k))b.disabled=true})
 if(so)document.querySelectorAll('#app [data-in]:not([data-in=q])').forEach(e=>e.disabled=true)}

/* Barra amarela: situações para ver no protótipo. */
const SITUA=[['salvo','Tudo certo'],['pendente','Sem conexão'],['falha','Conflito na ficha'],['texto','Conflito em texto'],['local','Sem armazenamento'],['abrindo','Abrindo'],['erro','Ficha não abriu'],['textos','Textos não abriram']]
const poeSitua=x=>{S.simula=x;S.pop=null;S.salva=['texto','textos'].includes(x)?'salvo':x;PF.estado={pendente:'offline',texto:'conflito',textos:'falha',abrindo:'abrindo'}[x]??'salvo'}
const escolheSitua=()=>`<select data-situa aria-label="Situação do protótipo">${SITUA.map(([k,n])=>`<option value="${k}" ${k===S.simula?'selected':''}>${n}</option>`).join('')}</select>`
document.addEventListener('change',e=>{if(e.target.matches('[data-situa]')){if(S.ed)return render();poeSitua(e.target.value);render()}})

/* Atalhos do teclado, com a escolha guardada no aparelho. */
const guardado=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}}
S.teclas=guardado('rpg:atalhos')!=='nao'
pops.teclado=()=>['Atalhos do teclado',`<dl class="teclas"><div><dt><kbd>1</kbd> a <kbd>6</kbd></dt><dd>Troca de seção</dd></div><div><dt><kbd>/</kbd></dt><dd>Busca uma perícia</dd></div><div><dt><kbd>Esc</kbd></dt><dd>Fecha o painel aberto</dd></div></dl>${bt('atalhos',S.teclas?'Desligar 1 a 6 e /':'Ligar 1 a 6 e /','btn '+(S.teclas?'':'forte'),`aria-pressed="${S.teclas}"`)}`]
pops.sair=()=>['Voltar às fichas',`<p>Ainda há mudanças sem confirmação. Voltar à lista e retomar depois?</p><div class="linha">${bt('tela:personagens','Voltar às fichas','btn forte')}${bt('fecha','Continuar aqui','btn')}</div>`]

Object.assign(FAZ,{
 pend(){S.pop=S.pop?.t==='pend'?null:{t:'pend'}}, vai(o){FAZ.aba(o);const p=pendencias();if(o==='personagem'&&NIVEL===1&&S.salva!=='falha'&&(p.erro.length||p.falta.length))FAZ.editar()},
 teclado(){S.pop=S.pop?.t==='teclado'?null:{t:'teclado'}}, atalhos(){S.teclas=!S.teclas;guardado('rpg:atalhos',S.teclas?'sim':'nao')},
 fichas(){if(['pendente','falha'].includes(S.salva))S.pop={t:'sair'};else FAZ.tela('personagens')}, tentar(){poeSitua('salvo')},
 baixa(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([assina()],{type:'application/json'}));a.download='ficha-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},
 'tira-local'(){if(S.certo!=='local'){S.certo='local';return}S.certo=null;const n=S.volta.length;for(let i=0;i<n;i++)desfazer();S.recibo='Versão do servidor carregada';poeSitua('salvo')}})
S.salva='salvo';S.simula='salvo';if(SITUA.some(x=>x[0]===url.get('situacao')))poeSitua(url.get('situacao'))
