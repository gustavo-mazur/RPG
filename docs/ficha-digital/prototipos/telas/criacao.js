// PROTÓTIPO. Criação guiada em 7 etapas: inventário T15 a T22. Tudo aqui é cópia; a ficha usa os dados globais e nada deles muda.
(()=>{
const ETAPAS=['Perfil','Atributos e aspectos','Perícias','Habilidades','Essência e cartas','Equipamentos','Revisão']
const AT=ATR.map(a=>[a[0],a[1]]), ASPS=ASP.map(a=>[a[0],a[1]]), PERS=PER.map(p=>[p[0],p[1]]), nAsp=id=>ASPS.find(a=>a[0]===id)[1], nAt=k=>AT.find(a=>a[0]===k)[1]
const hab=n=>C_HAB.find(h=>h[0]===n), cper=n=>C_PER.find(p=>p[0]===n), clone=structuredClone
const RES_AT={For:'Peso, músculos e dano corpo a corpo',Des:'Agilidade, sutileza e Defesa',Vig:'Fôlego, saúde e PV',Cog:'Lógica e número de perícias',Brio:'Força de vontade e carisma',Ser:'PE e domínio da Essência'}
const RES_ASP={combate:'Enfrentar ameaças',defesa:'Proteger e resistir',criacao:'Itens e máquinas',introspeccao:'Essência e cartas',manipulacao:'Pessoas e estratégia',adaptacao:'Improviso e Sobrecarga'}

/* Estado */
const vazio=()=>({etapa:0,nome:'',jogador:'',patente:'Recruta',esquadrao:'',motivacao:'',desc:'',hist:'',img:false,
 atr:{For:1,Des:1,Vig:1,Cog:1,Brio:1},sobre:'',asp:Object.fromEntries(ASPS.map(a=>[a[0],0])),foco:'combate',treino:[],per:{},pfoco:'Luta',hab:[],hfoco:'Artes Marciais',filtro:'nivel',
 ess:{conceito:'',forma:'',efeito:'',texto:'',formas:[],efeitos:[],naipes:[]},cartas:[],carta:'',mans:[],man:'',
 itens:[],item:'',cap:'',din:'',prof:[],outras:[],imp:[],aj:[],def:0})
const itemN=(tipo,prep,x={})=>({id:'i'+Math.random().toString(36).slice(2,9),n:'',tipo,q:'1',esp:'',prep,uso:false,prof:'',desc:'',cat:'',cac:tipo==='Arma',per:'',atr:'',dano:'',td:'',crit:'',alc:'',def:0,pen:0,penAlvo:'',...x})
const carta=(id,n,naipe,custo)=>({id,n,naipe,custo,desc:'Texto da carta escrito pelo jogador.',con:true,mao:true})
function pronta(){return {...vazio(),etapa:6,nome:'Nivaldo Epaminondas',jogador:'Duda',motivacao:'Tédio',desc:'Alto, sempre com o mesmo casaco. Fala pouco. (Texto de exemplo)',hist:'Alistou-se porque nada mais prendia sua atenção. (Texto de exemplo)',img:true,
 atr:{For:2,Des:1,Vig:3,Cog:1,Brio:2},sobre:'Vig',asp:{combate:1,defesa:2,criacao:0,introspeccao:2,manipulacao:0,adaptacao:0},foco:'defesa',
 per:{Luta:2,Resistência:2,Reflexos:1,Percepção:1,Conjuração:1,Misticismo:1,Determinação:1,Atletismo:1},
 hab:[{n:'Guardião'},{n:'Artes Marciais'},{n:'Domínio Aprimorado'}],hfoco:'Guardião',
 ess:{conceito:'Desinteresse',forma:'Bocejos',efeito:'Proteção',texto:'Tudo que chega perto perde a força. (Texto de exemplo)',formas:['Emanação','Fortificação / Revestimento'],efeitos:['Proteção','Condição','Movimentação','Dano','Acúmulo'],naipes:['ataque','efeitos','utilidade']},
 cartas:[carta('c1','Superação','ataque',1),carta('c2','Erosão','efeitos',1)],carta:'c1',
 mans:[{id:'m1',n:'Absorver',desc:'Puxa para si o que atinge um aliado próximo.',forma:'Fortificação / Revestimento',efs:['Proteção','Acúmulo'],tempo:'Ação padrão',alc:'Pessoal',res:'passiva',dano:'',complexa:false,sub:2}],man:'m1',
 itens:[itemN('Arma',true,{id:'i1',n:'Machadinha',esp:'1',uso:true,prof:'brancas',cat:'Leve',per:'Luta',atr:'For',dano:'1d6',td:'Cortante',crit:'20',alc:'Toque',desc:'Cabo curto, presa no cinto.'}),itemN('Escudo',true,{id:'i2',n:'Escudo de patrulha',esp:'2',uso:true,prof:'protecao-1',def:3}),itemN('Kit',true,{id:'i3',n:'Kit de primeiros socorros',esp:'1'}),itemN('Item',false,{id:'i4',n:'Corda, 10 m',esp:'1',desc:'Aguenta duas pessoas.'})],item:'i1',
 cap:'12',din:'140',prof:['brancas','protecao-1']}}
function quase(){const d=pronta();d.hab.pop();d.per['Resistência']=1;d.prof=['brancas'];d.mans[0].n='';d.aj=[{id:'a1',alvo:'Defesa',val:1,motivo:''}];return d}
function meio(){return {...vazio(),etapa:2,nome:'Samira Duque',jogador:'Duda',motivacao:'Encontrar quem sumiu no setor 4.',img:true,atr:{For:1,Des:3,Vig:2,Cog:2,Brio:1},sobre:'Des',asp:{combate:2,defesa:1,criacao:0,introspeccao:0,manipulacao:1,adaptacao:0},foco:'combate',per:{Pontaria:2,Reflexos:1,Furtividade:1},pfoco:'Pontaria'}}
let D=vazio(), marca='', relogio

/* Contas */
const ser=()=>Math.ceil((D.atr.Brio+D.atr.Cog+Math.max(D.atr.For,D.atr.Des,D.atr.Vig))/3), val=k=>k==='Ser'?ser():D.atr[k]
const usaAtr=()=>Object.values(D.atr).reduce((t,v)=>t+v-1,0), usaAsp=()=>Object.values(D.asp).reduce((t,v)=>t+v,0)
const tem=n=>D.hab.some(h=>h.n===n), vezes=n=>D.hab.filter(h=>h.n===n).length
const prot=t=>D.itens.find(x=>x.tipo===t&&x.uso)
const pesoImp=v=>v.inst?(tem('Implantes Adaptados')&&v.ciber&&nu(v.dias)>7?-1:-2):0
const ajustes=alvo=>[...D.aj.filter(a=>a.alvo===alvo&&a.motivo.trim()).map(a=>[a.motivo,a.val]),...['Armadura','Escudo'].map(prot).filter(x=>x&&x.penAlvo===alvo&&x.pen).map(x=>['Penalidade',-x.pen])]
function parcelas(){const so=D.sobre;return {
 pv:[['Base',5],['4 × Vigor',4*D.atr.Vig],...ajustes('PV máximos')],
 pe:[['Base',2],['2 × Ser',2*ser()],...ajustes('PE máximos')],
 def:[['Base',10],['Destreza',D.atr.Des],...['Armadura','Escudo'].map(prot).filter(Boolean).map(x=>[x.n||x.tipo,x.def]),...(D.def?[['Modificador',D.def]]:[]),...ajustes('Defesa')],
 so:[...(so?[[nAt(so)+(tem('Limite Expandido')?' × 2':''),val(so)*(tem('Limite Expandido')?2:1)]]:[]),['Adaptação',D.asp.adaptacao],...D.imp.filter(v=>v.inst).map(v=>[v.n||'Implante',pesoImp(v)]),...ajustes('Limite de Sobrecarga')]}}
const soma=l=>l.reduce((t,x)=>t+x[1],0), total=k=>k==='def'?soma(parcelas().def):Math.max(k==='so'?-99:0,soma(parcelas()[k]))
/* Três aspectos treinam perícias. Só o empate é escolha. */
function treinamento(){const l=ASPS.map(a=>a[0]),corte=l.map(a=>D.asp[a]).sort((a,b)=>b-a)[2],acima=l.filter(a=>D.asp[a]>corte),emp=l.filter(a=>D.asp[a]===corte)
 if(acima.length+emp.length===3)return {fixos:[...acima,...emp],empate:[],sel:[...acima,...emp],vagas:0}
 const v=3-acima.length;return {fixos:acima,empate:emp,vagas:v,sel:[...acima,...D.treino.filter(x=>emp.includes(x)).slice(0,v)]}}
const idAsp=a=>a
/* As perícias se encaixam sozinhas nas vagas, como na tela Personagem. */
function vagas(){const t=treinamento().sel,tipos=[['comb','Combate',1,n=>['Luta','Conjuração','Pontaria'].includes(n)],['defe','Defesa',1,n=>['Determinação','Reflexos','Resistência'].includes(n)],['asp','Dos aspectos',5,n=>cper(n)[2].some(a=>t.includes(idAsp(a)))],['livre','Livres',D.atr.Cog,()=>true]]
 const lugar=tipos.flatMap(([k,,q,f])=>Array.from({length:q},()=>({k,f,de:null})))
 const tenta=(p,visto)=>lugar.some((l,i)=>{if(visto.has(i)||!l.f(p))return false;visto.add(i);if(!l.de||tenta(l.de,visto)){l.de=p;return true}return false})
 const sobra=Object.keys(D.per).filter(p=>D.per[p]).filter(p=>!tenta(p,new Set()))
 return {tipos:tipos.map(([k,n,q])=>({k,n,q,l:lugar.filter(l=>l.k===k&&l.de).map(l=>l.de)})),sobra,cabe:p=>{const c=lugar.map(l=>l.de),ok=tenta(p,new Set());lugar.forEach((l,i)=>l.de=c[i]);return ok}}}
const grau2=()=>Object.values(D.per).filter(g=>g===2).length
const limites=()=>({con:D.asp.introspeccao+vezes('Afinidade'),mao:2*D.asp.introspeccao,ef:tem('Domínio Aprimorado')?7:5})
const rep=n=>C_EF.find(e=>e[0]===n)[2]
function tec(m){const t=C_TEMPO.find(x=>x[0]===m.tempo)[1],a=C_ALC.find(x=>x[0]===m.alc)[1],erros=[]
 if(!m.forma||!m.efs.length)erros.push('Escolha a forma e o efeito principal.')
 if(m.tempo==='Duas rodadas'&&(m.res==='passiva'||!m.complexa))erros.push('Duas rodadas pede uma técnica complexa que não seja passiva.')
 if(!m.sub)erros.push('Informe o custo dos efeitos.')
 m.efs.forEach((e,i)=>{if(m.efs.indexOf(e)===i)return;const r=rep(e);if(r==='Não se Aplica')erros.push(`${e} não pode repetir.`);if(r.startsWith('Paga')&&!(m.sub>1))erros.push(`Repetir ${e} custa PE. Some ao custo dos efeitos.`)})
 return {t,a,erros,total:erros.length?null:Math.max(1,m.sub+t+a)}}
/* Pendências na ordem de creationIssues. e = etapa (0 a 5) onde se resolve. */
function pend(){const l=[],p=(e,m)=>l.push({e,m}),L=limites()
 if(!D.nome.trim())p(0,'Informe o nome do personagem.')
 if(usaAtr()!==4)p(1,'Distribua exatamente 4 pontos de atributo.')
 if(usaAsp()!==5)p(1,'Distribua exatamente 5 pontos de aspecto.')
 ASPS.forEach(([id,n])=>{if(D.asp[id]>2)p(1,`Reduza ${n} para no máximo 2 pontos.`)})
 if(!D.sobre)p(1,'Escolha o atributo de Sobrecarga.')
 if(treinamento().sel.length!==3)p(2,'Escolha os três maiores aspectos e confira o desempate.')
 const v=vagas(),[c,d,a,f]=v.tipos
 if(!c.l.length)p(2,'Escolha uma perícia obrigatória de Combate.')
 if(!d.l.length)p(2,'Escolha uma perícia obrigatória de Defesa.')
 if(a.l.length!==5)p(2,'Escolha cinco perícias dos três aspectos selecionados.')
 if(f.l.length!==f.q)p(2,`Escolha ${f.q} ${f.q===1?'perícia livre':'perícias livres'} pela Cognição.`)
 v.sobra.forEach(n=>p(2,`${n} não cabe nas vagas. Retire ou troque.`))
 if(grau2()!==2)p(2,'Eleve duas perícias ao grau 2.')
 if(D.hab.length!==3)p(3,'Escolha três habilidades.')
 D.hab.forEach((h,i)=>{const x=hab(h.n);if(D.asp[x[1]]<x[2])p(3,`Aspecto insuficiente para ${h.n}.`)
  if(!x[4]&&D.hab.findIndex(y=>y.n===h.n)!==i)p(3,`${h.n} não permite repetição.`)
  if(h.n==='Primeiro Socorros'&&(!D.per.Medicina||!D.itens.some(y=>y.tipo==='Kit')))p(3,'Primeiro Socorros exige Medicina treinada e kit de primeiros socorros.')
  if(h.n==='Eficiência'&&!D.cartas.some(y=>y.con&&y.id===h.alvo))p(3,'Vincule Eficiência a uma carta conhecida.')
  if(h.n==='Afinidade'){const k=D.cartas.find(y=>y.con&&y.id===h.alvo);if(!k||!D.ess.naipes.includes(k.naipe))p(3,'Vincule Afinidade a uma carta conhecida de um naipe que domina.');else if(D.hab.slice(0,i).some(y=>y.n===h.n&&y.alvo===h.alvo))p(3,'Escolha uma carta diferente para cada aquisição de Afinidade.')}
  if(h.n==='Despertar Simples'&&!D.mans.some(m=>m.id===h.alvo))p(3,'Vincule Despertar Simples a uma manifestação.')})
 const e=D.ess
 if(!e.conceito.trim()||!e.forma.trim()||!e.efeito.trim())p(4,'Complete o conceito, a forma primária e o efeito primário da Essência.')
 if(e.efeitos.length>L.ef)p(4,`O número de efeitos conhecidos supera o limite de ${L.ef}.`)
 if(D.cartas.filter(x=>x.con).length>L.con)p(4,'O número de cartas conhecidas supera o limite.')
 if(D.cartas.filter(x=>x.mao).length>L.mao)p(4,'O número de cartas transportadas supera o dobro da Introspecção.')
 D.cartas.forEach(k=>{if(!k.n.trim())p(4,'Informe o nome e o naipe de cada carta.');if(k.con&&!e.naipes.includes(k.naipe))p(4,`Naipe desconhecido em ${k.n||'carta sem nome'}.`)})
 D.mans.forEach(m=>{const n=m.n||'Manifestação sem nome';if(!m.n.trim())p(4,'Dê um nome à manifestação.');if((m.forma&&!e.formas.includes(m.forma))||m.efs.some(x=>!e.efeitos.includes(x)))p(4,`Confira formas e efeitos conhecidos para ${n}.`);tec(m).erros.forEach(x=>p(4,`${n}: ${x}`))})
 if(D.prof.length!==2)p(5,'Escolha exatamente 2 proficiências.')
 if(D.itens.some(x=>!x.n.trim())||D.imp.some(x=>!x.n.trim()))p(5,'Nomeie cada item e implante.')
 if(D.aj.some(x=>!x.motivo.trim()))p(5,'Informe o motivo de cada ajuste da mesa.')
 return l}
/* O que falta: amarelo com a quantidade em destaque; verde quando não falta nada. Na revisão, muitas pendências viram um cartão por etapa. */
function blocoFalta(l,aqui,avisos){const fim=D.etapa===6,n=aqui.length,outras=l.length-n
 const cartoes=fim?(n>6?[0,1,2,3,4,5].filter(i=>faltaEm(l,i)).map(i=>ab('ir:'+i,`<i>${i+1}</i><span><b>${ETAPAS[i]}</b>${cadaUm(faltaEm(l,i),'1 pendência','pendências')}</span>${ic('chevron-direita',18)}`,'cr-fc')):aqui.map(x=>ab('ir:'+x.e,`<i>${x.e+1}</i><span><b>${esc0(x.m)}</b>${ETAPAS[x.e]}</span>${ic('chevron-direita',18)}`,'cr-fc'))):aqui.map(x=>`<div class="cr-fc"><i aria-hidden="true"></i><span><b>${esc0(x.m)}</b></span></div>`)
 return `<section class="cr-falta ${n?'tem':'ok'}" data-rola="falta" aria-live="polite"><header>${n?`<h2>Falta preencher<small>${fim?'para concluir a ficha':'para completar esta etapa'}</small></h2><strong>${n}</strong>`:`<strong>${ic('confirmado',40)}</strong><h2>${fim?'Tudo pronto':'Etapa completa'}<small>Nada pendente${!fim&&outras?`, ${outras===1?'falta 1':'faltam '+outras} em outras etapas`:''}</small></h2>`}</header>${n?`<ul>${cartoes.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${avisos.length?`<div class="cr-avisos"><h3>Avisos, não impedem concluir</h3><ul>${avisos.map(a=>`<li>${esc0(a)}</li>`).join('')}</ul></div>`:''}</section>`}
const faltaEm=(l,i)=>l.filter(x=>x.e===i).length

/* Moldura */
const ab=(d,h,c='',x='')=>bt('criacao-'+d,h,c,x)
const nomeD=()=>esc0(D.nome.trim())||'Novo personagem'
const progresso=l=>`<nav class="cr-prog" aria-label="Etapas de criação">${ETAPAS.map((n,i)=>{const f=i<6?faltaEm(l,i):0,ok=i<5&&!f
 return ab('ir:'+i,`<span class="cr-num">${i+1}</span><span class="cr-pn">${n}</span><span class="cr-ps">${f?`falta ${f}`:ok?ic('confirmado',14)+' completa':''}</span>`,`${D.etapa===i?'sel':''} ${f?'falta':ok?'ok':''}`,`${D.etapa===i?'aria-current="step"':''} aria-label="Etapa ${i+1}, ${n}${f?`, falta ${f}`:ok?', completa':''}"`)}).join('')}</nav>`
function lado(l){const P=parcelas(),aqui=D.etapa===6?l:l.filter(x=>x.e===D.etapa)
 const tot=(k,n,v)=>`<div class="cr-tot cr-t-${k}"><h3><span>${n}</span><b>${v}</b></h3><dl>${P[k].map(([a,b],i)=>`<div><dt>${esc0(a)}</dt><dd>${i?sinal(b):b}</dd></div>`).join('')}</dl>${k==='so'&&!D.sobre?'<p>Falta o atributo</p>':''}</div>`
 const avisos=[];if(D.cap&&nuL(D.cap)<carga())avisos.push('Carga acima da capacidade.');D.itens.filter(semProf).forEach(x=>avisos.push(`${x.n||'Item'} sem proficiência.`));if(total('so')<0)avisos.push('Limite de Sobrecarga negativo.')
 return `<aside class="cr-lado" aria-label="Personagem"><div class="cr-foto ${D.img?'':'sem'}">${D.img?desenho(0):ab('ir:0',`${ic('nav-perfil',54)}<span>+ Escolher imagem</span>`,'cr-vaga-foto')}<div class="cr-ident"><h1 class="${D.nome.length>24?'longo':''}">${nomeD()}</h1><p>${esc0(D.patente.trim())||'Recruta'}, nível 1</p></div></div>
 <div class="cr-totais" aria-live="polite">${tot('pv','PV',total('pv'))}${tot('pe','PE',total('pe'))}${tot('def','Defesa',total('def'))}${tot('so','Sobrecarga',D.sobre?total('so'):'?')}</div>
 ${blocoFalta(l,aqui,avisos)}</aside>`}
const salvo=()=>sitT()==='erro'?`<span class="cr-salvo ruim" role="alert">${svg(G.salvar({estado:'falhou'}),16)} Falha ao salvar ${ab('tentar','Tentar novamente','btn')}</span>`:`<span class="cr-salvo" role="status">${svg(G.salvar({estado:D.salvando?'salvando':'salvo'}),16)} ${D.salvando?'Salvando…':'Salvo'}</span>`
function rodape(l){const i=D.etapa,volta=i?ab('ir:'+(i-1),ic('chevron-esquerda',17)+' '+ETAPAS[i-1],'btn cr-volta',`aria-label="Voltar para ${ETAPAS[i-1]}"`):'<span></span>'
 const fim=i<6?ab('ir:'+(i+1),'Continuar para '+ETAPAS[i+1]+' '+ic('chevron-direita',17),'btn forte cr-segue'):ab('conclui','Concluir criação','btn forte cr-segue',l.length||sitT()==='erro'?'disabled':'')
 const meio=i<6?'':`<p class="cr-final">${l.length?`Resolva ${l.length===1?'a pendência':`as ${l.length} pendências`} para concluir.`:`Ao entrar em jogo, você começa com <b>${total('pv')} PV</b>, <b>${total('pe')} PE</b> e zero de Sobrecarga.`}</p>`
 return `<footer class="cr-pe">${volta}<div class="cr-meio">${salvo()}${meio}</div>${fim}</footer>`}

/* Etapa 1: Perfil */
const placa=(k,rot,v,x,c)=>`<label class="pf-placa ${c}"><span>${rot}</span><input data-in="criacao.${k}" value="${esc0(v)}" maxlength="120" ${x}></label>`
const folha=(k,rot,v,x,c)=>`<section class="pf-folha ${c}"><label><span class="pf-tit">${rot}</span><textarea data-in="criacao.${k}" data-rola="cr-${k}" ${x}>${esc0(v)}</textarea></label></section>`
const etPerfil=()=>`<div class="cr-e1 pf"><section class="cr-img" aria-label="Imagem">${D.img?`<div class="cr-inteira">${desenho(0)}</div><div class="linha">${ab('img','Trocar imagem','btn')}${ab('sem-img','Remover','btn')}</div>`:ab('img',`${ic('adicionar',30)}<b>Imagem do personagem</b><span>Opcional. Aparece na lista de fichas e na campanha.</span>`,'cr-vaga-img')}</section>
 <section class="pf-cred" aria-label="Identificação"><div class="pf-nome"><label><span>Nome</span><input data-in="criacao.nome" maxlength="80" placeholder="Nome do personagem" value="${esc0(D.nome)}"></label></div>
 <div class="pf-placas">${placa('patente','Patente',D.patente,'placeholder="Recruta"','c-pat')}${placa('esquadrao','Esquadrão',D.esquadrao,'placeholder="Sem designação"',D.esquadrao?'c-esq':'vaga-e')}${placa('jogador','Jogador',D.jogador,'placeholder="Quem joga"','c-jog')}</div></section>
 <section class="pf-mot"><label><span class="pf-tit">Motivação</span><textarea data-in="criacao.motivacao" maxlength="1000" class="${D.motivacao.length>70?'longa':''}" placeholder="O que levou seu agente ao ECEE?">${esc0(D.motivacao)}</textarea></label></section>
 ${folha('desc','Descrição',D.desc,'maxlength="20000" placeholder="Aparência, jeito de falar, manias."','f-desc')}${folha('hist','História',D.hist,'maxlength="20000" placeholder="De onde veio e o que o trouxe até aqui."','f-hist')}
 <p class="cr-nota"><b>Nível 1</b><span>Todos começam como recrutas de nível 1. O esquadrão é escolhido após a Missão de Desígnio.</span></p></div>`

/* Etapa 2: Atributos e aspectos */
const pts=(n,q,um,mais,fim='Tudo distribuído')=>{const r=q-n;return `<span class="cr-saldo ${r<0?'mal':r?'aberto':'ok'}" aria-live="polite"><span class="cr-pips" aria-hidden="true">${Array.from({length:q},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>${r<0?`${-r} ${-r===1?um:mais} a mais`:r===0?fim:r===1?`Resta 1 ${um}`:`Restam ${r} ${mais}`}</span>`}
function cartaAtr([k,n]){const v=val(k),d=DADO_ATR[v],s=k==='Ser',on=D.sobre===k
 return `<article class="cr-atr ${s?'ser':''} ${on?'so':''}">${ab('atr-sobre:'+k,`<span class="cr-sig">${svg(G.rotulo(k),22)}</span><span class="oculto">Sobre ${n}</span><i>?</i>`,'cr-atr-t',`aria-label="O que ${n} define"`)}<h3>${n}</h3><p>${RES_AT[k]}</p>
 <div class="cr-atr-v">${s?`<b>${v}</b><span class="cr-auto">Calculado</span>`:ab(`matr:${k}|-1`,ic('diminuir',16),'pm',`aria-label="Diminuir ${n}" ${v>1?'':'disabled'}`)+`<b>${v}</b>`+ab(`matr:${k}|1`,ic('adicionar',16),'pm',`aria-label="Aumentar ${n}" ${v<3&&usaAtr()<4?'':'disabled'}`)}</div>
 <span class="cr-dado">${d?dd(d,null,24)+' d'+d:'sem dado'}</span>${ab('sobre:'+k,on?ic('confirmado',14)+' Sobrecarga':'Usar na Sobrecarga','cr-so',`aria-pressed="${on}" aria-label="${n} como atributo de Sobrecarga"`)}</article>`}
function roda(){const R=Math.max(2,...Object.values(D.asp)),w=70/R,pt=(g,r)=>{const t=g*Math.PI/180;return (r*Math.sin(t)).toFixed(2)+' '+(-r*Math.cos(t)).toFixed(2)}
 return `<svg class="rodag" viewBox="-122 -122 244 244" role="group" aria-label="Roda dos aspectos"><circle r="121" fill="var(--tinta)"/><circle r="97" fill="var(--papel-claro)"/><defs>${ROD.map((id,i)=>{const vira=i===2||i===3,a=i*60,b=a+60;return `<path id="cr-r-${id}" d="${vira?`M${pt(b,113)}A113 113 0 0 0 ${pt(a,113)}`:`M${pt(a,105)}A105 105 0 0 1 ${pt(b,105)}`}"/>`}).join('')}</defs>
 ${ROD.map((id,i)=>{const sel=D.foco===id,v=D.asp[id];return `<g data-do="criacao-asp:${id}" class="fatia ${sel?'sel':''}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${nAsp(id)}, ${v}">${Array.from({length:R},(_,r)=>`<path d="${arco(i+1,24+r*w,24+(r+1)*w-1.5)}" fill="var(--${id})" opacity="${v>r?1:.2}"/>`).join('')}<path d="${arco(i+1,98.5,120)}" fill="${sel?`var(--${id})`:'transparent'}"/><text fill="${sel?'var(--tinta)':'var(--papel-claro)'}"><textPath href="#cr-r-${id}" startOffset="50%" text-anchor="middle">${nAsp(id)} ${v}</textPath></text></g>`}).join('')}
 <circle r="21" fill="var(--papel-claro)"/><path d="M0-15Q2.5-2.5 15 0Q2.5 2.5 0 15Q-2.5 2.5-15 0Q-2.5-2.5 0-15Z" fill="var(--tinta)"/></svg>`}
function etAtr(){const f=D.foco,r=5-usaAsp(),l=C_HAB.filter(h=>h[1]===f).sort((a,b)=>a[2]-b[2])
 return `<div class="cr-e2"><section class="cr-atrs" aria-label="Atributos"><div class="cr-tit"><h2>Atributos</h2>${pts(usaAtr(),4,'ponto','pontos')}<p>De 1 a 3 cada. O Ser não recebe pontos. Escolha um para a Sobrecarga.</p></div><div class="cr-atr-l">${AT.map(cartaAtr).join('')}</div>
 <p class="cr-ser-nota"><b>Ser ${ser()}</b> = (Brio ${D.atr.Brio} + Cognição ${D.atr.Cog} + maior físico ${Math.max(D.atr.For,D.atr.Des,D.atr.Vig)}) ÷ 3, arredondado para cima. PE calculados com o Ser: 2 + 2 × ${ser()}.</p></section>
 <section class="cr-asps" aria-label="Aspectos"><div class="cr-tit"><h2>Aspectos</h2>${pts(usaAsp(),5,'ponto','pontos')}<p>Até 2 cada. Toque em um setor da roda.</p></div>
 <div class="cr-asp-corpo"><div class="cr-roda">${roda()}</div><div class="cr-asp-l">${ASPS.map(([id,n])=>{const v=D.asp[id];return `<div class="cr-asp ${f===id?'sel':''} ${v>2?'mal':''}" style="--cor:var(--${id})">${ab('asp:'+id,`<b>${n}</b><small>${RES_ASP[id]}</small>`,'',`aria-pressed="${f===id}"`)}${passo('criacao-masp:'+id,v,v>0,v<2&&r>0,n).replace(/data-do="criacao-masp:(\w+):/g,'data-do="criacao-masp:$1|')}</div>`}).join('')}</div>
 <article class="cr-asp-det" style="--cor:var(--${f})" data-rola="aspdet"><header><h3>${nAsp(f)}</h3><b>${D.asp[f]}</b></header><p>${C_ASP.find(x=>x[0]===f)[2]}</p><h4>Habilidades que ele abre</h4><ul>${l.length?l.map(h=>{const e=tem(h[0])?'tem':D.asp[f]>=h[2]?'livre':'trava';return `<li class="${e}"><i>${h[2]}</i><span>${h[0]}</span>${e==='tem'?'<small>aprendida</small>':''}</li>`}).join(''):'<li class="livre"><span>Nenhuma ainda</span></li>'}</ul></article></div></section></div>`}

/* Etapa 3: Perícias */
const dados=n=>{const g=D.per[n]??0;return DADO_GRAU[g].map(f=>dd(f,null,19)).join('')}
function etPer(){const t=treinamento(),v=vagas(),g2=grau2()
 const bloco=({k,n,q,l})=>`<section class="cr-vg cr-vg-${k}"><h3>${n}<b class="${l.length<q?'aberto':''}">${l.length}/${q}</b></h3><div>${l.map(p=>bt('tira-criacao-per:'+p,`<span>${p}</span>${D.per[p]===2?'<small>grau 2</small>':''}${ic('fechar',13)}`,'cr-vg-on',`aria-label="Retirar ${p}"`)).join('')}${Array.from({length:q-l.length},()=>`<span class="cr-vg-vaga">+ ${k==='comb'?'Luta, Conjuração ou Pontaria':k==='defe'?'Determinação, Reflexos ou Resistência':k==='asp'?'Dos aspectos':'Qualquer uma'}</span>`).join('')}</div></section>`
 const P=D.pfoco,c=cper(P),g=D.per[P]??0
 const linha=([p,at])=>{const gr=D.per[p]??0,cabe=gr?true:v.cabe(p),la=cper(p)[2].filter(a=>t.sel.includes(a))
  return `<div class="cr-per ${gr?'on g'+gr:''} ${cabe?'':'fora'} ${v.sobra.includes(p)?'mal':''} ${P===p?'sel':''}">${ab('pfoco:'+p,`<span class="cr-per-n">${p}</span><span class="cr-per-a" aria-hidden="true">${la.map(a=>`<i style="background:var(--${a})"></i>`).join('')}</span>`,'cr-per-b',`aria-pressed="${P===p}"`)}<span class="cr-per-d">${dados(p)}</span>${passo('criacao-mper:'+p,gr,gr>0,gr===0?cabe:gr===1&&g2<2,p).replace(/data-do="criacao-mper:([^:]+):/g,'data-do="criacao-mper:$1|')}</div>`}
 return `<div class="cr-e3"><section class="cr-treino" aria-label="Aspectos de treinamento"><h2>Aspectos de treinamento</h2><p>${t.vagas?`Empate: escolha ${t.vagas}.`:'Os três maiores, já definidos.'}</p><div>${ASPS.map(([id,n])=>{const fx=t.fixos.includes(id),em=t.empate.includes(id),on=t.sel.includes(id);return ab('treino:'+id,`<span>${on?ic('confirmado',14):''}${n}</span><small>${D.asp[id]}</small>`,`cr-tr ${on?'on':''} ${em?'emp':''}`,`style="--cor:var(--${id})" aria-pressed="${on}" ${em?'':'disabled'} title="${fx?'Obrigatório':em?'Empate':'Fora do treino'}"`)}).join('')}</div></section>
 <div class="cr-vagas">${v.tipos.map(bloco).join('')}<section class="cr-vg cr-vg-g2"><h3>Grau 2<b class="${g2<2?'aberto':''}">${g2}/2</b></h3><div>${Object.keys(D.per).filter(p=>D.per[p]===2).map(p=>`<span class="cr-vg-on g2">${p}</span>`).join('')}${Array.from({length:Math.max(0,2-g2)},()=>'<span class="cr-vg-vaga">+ Suba uma perícia</span>').join('')}</div></section></div>
 <div class="cr-per-corpo"><section class="cr-grade" aria-label="Perícias">${AT.map(([k,n])=>`<div><h3>${n}</h3>${PERS.filter(p=>p[1]===k).map(linha).join('')}</div>`).join('')}</section>
 <aside class="cr-per-det" aria-label="Sobre a perícia"><h3>${P}</h3><p>${c[3]}</p><dl class="conta"><div><dt>Grau</dt><dd>${g||'Sem treino'}</dd></div><div><dt>Atributo</dt><dd>${nAt(PERS.find(p=>p[0]===P)[1])}</dd></div></dl><div class="cr-marcas">${c[2].map(a=>`<span style="--cor:var(--${a})">${nAsp(a)}</span>`).join('')}</div>${ab('todas-per','Ver as 26 descrições','btn')}</aside></div></div>`}

/* Etapa 4: Habilidades */
const vinculo=(h,i)=>{if(!['Afinidade','Eficiência','Despertar Simples'].includes(h.n))return ''
 const desp=h.n==='Despertar Simples',l=desp?D.mans:D.cartas.filter(c=>c.con)
 return l.length?`<label class="cr-vinc">Carta ou manifestação vinculada<select data-in="criacao.vinc-${i}"><option value="">Escolher</option>${l.map(c=>`<option value="${c.id}" ${h.alvo===c.id?'selected':''}>${esc0(c.n)||'Sem nome'}</option>`).join('')}</select></label>`:ab('ir:4','Cadastrar e vincular na etapa Essência','lk')}
function etHab(){const F=D.filtro,x=hab(D.hfoco),q=vezes(x[0]),falta=x[2]-D.asp[x[1]],cheio=D.hab.length>=3
 const ok=h=>D.asp[h[1]]>=h[2], item=(h,longo)=>{const e=tem(h[0])?'tem':ok(h)?'livre':'trava';return ab('hfoco:'+h[0],`<i>${h[2]}</i><span class="cr-h-n">${h[0]}</span>${e==='tem'?ic('confirmado',16):''}${longo?`<span class="cr-h-d">${h[5]}</span>`:''}`,`cr-h ${e} ${D.hfoco===h[0]?'sel':''}`,`aria-pressed="${D.hfoco===h[0]}" aria-label="${h[0]}, nível ${h[2]}, ${{tem:'aprendida',livre:'disponível',trava:'bloqueada'}[e]}"`)}
 const um=!['nivel','todos'].includes(F), cat=um?`<div class="cr-cat um" style="--cor:var(--${F})">${C_HAB.filter(h=>h[1]===F).sort((a,b)=>a[2]-b[2]).map(h=>item(h,1)).join('')||'<p>Nenhuma habilidade neste aspecto.</p>'}</div>`
  :`<div class="cr-cat">${ASPS.map(([id,n])=>{const l=C_HAB.filter(h=>h[1]===id&&(F==='todos'||ok(h)||tem(h[0]))).sort((a,b)=>a[2]-b[2]);return `<div style="--cor:var(--${id})"><h3>${n}<b>${D.asp[id]}</b></h3>${l.map(h=>item(h)).join('')||ab('asp-ir:'+id,D.asp[id]?'Nenhuma habilidade neste nível':'Sem pontos. Distribuir','cr-h-nada')}</div>`}).join('')}</div>`
 return `<div class="cr-e4"><div class="cr-tit"><h2>Suas três</h2>${pts(Math.min(D.hab.length,3),3,'habilidade','habilidades','Tudo escolhido')}<p>${D.hab.length} de 3</p></div>
 <div class="cr-slots">${D.hab.map((h,i)=>{const c=hab(h.n);return `<article class="cr-slot" style="--cor:var(--${c[1]})"><header><h3>${h.n}</h3><small>${nAsp(c[1])} ${c[2]}</small></header><p data-rola="slot${i}">${c[5]}</p><footer>${vinculo(h,i)||'<span></span>'}${bt('tira-criacao-hab:'+i,'Retirar','btn',`aria-label="Retirar ${h.n}"`)}</footer></article>`}).join('')}${Array.from({length:Math.max(0,3-D.hab.length)},()=>ab('escolhe-hab',`${ic('adicionar',24)}<b>Vaga livre</b><span>Escolha no catálogo abaixo.</span>`,'cr-slot cr-vazia')).join('')}</div>
 <div class="cr-hab-corpo"><section class="cr-catal" aria-label="Catálogo"><div class="cr-filtro"><h2>Catálogo</h2><label>Filtrar por aspecto<select data-in="criacao.filtro"><option value="nivel" ${F==='nivel'?'selected':''}>Com nível suficiente</option><option value="todos" ${F==='todos'?'selected':''}>Todos os aspectos</option>${ASPS.map(([id,n])=>`<option value="${id}" ${F===id?'selected':''}>${n}</option>`).join('')}</select></label></div>${cat}</section>
 <article class="cr-hab-det" style="--cor:var(--${x[1]})" aria-label="Habilidade escolhida no catálogo" data-rola="habdet"><header><h2>${x[0]}</h2><p>${nAsp(x[1])} ${x[2]}, livro p. ${x[3]}${x[4]?'. Pode repetir.':''}</p></header><p>${x[5]}</p>${falta>0?`<p class="cr-req">Requisito (p. 27): ${nAsp(x[1])} ${x[2]}. ${falta===1?'Falta 1 ponto':`Faltam ${falta} pontos`}.</p>${ab('asp-ir:'+x[1],'Distribuir pontos','btn')}`:`${ab('aprende:'+x[0],!q?'Aprender':x[4]?'Aprender novamente':'Aprendida','btn forte',cheio||(q&&!x[4])?'disabled':'')}${cheio?'<p class="dica">Você já tem 3 de 3. Retire uma para trocar.</p>':''}`}</article></div></div>`}

/* Etapa 5: Essência e cartas, na linguagem da aba Essência */
const CURTO={Emanação:'sai do corpo','Fortificação / Revestimento':'reforça corpo ou arma',Conjuração:'materializa algo',Manipulação:'controla o que já existe',Transformação:'muda a própria forma',Dano:'fere um alvo',Recuperação:'cura ou repara',Proteção:'reduz ou impede ataques',Condição:'prejudica o alvo',Movimentação:'desloca alvos',Construção:'cria estruturas e objetos',Fortificação:'reforça algo que já existe',Transmutação:'modifica algo que já existe',Percepção:'detecta e revela',Aceleração:'muda o tempo de execução',Duração:'muda a duração',Espaço:'muda área e alvos',Aprimoramento:'melhora testes e capacidades',Acúmulo:'guarda para depois',Conversão:'troca um recurso',Transferência:'passa a outro alvo',Interrupção:'corta uma ação'}
const mais=n=>n?sinal(n):'0', cein=(k,rot,v,x)=>`<label>${rot}<input data-in="criacao.${k}" value="${esc0(v)}" maxlength="120" ${x}></label>`
const selo=(n,k)=>`<li class="selo ${k}"><b>${n.replace(' / Revestimento','')}</b><span>${CURTO[n]}</span></li>`
const vago=(k,q,txt)=>`<li class="selo vago">${ab('edita-ess:'+k,ic('adicionar',18)+(txt?`<span>${txt}</span>`:''),'',`aria-label="Escolher ${q}"`)}</li>`
function painelEss(){const e=D.ess,max=limites().ef,fo=C_FORMA.map(f=>f[0]).filter(f=>e.formas.includes(f)),ef=C_EF.map(f=>f[0]).filter(f=>e.efeitos.includes(f))
 return `<section class="cr-ess" aria-label="Sua Essência"><div class="cr-ess-id"><label class="cr-conc"><span>Elemento ou conceito</span><input data-in="criacao.e-conceito" maxlength="120" placeholder="Ex. Vibração" value="${esc0(e.conceito)}"></label><label class="cr-etxt"><span>Descrição da Essência</span><textarea data-in="criacao.e-texto" maxlength="1000" placeholder="O que ela é para você?">${esc0(e.texto)}</textarea></label>
 <div class="cr-prim">${cein('e-forma','Forma primária',e.forma,'placeholder="Ex. Ondas"')}${cein('e-efeito','Efeito primário',e.efeito,'placeholder="Ex. Dano"')}</div></div>
 <div class="cr-selos"><div><h3>Formas <small>${fo.length}</small>${ab('edita-ess:forma','Editar','lk')}</h3><ul class="selos ${fo.length>4?'cinco':''}">${fo.map(f=>selo(f,'s-forma')).join('')}${fo.length<5?vago('forma','forma',fo.length?'':'Forma'):''}</ul></div>
 <div class="cr-efs"><h3>Efeitos <small class="${ef.length>max?'passou':''}">${ef.length} de ${max}</small>${ab('edita-ess:efeito','Editar','lk')}</h3><ul class="selos">${ef.map(f=>selo(f,'s-efeito')).join('')}${vago('efeito','outro efeito').repeat(Math.max(0,max-ef.length))}</ul></div></div></section>`}
const REPETE=t=>t.startsWith('Gratuita')?'Repetir é grátis':t.startsWith('Paga')?'Repetir custa PE':t.startsWith('Parc')?'Repetir é grátis em parte':'Não repete'
const opcao=(k,n,on,texto,trava,r)=>ab(`${k}:${n}`,`<b>${n}${r?`<small class="rep" title="${r}">${REPETE(r)}</small>`:''}${on?ic('confirmado',15):''}</b><span>${texto}</span>`,'opc '+(on?'sel':''),`aria-pressed="${on}" ${trava?'disabled':''}`)
pops['criacao-ess']=()=>{const e=D.ess,max=limites().ef,n=e.efeitos.length,cheio=n>=max
 return ['Formas e efeitos conhecidos',`<div class="cr-ee" data-rola="cree"><section><h3>Formas <small>como ela sai</small></h3><div class="opcs">${C_FORMA.map(f=>opcao('forma',f[0],e.formas.includes(f[0]),f[1])).join('')}</div></section>
 <section class="cr-ee-ef"><h3>Efeitos <small>o que ela faz</small></h3><p aria-live="polite"><b class="${n>max?'passou':''}">${n} de ${max}</b> efeitos escolhidos.${cheio?' Para trocar, tire um dos marcados.':''}</p><div class="opcs">${C_EF.map(f=>{const on=e.efeitos.includes(f[0]);return opcao('efeito',f[0],on,f[1],!on&&cheio,f[2])}).join('')}</div></section></div><div class="ee-fim">${ab('fecha','Pronto','btn forte')}</div>`]}
const seg=(k,l,v,rot)=>`<fieldset><legend>${rot}</legend><div class="seg">${l.map(([n,x,c])=>ab(`${k}:${n}`,`<span>${c??n}</span>${x===null?'':`<small>${mais(x)}</small>`}`,n===v?'sel':'',`aria-pressed="${n===v}" aria-label="${n}${x?`, ${sinal(x)} PE`:''}"`)).join('')}</div></fieldset>`
const podeMan=()=>D.ess.formas.length&&D.ess.efeitos.length
function bancada(){const m=D.mans.find(x=>x.id===D.man);if(!m)return `<div class="bancada vazia-b"><h3>Nenhuma manifestação ainda</h3><p>${podeMan()?'Monte a primeira com as formas e os efeitos que você conhece.':'Indique as formas e efeitos conhecidos para montar uma técnica.'}</p>${ab('nova-man',ic('adicionar',16)+' Criar manifestação','btn forte',podeMan()?'':'disabled')}</div>`
 const c=tec(m),formas=C_FORMA.map(f=>f[0]).filter(f=>D.ess.formas.includes(f)||f===m.forma)
 const vaga=i=>{const outros=m.efs.filter((_,j)=>j!==i),l=C_EF.map(e=>e[0]).filter(e=>(D.ess.efeitos.includes(e)||m.efs[i]===e)&&(!outros.includes(e)||rep(e)!=='Não se Aplica'));return `<label>${i?'Adicional':'Principal'}<select data-in="criacao.m-ef${i}" ${i>m.efs.length?'disabled':''}><option value="">${i?'Nenhum':'Escolher'}</option>${l.map(e=>`<option ${m.efs[i]===e?'selected':''}>${e}</option>`).join('')}</select></label>`}
 return `<div class="bancada"><div class="b-campos"><input class="b-nome" data-in="criacao.m-n" aria-label="Nome da manifestação" placeholder="Nome da manifestação" maxlength="120" value="${esc0(m.n)}"><label class="b-txt"><span class="oculto">Descrição da técnica</span><textarea data-in="criacao.m-desc" rows="2" maxlength="1000" placeholder="O que acontece quando você usa?">${esc0(m.desc)}</textarea></label>
 <fieldset><legend>Forma</legend><div class="seg">${formas.map(f=>ab('mforma:'+f,f.replace(' / Revestimento',''),m.forma===f?'sel':'',`aria-pressed="${m.forma===f}"`)).join('')||'<span class="nada">Escolha uma forma conhecida.</span>'}</div></fieldset>
 <div class="b-ef">${[0,1,2].map(vaga).join('')}</div>
 ${seg('mtempo',C_TEMPO.map(t=>[...t,t[0].replace(/^Ação (de )?/,'').replace(/^./,x=>x.toUpperCase())]),m.tempo,'Tempo')}${seg('malc',C_ALC.map(t=>[...t,t[0].replace(/ \((.*)\)/,' $1')]),m.alc,'Alcance')}
 <div class="b-fim">${seg('mres',[['passiva',null,'Passiva'],['trajetoria',null,'Trajetória'],['direta',null,'Direta']],m.res,'Resolução')}<label>Dano<input data-in="criacao.m-dano" placeholder="Nenhum" value="${esc0(m.dano)}"></label>${ab('complexa','Complexa','op '+(m.complexa?'sel':''),`aria-pressed="${m.complexa}"`)}</div></div>
 <aside class="b-conta" aria-label="Custo"><dl><div><dt>Efeitos<small>com 1 PE inicial</small></dt><dd>${passo('criacao-msub',m.sub,m.sub>1,true,'custo dos efeitos').replace(/criacao-msub:/g,'criacao-msub:x|')}</dd></div><div><dt>Tempo</dt><dd>${mais(c.t)}</dd></div><div><dt>Alcance</dt><dd>${mais(c.a)}</dd></div></dl><p class="b-total" aria-live="polite"><b>${c.total??'?'}</b> PE</p>
 <p class="dica">${c.erros.length?`<b class="err">${c.erros.join(' ')}</b>`:{passiva:`DT ${10+c.total}. Superar ou alcançar.`,direta:'O alvo resiste se superar sua Conjuração.',trajetoria:'Supere a Defesa do alvo.'}[m.res]}</p>
 <div class="b-acoes">${bt('tira-criacao-man',S.certo==='cman'?'Confirmar exclusão':'Excluir','btn')}</div></aside></div>`}
const oficina=()=>`<section class="oficina" aria-label="Manifestações"><div class="o-lista"><h2>Manifestações</h2><div data-rola="crman">${D.mans.map(m=>ab('man:'+m.id,`<b>${esc0(m.n)||'Sem nome'}</b><span>${tec(m).total??'?'} PE</span>`,D.man===m.id?'sel':'',`aria-pressed="${D.man===m.id}"`)).join('')}${ab('nova-man',ic('adicionar',15)+' Nova','nova-m',podeMan()?'':'disabled')}</div></div>${bancada()}</section>`
const cartaB=c=>`<span class="vaga">${ab('carta:'+c.id,`<span class="c-indice"><b>${c.custo??'?'}</b><small>PE</small>${nap(c.naipe,16)}</span><b class="c-nome">${esc0(c.n)||'Sem nome'}</b><span class="c-arte">${nap(c.naipe,44)}</span><span class="c-texto">${esc0(c.desc)}</span>${c.mao&&c.con?'':`<span class="c-fora">${c.con?'Fora da mão':'Não conhecida'}</span>`}`,`carta n-${c.naipe} ${D.carta===c.id?'sel':''}`,`aria-label="${esc0(c.n)||'Carta sem nome'}, ${NAIPE[c.naipe][1]}" aria-pressed="${D.carta===c.id}"`)}</span>`
function baralho(){const L=limites(),n=D.cartas.filter(c=>c.con).length,q=D.cartas.filter(c=>c.mao).length,c=D.cartas.find(x=>x.id===D.carta)
 return `<section class="baralho" aria-label="Baralho"><div class="tit"><h2>Baralho</h2><span class="${n>L.con?'passou':''}">Conhecidas <b>${n} de ${L.con}</b></span><span class="${q>L.mao?'passou':''}">Transportadas <b>${q} de ${L.mao}</b></span><div class="naipes" role="group" aria-label="Naipes conhecidos"><span>Naipes conhecidos</span>${Object.keys(NAIPE).map(k=>ab('naipe:'+k,`${nap(k,16)} ${NAIPE[k][1]}`,'op '+(D.ess.naipes.includes(k)?'sel':''),`aria-pressed="${D.ess.naipes.includes(k)}"`)).join('')}</div></div>
 <div class="b-mesa"><div class="leque" data-rola="crdeck">${D.cartas.map(cartaB).join('')}${Object.keys(NAIPE).filter(k=>D.ess.naipes.includes(k)).length?'':''}${ab('nova-carta:'+(D.ess.naipes[0]??'ataque'),ic('adicionar',22)+`<span>Nova carta</span>`,'nova-c')}</div>
 ${c?`<div class="c-ed"><div class="c-l1"><input data-in="criacao.k-n" aria-label="Nome da carta" placeholder="Nome da carta" maxlength="120" value="${esc0(c.n)}"><span>${passo('criacao-kcusto',(c.custo??'?')+' PE',c.custo>0,true,'custo da carta').replace(/criacao-kcusto:/g,'criacao-kcusto:x|')}</span></div>
 <div class="seg" role="group" aria-label="Naipe da carta">${Object.keys(NAIPE).map(k=>ab('knaipe:'+k,nap(k,17),c.naipe===k?'sel':'',`aria-pressed="${c.naipe===k}" aria-label="${NAIPE[k][1]}"`)).join('')}</div>
 <textarea data-in="criacao.k-desc" aria-label="Descrição da carta" maxlength="1000" placeholder="O que esta carta muda?">${esc0(c.desc)}</textarea>${c.con&&!D.ess.naipes.includes(c.naipe)?`<p class="err"><b>Naipe desconhecido: ${NAIPE[c.naipe][1]}.</b></p>`:''}
 <div class="linha">${ab('kliga:con','Conhecida','op '+(c.con?'sel':''),`aria-pressed="${c.con}"`)}${ab('kliga:mao','Transportada','op '+(c.mao?'sel':''),`aria-pressed="${c.mao}"`)}${bt('tira-criacao-carta',S.certo==='ccarta'?'Confirmar exclusão':'Excluir','lk')}</div></div>`:'<div class="c-ed cr-sem"><p>Escolha uma carta para editar ou crie uma nova.</p></div>'}</div></section>`}
const etEss=()=>`<div class="cr-e5"><div class="cr-e5-cima">${painelEss()}${oficina()}</div>${baralho()}</div>`

/* Etapa 6: Equipamentos, na linguagem da Mochila */
const TIPOS={Item:'nav-mochila',Arma:'nav-combate',Armadura:'nav-resumo',Escudo:'ico-defesa',Kit:'kit'}
const PROF=[['brancas','Armas brancas e de arremesso'],['disparo','Armas de disparo'],['fogo','Armas de fogo'],['protecao-1','Proteção 1'],['protecao-2','Proteção 2'],['ciberneticos','Itens cibernéticos'],['essencia','Itens de Essência']]
const PROF_TIPO={Arma:['brancas','disparo','fogo','ciberneticos','essencia'],Armadura:['protecao-1','protecao-2'],Escudo:['protecao-1'],Item:['ciberneticos','essencia'],Kit:['ciberneticos','essencia']}
const icT=(t,h)=>TIPOS[t]==='kit'?svg(G.recurso({tipo:'pv',atual:1,maximo:1,variante:32}),h):ic(TIPOS[t],h)
const nu=v=>v===''||v==null?null:parseFloat(String(v).replace(',','.'))||0, nuL=v=>nu(v)??0, br=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2}), cent=n=>Math.round(n*100)/100
const qtd=x=>Math.max(1,nu(x.q)||1), ocupa=x=>qtd(x)*nuL(x.esp), somaE=l=>cent(l.reduce((t,x)=>t+ocupa(x),0)), carga=()=>somaE(D.itens)
const semProf=x=>!!x.prof&&!D.prof.includes(x.prof), nomeProf=id=>PROF.find(p=>p[0]===id)[1]
const atrArma=x=>x.cac?(x.atr==='Des'?'Des':'For'):x.atr||'Des'
const danoArma=x=>{if(!x.dano)return 'Dano a definir';const n=x.cac?val(atrArma(x)):0;return x.dano+(n?` + ${n}`:'')}
function cargaM(){const p=somaE(D.itens.filter(x=>x.prep)),t=carga(),cap=nu(D.cap),parcial=D.itens.some(x=>nu(x.esp)===null),n=Math.min(40,Math.ceil(Math.max(cap??0,t,6)))
 const pinta=i=>{const a=Math.min(1,Math.max(0,p-i))*100,b=Math.min(1,Math.max(0,t-i))*100;return `background:linear-gradient(90deg,var(--papel-claro) ${a}%,var(--lilas) ${a}% ${b}%,transparent ${b}%)`}
 return `<section class="mo-carga" aria-label="Carga"><div class="mo-num"><h2>${parcial?'Carga parcial':'Carga'}</h2><p><b>${br(t)}</b> de <label><span class="oculto">Capacidade da mochila</span><input data-in="criacao.cap" inputmode="decimal" placeholder="?" value="${esc0(D.cap)}"></label></p></div><div class="mo-quadros" style="--n:${Math.min(20,Math.max(6,Math.ceil(n/2)))}" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i class="${cap!==null&&i>=cap?'alem':''}" style="${pinta(i)}"></i>`).join('')}</div>${cap!==null&&t>cap?'<p class="mo-aviso">Carga acima do limite.</p>':cap===null?'<p class="cr-cap">Informe a capacidade da mochila.</p>':''}</section>`}
const vagaM=(d,txt,rot)=>ab(d,`${ic('adicionar',18)}<span>${txt}</span>`,'mo-vaga',rot?`aria-label="${rot}"`:'')
const peca=(x,num,sub)=>ab('item:'+x.id,`${icT(x.tipo,22)}<span><b>${esc0(x.n)||'Sem nome'}</b><small>${esc0(sub)}</small></span>${num?`<strong>${num}</strong>`:'<i></i>'}`,`mo-peca t-${x.tipo} ${D.item===x.id?'sel':''}`,`aria-pressed="${D.item===x.id}"`)
function emUso(){const p=t=>{const x=prot(t);return x?peca(x,sinal(x.def),'na Defesa'):vagaM('equipa:'+t,t,`Escolher ${t.toLowerCase()}`)}
 return `<section class="mo-uso" aria-label="Em uso"><div class="tit"><h2>Em uso</h2><span>Defesa <b>${total('def')}</b></span></div><div class="mo-corpo"><div class="mo-armas">${D.itens.filter(x=>x.tipo==='Arma'&&x.uso).map(x=>peca(x,'',`${danoArma(x)} ${x.td}`.trim())).join('')}${vagaM('equipa:Arma','Arma','Escolher arma')}</div><div class="mo-prot">${p('Armadura')}${p('Escudo')}</div></div></section>`}
const cartaoI=x=>ab('item:'+x.id,`<span class="i-topo">${icT(x.tipo,24)}${qtd(x)>1?`<em>× ${br(qtd(x))}</em>`:''}</span><b>${esc0(x.n)||'Sem nome'}</b><span class="i-pe"><span>${nu(x.esp)===null?'Sem espaço':`${br(cent(ocupa(x)))} esp.`}</span>${x.uso?`<span class="i-uso ${semProf(x)?'mal':''}">Em uso</span>`:''}</span>`,`mo-item t-${x.tipo} ${D.item===x.id?'sel':''}`,`aria-pressed="${D.item===x.id}"`)
const bolsa=(prep,n)=>{const l=D.itens.filter(x=>x.prep===prep);return `<div class="mo-bolsa ${prep?'b-prep':'b-carr'}" style="--l:${Math.ceil((l.length+1)/3)}"><h2>${n} <small>${br(somaE(l))} ${somaE(l)===1?'espaço':'espaços'}</small></h2><div class="mo-itens">${l.map(cartaoI).join('')}${vagaM('novo-item:'+(prep?1:0),prep?'Item preparado':'Item carregado')}</div></div>`}
const cp=(k,rot,v,x='')=>`<label>${rot}<input data-in="criacao.${k}" value="${esc0(v??'')}" ${x}></label>`
const sel=(k,rot,l,v,vz)=>`<label>${rot}<select data-in="criacao.${k}">${vz?`<option value="">${vz}</option>`:''}${l.map(o=>{const [id,n]=Array.isArray(o)?o:[o,o];return `<option value="${id}" ${id===v?'selected':''}>${n}</option>`}).join('')}</select></label>`
const lig=(d,n,on)=>ab(d,n,on?'sel':'',`aria-pressed="${on}"`)
const passoB=(k,v,menos,rot)=>passo('criacao-'+k,v,menos,true,rot).replace(new RegExp(`criacao-${k}:`,'g'),`criacao-${k}:x|`)
function bancadaI(){const x=D.itens.find(i=>i.id===D.item)
 if(!x)return `<section class="mo-ed vazia"><h2>${D.itens.length?'Escolha um item':'A mochila está vazia'}</h2><p>${D.itens.length?'Os detalhes dele aparecem aqui.':'Comece pela arma, pela proteção ou por qualquer item.'}</p><div class="cr-comeca">${['Arma','Armadura','Escudo','Kit','Item'].map(t=>ab('cria:'+t,`${icT(t,30)}<span>${t}</span>`,'t-'+t)).join('')}</div></section>`
 const arma=x.tipo==='Arma',pr=x.tipo==='Armadura'||x.tipo==='Escudo'
 return `<section class="mo-ed t-${x.tipo}" aria-label="Item aberto" data-rola="moed"><header>${icT(x.tipo,32)}<input class="mo-nome" data-in="criacao.i-n" aria-label="Nome do item" placeholder="Nome do item" maxlength="120" value="${esc0(x.n)}">${bt('tira-criacao-item',S.certo==='citem'?'Confirmar':ic('excluir',17),'btn',`aria-label="${S.certo==='citem'?'Confirmar remoção':'Remover item'}"`)}</header>
 <div class="seg" role="group" aria-label="Tipo">${Object.keys(TIPOS).map(t=>ab('itipo:'+t,t,x.tipo===t?'sel':'',`aria-pressed="${x.tipo===t}" ${t==='Kit'?'aria-label="Kit de primeiros socorros"':''}`)).join('')}</div>
 <div class="mo-l lugar">${cp('i-q','Quantidade',x.q,'inputmode="numeric"')}${cp('i-esp','Espaços por un.',x.esp,'inputmode="decimal" placeholder="Definir"')}<div class="seg" role="group" aria-label="Onde fica">${lig('iprep:1','Preparado',x.prep)}${lig('iprep:0','Carregado',!x.prep)}</div>${ab('usa:'+x.id,`${x.uso?ic('confirmado',15):''}Em uso`,'op '+(x.uso?'sel':''),`aria-pressed="${x.uso}"`)}</div>
 ${arma?`<div class="mo-bloco"><div class="mo-l golpe"><div class="seg" role="group" aria-label="Distância">${lig('icac:1',`Corpo a corpo${x.cac?` ${sinal(val(atrArma(x)))} no dano`:''}`,x.cac)}${lig('icac:0','À distância',!x.cac)}</div>${sel('i-per','Perícia',PERS.map(p=>p[0]),x.per||(x.cac?'Luta':'Pontaria'))}${sel('i-atr','Atributo',AT.filter(a=>!x.cac||['For','Des'].includes(a[0])),atrArma(x))}</div><div class="mo-l quatro">${cp('i-dano','Dano base',x.dano,'placeholder="1d6"')}${cp('i-td','Tipo de dano',x.td,'placeholder="Cortante"')}${cp('i-crit','Crítico',x.crit,'placeholder="20"')}${cp('i-alc','Alcance',x.alc,'placeholder="Toque"')}</div></div>`:''}
 ${pr?`<div class="mo-bloco mo-l tres"><div class="mo-passo"><span>Bônus de Defesa</span>${passoB('idef',sinal(x.def),x.def>0,'bônus de Defesa')}</div><div class="mo-passo"><span>Penalidade</span>${passoB('ipen',x.pen?'−'+x.pen:0,x.pen>0,'penalidade')}</div>${sel('i-penAlvo','Aplicar penalidade em',ALVOS.slice(1),x.penAlvo,'Sem alvo')}</div>`:''}
 <div class="mo-l ${arma?'dois':''}">${sel('i-prof','Categoria de proficiência',PROF_TIPO[x.tipo].map(id=>[id,nomeProf(id)]),x.prof,'Sem categoria')}${arma?cp('i-cat','Categoria da arma',x.cat,'placeholder="Ex. Leve"'):''}</div>${semProf(x)?`<p class="mo-aviso">Sem proficiência em ${nomeProf(x.prof)}. O uso é mais difícil; o mestre define quanto.</p>`:''}
 <label class="mo-desc">Descrição<textarea data-in="criacao.i-desc" maxlength="1000" placeholder="Para que serve?">${esc0(x.desc)}</textarea></label></section>`}
const profs=()=>{const n=D.prof.length;return `<section class="cr-prof" aria-label="Proficiências"><div class="tit"><h2>Proficiências</h2><span class="${n===2?'':'aberto'}">Escolha 2. ${n} de 2</span></div><div class="cr-prof-l" data-rola="profs">${PROF.map(([id,t])=>{const on=D.prof.includes(id);return ab('prof:'+id,`<i>${on?ic('confirmado',14):''}</i><span>${t}</span>`,on?'on':'',`aria-pressed="${on}" ${!on&&n>=2?'disabled':''}`)}).join('')}${D.outras.map((t,i)=>`<span class="cr-outra"><input data-in="criacao.o-${i}" aria-label="Proficiência ${i+1}" placeholder="Nome da proficiência" maxlength="120" value="${esc0(t)}">${ab('solta-prof:'+i,ic('fechar',14),'pm',`aria-label="Retirar proficiência ${i+1}"`)}</span>`).join('')}${ab('nova-prof',ic('adicionar',14)+' Outra','cr-mais')}</div></section>`}
function etMoc(){return `<div class="cr-e6 moc"><div class="cr-e6-cima"><div class="mo-esq">${cargaM()}${emUso()}</div><section class="mo-bolsas" aria-label="Itens" data-rola="bolsas">${bolsa(true,'Preparados')}${bolsa(false,'Carregados')}</section>${bancadaI()}</div>
 <div class="cr-faixa"><section class="mo-din" aria-label="Dinheiro"><h2>Dinheiro</h2>${cp('din','Dinheiro inicial',D.din,'inputmode="decimal" placeholder="0"')}</section>${profs()}
 <section class="mo-imp" aria-label="Implantes"><div class="tit"><h2>Implantes</h2></div><div class="mo-fichas" data-rola="imps">${D.imp.map(v=>ab('imp:'+v.id,`<span><b>${esc0(v.n)||'Sem nome'}</b><small>${v.inst?'Instalado':'Fora do corpo'}</small></span><strong>${v.inst?'−'+-pesoImp(v):'0'}</strong>`,'mo-chip '+(v.inst?'':'solto'))).join('')}${vagaM('novo-imp','Implante','Novo implante')}</div></section>
 <section class="mo-aj" aria-label="Ajustes da mesa"><div class="tit"><h2>Ajustes da mesa</h2></div><div class="mo-fichas" data-rola="ajs">${D.aj.map(a=>ab('aj:'+a.id,`<strong>${sinal(a.val)}</strong><span><b>${a.alvo}</b><small>${esc0(a.motivo.trim())||'Sem motivo, não soma'}</small></span>`,'mo-chip '+(a.motivo.trim()?'':'solto'))).join('')}${vagaM('novo-aj','Ajuste','Novo ajuste')}</div></section>
 <section class="cr-def" aria-label="Defesa"><h2>Defesa</h2><b>${total('def')}</b><span>Modificador</span>${passoB('def',sinal(D.def),D.def>-999,'modificador de Defesa')}<p>Não repita armadura e escudo, que já entram sozinhos.</p></section></div></div>`}
pops['criacao-equipa']=p=>{const l=D.itens.filter(x=>x.tipo===p.k);return [{Arma:'Armas em uso',Armadura:'Escolher armadura',Escudo:'Escolher escudo'}[p.k],`<p>${p.k==='Arma'?'Cada arma em uso aparece como ataque no Jogar.':'Só uma peça por vez. Escolher outra troca a atual.'}</p><div class="opcs">${l.map(x=>ab('usa:'+x.id,`<b>${esc0(x.n)||'Sem nome'}${x.uso?ic('confirmado',15):''}</b><span>${esc0(p.k==='Arma'?danoArma(x)+' '+x.td:sinal(x.def)+' na Defesa')}</span>`,'opc '+(x.uso?'sel':''),`aria-pressed="${x.uso}"`)).join('')||'<p>Nenhum item desse tipo na mochila.</p>'}</div><div class="linha">${ab('cria:'+p.k,ic('adicionar',15)+' Criar '+p.k.toLowerCase(),'btn')}${ab('fecha','Pronto','btn forte')}</div>`]}
pops['criacao-imp']=p=>{const v=D.imp.find(x=>x.id===p.id),n=pesoImp(v);return ['Implante',`${cp('v-n','Nome',v.n,'maxlength="120"')}<label>Descrição e efeitos<textarea data-in="criacao.v-desc" rows="3" maxlength="1000">${esc0(v.desc)}</textarea></label>${cp('v-dias','Dias de implantação',v.dias,'inputmode="numeric"')}<div class="linha">${ab('vliga:inst','Instalado','op '+(v.inst?'sel':''),`aria-pressed="${v.inst}"`)}${ab('vliga:ciber','Cibernético','op '+(v.ciber?'sel':''),`aria-pressed="${v.ciber}"`)}</div><p class="previa" aria-live="polite">${n?`Limite de Sobrecarga −${-n}`:'Não muda o limite'}</p>${v.inst&&v.ciber&&!D.prof.includes('ciberneticos')?'<p class="mo-aviso">Sem proficiência em Itens cibernéticos. O mestre define o efeito.</p>':''}<div class="linha">${ab('fecha','Pronto','btn forte')}${bt('tira-criacao-imp',S.certo==='cimp'?'Confirmar remoção':'Remover','btn')}</div>`]}
pops['criacao-aj']=p=>{const a=D.aj.find(x=>x.id===p.id);return ['Ajuste da mesa',`<p class="dica">Quando faltar uma regra, informe o valor e o motivo. Somente ajustes justificados entram nos cálculos.</p>${sel('j-alvo','Aplicar em',ALVOS.slice(1),a.alvo)}<div class="mo-passo"><span>Modificador</span>${passoB('ajval',sinal(a.val),a.val>-999,'modificador')}</div>${cp('j-motivo','Motivo',a.motivo,'maxlength="120" placeholder="O que foi combinado"')}<div class="linha">${ab('fecha','Pronto','btn forte')}${bt('tira-criacao-aj',S.certo==='caj'?'Confirmar remoção':'Remover','btn')}</div>`]}
pops['criacao-atr']=p=>{const n=nAt(p.k);return [n,`<p>${C_ATR.find(a=>a[0]===n)[1]}</p>`]}
pops['criacao-pers']=()=>['Descrições das perícias',`<dl class="cr-desc">${C_PER.map(c=>`<div><dt>${c[0]}</dt><dd>${c[3]}</dd></div>`).join('')}</dl>`]

/* Etapa 7: Revisão. Seis blocos, cada um com a forma do que resume. */
const nada='<p class="cr-nenhuma">Nenhuma escolha</p>'
function etRev(l){const bloco=(i,c,corpo)=>{const p=l.filter(x=>x.e===i);return `<article class="cr-rev ${c} ${p.length?'falta':''}" aria-label="${ETAPAS[i]}"><header><h2>${ETAPAS[i]}</h2>${p.length?`<span class="cr-sel">falta ${p.length}</span>`:''}${ab('ir:'+i,'Editar','btn',`aria-label="Editar ${ETAPAS[i]}"`)}</header><div class="cr-rev-c" data-rola="rev${i}">${corpo}${p.length?`<ul class="cr-rev-p">${p.map(x=>`<li>${esc0(x.m)}</li>`).join('')}</ul>`:''}</div></article>`}
 const e=D.ess,pe=Object.keys(D.per).filter(p=>D.per[p]).sort((a,b)=>D.per[b]-D.per[a]),fx=Object.entries(parcelas())
 return `<div class="cr-e7">${bloco(0,'r-perfil',D.nome||D.motivacao?`<div class="cr-r-id"><span class="cr-mini">${D.img?desenho(0):ic('nav-perfil',34)}</span><div><b>${nomeD()}</b><p>${esc0(D.patente)||'Recruta'}${D.jogador?`, jogador ${esc0(D.jogador)}`:''}</p></div></div>${D.motivacao?`<blockquote>${esc0(D.motivacao)}</blockquote>`:''}`:nada)}
 ${bloco(1,'r-atr',usaAtr()||usaAsp()?`<div class="cr-r-atr">${AT.map(([k])=>`<div class="${D.sobre===k?'so':''}"><small>${k}</small><b>${val(k)}</b></div>`).join('')}</div><div class="cr-r-asp">${ASPS.filter(a=>D.asp[a[0]]).map(([id,n])=>`<span style="--cor:var(--${id})">${n} <b>${D.asp[id]}</b></span>`).join('')}</div>${D.sobre?`<p>Sobrecarga por ${nAt(D.sobre)}</p>`:''}`:nada)}
 ${bloco(2,'r-per',pe.length?`<ul>${pe.map(p=>`<li class="g${D.per[p]}"><span>${p}</span><em>${dados(p)}</em></li>`).join('')}</ul>`:nada)}
 ${bloco(3,'r-hab',D.hab.length?D.hab.map(h=>`<div class="cr-r-hab" style="--cor:var(--${hab(h.n)[1]})"><b>${h.n}</b><small>${nAsp(hab(h.n)[1])} ${hab(h.n)[2]}</small></div>`).join(''):nada)}
 ${bloco(4,'r-ess',e.conceito||D.mans.length?`<b class="cr-r-conc">${esc0(e.conceito)||'Sem conceito'}</b><dl class="conta"><div><dt>Forma primária</dt><dd>${esc0(e.forma)||'Em branco'}</dd></div><div><dt>Efeito primário</dt><dd>${esc0(e.efeito)||'Em branco'}</dd></div><div><dt>Cartas</dt><dd>${D.cartas.length}</dd></div><div><dt>${D.mans.length===1?'Técnica':'Técnicas'}</dt><dd>${D.mans.length}</dd></div></dl>`:nada)}
 ${bloco(5,'r-moc',D.itens.length||D.imp.length||D.prof.length?`<div class="cr-r-itens">${D.itens.map(x=>`<span class="t-${x.tipo}">${icT(x.tipo,18)}${esc0(x.n)||'Sem nome'}</span>`).join('')}</div><dl class="conta"><div><dt>Implantes</dt><dd>${D.imp.length}</dd></div><div><dt>Proficiências</dt><dd>${D.prof.length}</dd></div><div><dt>Dinheiro</dt><dd>${br(nuL(D.din))}</dd></div></dl>`:nada)}
 <section class="cr-formulas" aria-label="Como os valores foram calculados" data-rola="formulas"><h2>Como os valores foram calculados?</h2>${[['Ser',ser(),'(Brio + Cognição + maior atributo físico) ÷ 3, arredondado para cima'],['PV',total('pv'),'5 + 4 × Vigor, p. 17'],['PE',total('pe'),'2 + 2 × Ser, p. 18'],['Defesa',total('def'),'10 + Destreza + equipamentos + modificador, p. 19'],['Sobrecarga',D.sobre?total('so'):'?','Atributo de Sobrecarga + Adaptação − implantes, pp. 22 e 23']].map(([n,v,t])=>`<div><b>${v}</b><h3>${n}</h3><p>${t}</p></div>`).join('')}</section></div>`}

/* Tela */
const CORPO=[etPerfil,etAtr,etPer,etHab,etEss,etMoc,etRev]
TELAS.criacao={area:'personagens',
 situacoes:[['comeco','Começo, rascunho vazio'],['meio','No meio, etapa 3'],['quase','Quase pronta, com pendências'],['pronta','Pronta, sem pendências'],['abrindo','Abrindo'],['erro','Erro ao salvar'],['limite','Valor fora do limite']],
 poe(k){D=clone(k==='meio'||k==='erro'||k==='limite'?meio():k==='quase'?quase():k==='pronta'?pronta():vazio());marca=''},
 html(){if(sitT()==='abrindo')return `<div class="cr-espera"><p role="status">Abrindo ficha…</p></div>`
  const m=JSON.stringify({...D,etapa:0,foco:0,pfoco:0,hfoco:0,filtro:0,item:0,carta:0,man:0,salvando:0})
  if(marca&&m!==marca){D.salvando=true;clearTimeout(relogio);relogio=setTimeout(()=>{D.salvando=false;const e=$('.cr-salvo[role=status]');if(e)e.innerHTML=svg(G.salvar({estado:'salvo'}),16)+' Salvo'},450)}marca=m
  const l=pend();return `<div class="cr cr-n${D.etapa}">${lado(l)}${progresso(l)}<section class="cr-palco" aria-labelledby="cr-t"><h2 id="cr-t" class="cr-titulo"><small>Etapa ${D.etapa+1} de 7</small>${ETAPAS[D.etapa]}</h2>${sitT()==='limite'?'<p class="cr-erro" role="alert">Confira o campo Dinheiro. O valor excede os limites da ficha.</p>':''}${CORPO[D.etapa](l)}</section>${rodape(l)}</div>`}}

/* Ações */
const troca=(l,x)=>{const i=l.indexOf(x);i<0?l.push(x):l.splice(i,1)}
const it=()=>D.itens.find(x=>x.id===D.item), man=()=>D.mans.find(x=>x.id===D.man), ct=()=>D.cartas.find(x=>x.id===D.carta), imp=()=>D.imp.find(x=>x.id===S.pop.id), aj=()=>D.aj.find(x=>x.id===S.pop.id)
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)), novoId=()=>'n'+Date.now()+Math.floor(Math.random()*1e4), ult=x=>+x.split('|')[1]
const irPara=i=>{D.etapa=+i;S.pop=null;const e=$('.T>main');if(e)e.scrollTop=0;setTimeout(()=>{const m=$('.T>main');if(m)m.scrollTop=0;scrollTo(0,0)})}
const cria=(t,prep=true)=>{const x=itemN(t,prep,{id:novoId()});D.itens.push(x);D.item=x.id;S.pop=null;return '.tela-criacao .mo-nome'}
const F={
 ir:irPara, 'asp-ir'(id){D.foco=id;irPara(1)}, conclui(){if(!pend().length)FAZ['abre-ficha']()}, tentar(){S.sit.criacao='meio'}, fecha(){S.pop=null},
 img(){D.img=true}, 'sem-img'(){D.img=false},
 matr(x){const k=x.split('|')[0];D.atr[k]=lim(D.atr[k]+ult(x),1,3)}, sobre(k){D.sobre=k}, 'atr-sobre'(k){S.pop={t:'criacao-atr',k}},
 asp(id){D.foco=id}, masp(x){const id=x.split('|')[0];D.asp[id]=lim(D.asp[id]+ult(x),0,2);D.foco=id},
 treino(id){const t=treinamento();D.treino=t.sel.includes(id)?D.treino.filter(x=>x!==id):[...D.treino.filter(x=>t.empate.includes(x)),id].slice(-t.vagas)},
 pfoco(p){D.pfoco=p}, mper(x){const p=x.split('|')[0];D.per[p]=lim((D.per[p]??0)+ult(x),0,2);if(!D.per[p])delete D.per[p];D.pfoco=p}, 'todas-per'(){S.pop={t:'criacao-pers'}},
 hfoco(n){D.hfoco=n}, aprende(n){if(D.hab.length<3&&(!tem(n)||hab(n)[4]))D.hab.push({n})}, 'escolhe-hab'(){return '.cr-h.livre'},
 'edita-ess'(k){S.pop={t:'criacao-ess'};return `.pop .opc[data-do^="criacao-${k}:"]:not(.sel)`},
 forma(x){troca(D.ess.formas,x)}, efeito(x){if(D.ess.efeitos.includes(x)||D.ess.efeitos.length<limites().ef)troca(D.ess.efeitos,x)}, naipe(x){troca(D.ess.naipes,x)},
 man(x){D.man=x}, 'nova-man'(){const id=novoId();D.mans.push({id,n:'',desc:'',forma:D.ess.formas[0],efs:[D.ess.efeitos[0]],tempo:'Ação padrão',alc:'Curto (6 m)',res:'direta',dano:'',complexa:false,sub:1});D.man=id;return '.b-nome'},
 mforma(x){man().forma=x}, mtempo(x){man().tempo=x}, malc(x){man().alc=x}, mres(x){man().res=x}, complexa(){man().complexa=!man().complexa}, msub(x){man().sub=Math.max(1,man().sub+ult(x))},
 carta(x){D.carta=x}, 'nova-carta'(n){const id=novoId();D.cartas.push({id,n:'',naipe:n,custo:null,desc:'',con:true,mao:true});D.carta=id;return '.c-ed input'},
 knaipe(x){ct().naipe=x}, kcusto(x){ct().custo=Math.max(0,(ct().custo??0)+ult(x))}, kliga(k){ct()[k]=!ct()[k]},
 item(x){D.item=x}, cria(t){return cria(t)}, 'novo-item'(p){return cria('Item',p==='1')}, equipa(k){S.pop={t:'criacao-equipa',k}},
 usa(id){const x=D.itens.find(i=>i.id===id);x.uso=!x.uso;D.item=id;if(x.uso&&['Armadura','Escudo'].includes(x.tipo))D.itens.forEach(o=>{if(o!==x&&o.tipo===x.tipo)o.uso=false})},
 itipo(t){const x=it();if(x.tipo===t)return;x.tipo=t;x.uso=false;x.prof='';if(t==='Arma'&&!x.dano&&!x.per)x.cac=true}, iprep(v){it().prep=v==='1'}, icac(v){const x=it();x.cac=v==='1';x.per='';x.atr=''},
 idef(x){it().def=lim(it().def+ult(x),0,9999)}, ipen(x){it().pen=lim(it().pen+ult(x),0,9999)}, def(x){D.def=lim(D.def+ult(x),-999,999)},
 prof(x){if(D.prof.includes(x)||D.prof.length<2)troca(D.prof,x)}, 'nova-prof'(){D.outras.push('');return `[data-in="criacao.o-${D.outras.length-1}"]`}, 'solta-prof'(i){D.outras.splice(+i,1)},
 'novo-imp'(){const id=novoId();D.imp.push({id,n:'',desc:'',dias:'',ciber:false,inst:true});S.pop={t:'criacao-imp',id};return '[data-in="criacao.v-n"]'}, imp(id){S.pop={t:'criacao-imp',id}}, vliga(k){imp()[k]=!imp()[k]},
 'novo-aj'(){const id=novoId();D.aj.push({id,alvo:'Defesa',val:0,motivo:''});S.pop={t:'criacao-aj',id};return '[data-in="criacao.j-alvo"]'}, aj(id){S.pop={t:'criacao-aj',id}}, ajval(x){aj().val=lim(aj().val+ult(x),-999,9999)},
 'tira-per'(p){delete D.per[p]}, 'tira-hab'(i){D.hab.splice(+i,1)}}
Object.entries(F).forEach(([k,f])=>FAZ[(k.startsWith('tira-')?'tira-criacao-'+k.slice(5):'criacao-'+k)]=f)
/* Excluir pede dois cliques. */
const dois=(marcaC,apaga)=>()=>{if(S.certo!==marcaC){S.certo=marcaC;return}S.certo=null;apaga()}
FAZ['tira-criacao-item']=dois('citem',()=>{const i=D.itens.indexOf(it());D.itens.splice(i,1);D.item=(D.itens[i]??D.itens[i-1])?.id??''})
FAZ['tira-criacao-man']=dois('cman',()=>{D.mans.splice(D.mans.indexOf(man()),1);D.man=D.mans[0]?.id??''})
FAZ['tira-criacao-carta']=dois('ccarta',()=>{D.cartas.splice(D.cartas.indexOf(ct()),1);D.carta=D.cartas[0]?.id??''})
FAZ['tira-criacao-imp']=dois('cimp',()=>{D.imp=D.imp.filter(x=>x.id!==S.pop.id);S.pop=null})
FAZ['tira-criacao-aj']=dois('caj',()=>{D.aj=D.aj.filter(x=>x.id!==S.pop.id);S.pop=null})
const soInt=v=>v.replace(/\D/g,'').slice(0,4), soDec=v=>(v.replace('.',',').match(/^\d{0,4}(,\d{0,2})?/)||[''])[0]
DIGITA.criacao=(k,v)=>{const i=k.indexOf('-'),g=i<0?'':k.slice(0,i),c=i<0?k:k.slice(i+1)
 if(!g){D[k]=k==='cap'||k==='din'?soDec(v):v}
 else if(g==='e')D.ess[c]=v
 else if(g==='vinc')D.hab[+c].alvo=v
 else if(g==='k')ct()[c]=v
 else if(g==='m'){const m=man();if(c.startsWith('ef')){const n=+c[2];v?m.efs[n]=v:m.efs.splice(n,1)}else m[c]=v}
 else if(g==='i')it()[c]=c==='q'?soInt(v):c==='esp'?soDec(v):v
 else if(g==='v')imp()[c]=c==='dias'?soInt(v):v
 else if(g==='j')aj()[c]=v
 else if(g==='o')D.outras[+c]=v}
})()
