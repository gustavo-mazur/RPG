// PROTÓTIPO. Tela Personagem: inventário T17, T18, T19, T24 e T32. A roda comanda a tela:
// o aspecto escolhido mostra as habilidades que abre e acende as perícias que treina.
const habC=n=>C_HAB.find(h=>h[0]===n), perC=n=>C_PER.find(p=>p[0]===n), asp=id=>ASP.find(a=>a[0]===id)
const LIMITE=()=>({atr:4,asp:5+2*(NIVEL-1),hab:3+NIVEL-1,maxAsp:NIVEL===1?2:5})
const usadoAtr=()=>ATR.reduce((t,a)=>t+(a[0]==='Ser'?0:a[2]-1),0), usadoAsp=()=>ASP.reduce((t,a)=>t+a[2],0)
const CUSTO=Object.fromEntries([...HAB,...MAIS[5].hab,...MAIS[10].hab].map(h=>[h[0],h[3]]))
C_HAB.forEach(h=>{USOS[h[0]]??=[];CUSTO[h[0]]??=custoCurto(h[0])})

/* Edição: um rascunho só para atributos, aspectos, habilidades e perícias. Salvar é uma ação; Cancelar volta tudo. */
const foto=()=>JSON.stringify([ATR.map(a=>a[2]),ASP.map(a=>a[2]),HAB,PER.map(p=>p[2]),S.sobre,S.treino])
const poe=t=>{const [a,b,h,p,s,tr]=JSON.parse(t);ATR.forEach((x,i)=>x[2]=a[i]);ASP.forEach((x,i)=>x[2]=b[i]);HAB.splice(0,HAB.length,...h);PER.forEach((x,i)=>x[2]=p[i]);S.sobre=s;S.treino=tr}
const recalcula=()=>{atr('Ser')[2]=Math.ceil((atr('Brio')[2]+atr('Cog')[2]+Math.max(...['For','Des','Vig'].map(k=>atr(k)[2])))/3)
 S.pv=Math.max(0,max.pv()-S.ed.dano);S.pe=Math.max(0,max.pe()-S.ed.gasto)}

/* Três aspectos treinam perícias: os maiores. Só o empate é escolha. */
function treinamento(){const corte=ASP.map(a=>a[2]).sort((a,b)=>b-a)[2],acima=ASP.filter(a=>a[2]>corte).map(a=>a[0]),empate=ASP.filter(a=>a[2]===corte).map(a=>a[0])
 if(acima.length+empate.length===3)return {fixos:[...acima,...empate],empate:[],sel:[...acima,...empate],vagas:0}
 const v=3-acima.length;return {fixos:acima,empate,vagas:v,sel:[...acima,...S.treino.filter(x=>empate.includes(x)).slice(0,v)]}}
/* Encaixa as perícias nas vagas sozinho: 1 de Combate, 1 de Defesa, 5 dos aspectos e as livres da Cognição. */
function vagas(){const t=treinamento().sel,tipos=[['Combate',1,n=>['Luta','Conjuração','Pontaria'].includes(n)],['Defesa',1,n=>['Determinação','Reflexos','Resistência'].includes(n)],['Dos aspectos',5,n=>perC(n)[2].some(a=>t.includes(a))],['Livres',atr('Cog')[2],()=>true]]
 const lugar=tipos.flatMap(([n,q,f])=>Array.from({length:q},()=>({n,f,de:null})))
 const tenta=(p,visto)=>lugar.some((l,i)=>{if(visto.has(i)||!l.f(p))return false;visto.add(i);if(!l.de||tenta(l.de,visto)){l.de=p;return true}return false})
 const sobra=PER.filter(p=>p[2]).map(p=>p[0]).filter(p=>!tenta(p,new Set()))
 return {tipos:tipos.map(([n,q])=>[n,lugar.filter(l=>l.n===n&&l.de).length,q]),sobra,cabe:p=>{const copia=lugar.map(l=>l.de),ok=tenta(p,new Set());lugar.forEach((l,i)=>l.de=copia[i]);return ok}}}
/* erro impede salvar; falta só avisa, como no app. */
function pendencias(){const L=LIMITE(),erro=[],falta=[],n=(q,um,mais)=>q===1?um:`${q} ${mais}`
 const a=L.atr-usadoAtr(),b=L.asp-usadoAsp(),h=L.hab-HAB.length
 if(NIVEL===1&&a>0)falta.push(n(a,'1 ponto de atributo','pontos de atributo'))
 if(b>0)falta.push(n(b,'1 ponto de aspecto','pontos de aspecto'));if(h>0)falta.push(n(h,'1 habilidade','habilidades'))
 HAB.forEach(x=>{const c=habC(x[0]);if(asp(c[1])[2]<c[2])erro.push(`${x[0]} pede ${asp(c[1])[1]} ${c[2]}`)
  if(['Afinidade','Eficiência','Despertar Simples'].includes(x[0])&&NIVEL===1&&!x[4])falta.push(`vínculo de ${x[0]}`)
  if(x[0]==='Primeiro Socorros'&&!per('Medicina')[2])falta.push('Medicina treinada para Primeiro Socorros')})
 if(NIVEL===1){const v=vagas(),t=treinamento(),g=PER.filter(p=>p[2]===2).length;if(t.sel.length<3)falta.push('desempate dos aspectos de treino')
  v.sobra.forEach(p=>erro.push(`${p} não cabe nas vagas de perícia`));const q=v.tipos.reduce((s,x)=>s+x[2]-x[1],0)-v.sobra.length;if(q>0)falta.push(n(q,'1 perícia','perícias'));if(g<2)falta.push(n(2-g,'1 perícia em grau 2','perícias em grau 2'))}
 return {erro,falta}}

/* Desenho */
const ANEIS=()=>Math.max(3,...ASP.map(a=>a[2]))
function rodaG(){const R=ANEIS(),w=70/R,pt=(g,r)=>{const t=g*Math.PI/180;return (r*Math.sin(t)).toFixed(2)+' '+(-r*Math.cos(t)).toFixed(2)}
 return `<svg class="rodag" viewBox="-122 -122 244 244" role="group" aria-label="Roda dos aspectos"><circle r="121" fill="var(--tinta)"/><circle r="97" fill="var(--papel-claro)"/><defs>${ROD.map((id,i)=>{const vira=i===2||i===3,a=i*60,b=a+60;return `<path id="r-${id}" d="${vira?`M${pt(b,113)}A113 113 0 0 0 ${pt(a,113)}`:`M${pt(a,105)}A105 105 0 0 1 ${pt(b,105)}`}"/>`}).join('')}</defs>
 ${ROD.map((id,i)=>{const a=asp(id),sel=S.asp===id;return `<g data-do="asp:${id}" class="fatia ${sel?'sel':''}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${a[1]}, ${a[2]}">${Array.from({length:R},(_,r)=>`<path d="${arco(i+1,24+r*w,24+(r+1)*w-1.5)}" fill="var(--${id})" opacity="${a[2]>r?1:.2}"/>`).join('')}<path d="${arco(i+1,98.5,120)}" fill="${sel?`var(--${id})`:'transparent'}"/><text fill="${sel?'var(--tinta)':'var(--papel-claro)'}"><textPath href="#r-${id}" startOffset="50%" text-anchor="middle">${a[1]} ${a[2]}</textPath></text></g>`}).join('')}
 <circle r="21" fill="var(--papel-claro)"/><path d="M0-15Q2.5-2.5 15 0Q2.5 2.5 0 15Q-2.5 2.5-15 0Q-2.5-2.5 0-15Z" fill="var(--tinta)"/></svg>`}
const passo=(k,v,menos,mais,rot)=>`<span class="mm">${bt(k+':-1',ic('diminuir',15),'pm',`aria-label="Diminuir ${rot}" ${menos?'':'disabled'}`)}<b>${v}</b>${bt(k+':1',ic('adicionar',15),'pm',`aria-label="Aumentar ${rot}" ${mais?'':'disabled'}`)}</span>`
const estado=h=>HAB.some(x=>x[0]===h[0])?'tem':asp(h[1])[2]>=h[2]?'livre':'trava'
function detalheHab(){const h=habC(S.hab),e=estado(h),a=asp(h[1]),L=LIMITE(),meu=HAB.find(x=>x[0]===h[0]),falta=h[2]-a[2]
 const alvo=meu&&{Afinidade:CARTAS,'Eficiência':CARTAS,'Despertar Simples':MAN}[h[0]]
 const pode=e==='livre'||(e==='tem'&&h[4]),cheio=HAB.length>=L.hab
 return `<div class="p-det"><p>${meu&&L.hab<5?'Você já treinou esta habilidade.':h[5]}</p>${e==='trava'||(S.ed&&pode&&cheio)?`<p class="aviso-h">${e==='trava'?`Pede ${a[1]} ${h[2]}. ${falta===1?'Falta 1 ponto':`Faltam ${falta} pontos`}.`:`Você já tem ${HAB.length} de ${L.hab}. Retire uma para aprender esta.`}</p>`:''}
 ${alvo?HAB.map((x,i)=>x[0]!==h[0]?'':`<label class="alvo">Vinculada a<select data-in="h.${i}" ${S.ed?'':'disabled'}><option value="">Escolher</option>${alvo.map(c=>`<option value="${c[0]}" ${x[4]===c[0]?'selected':''}>${esc0(c[1])||'Sem nome'}</option>`).join('')}</select></label>`).join(''):''}<div class="linha">${S.ed&&pode?bt('aprende:'+h[0],meu?'Aprender de novo':'Aprender','btn forte',cheio?'disabled':''):''}<span class="dica">${h[4]?'Pode repetir. ':''}Livro, p. ${h[3]}</span></div></div>`}
// Colado na roda: tudo o que o aspecto escolhido oferece, em ordem de nível.
function painelAsp(){const a=asp(S.asp),L=LIMITE(),l=C_HAB.filter(h=>h[1]===a[0]).sort((x,y)=>x[2]-y[2]),resta=L.asp-usadoAsp()
 return `<section class="p-asp" style="--cor:var(--${a[0]})" aria-label="Habilidades de ${a[1]}"><header><h2>${a[1]}</h2>${S.ed?passo('masp',a[2],a[2]>0,a[2]<L.maxAsp&&resta>0,a[1]):`<b class="p-num">${a[2]}</b>`}${bt('sobreasp','Sobre','lk',`aria-label="O que ${a[1]} faz"`)}</header>${S.ed?`<p class="resta">${resta===1?'Resta 1 ponto':`Restam ${resta} pontos`}, até ${L.maxAsp} por aspecto</p>`:''}
 <div class="oferta">${l.map((h,i)=>{const e=estado(h),q=HAB.filter(x=>x[0]===h[0]).length;return bt('vehab:'+h[0],`<i>${h[2]}</i><span>${h[0]}</span>${e==='tem'?ic('confirmado',17)+(q>1?`<small>×${q}</small>`:''):''}`,e+(S.hab===h[0]?' sel':'')+(i&&l[i-1][2]!==h[2]?' sobe':''),`aria-pressed="${S.hab===h[0]}" aria-label="${h[0]}, nível ${h[2]}, ${{tem:'aprendida',livre:'disponível',trava:'bloqueada'}[e]}"`)}).join('')}</div>${detalheHab()}</section>`}
// Do outro lado da roda: o que o personagem já treinou.
const cartaoHab=h=>{const c=habC(h[0]);return `<article class="treinada ${S.hab===h[0]?'sel':''}" style="--cor:var(--${h[1]})">${bt('vehab:'+h[0],`<b>${h[0]}</b><small>${asp(h[1])[1]} ${c[2]}</small>`,'t-nome',`aria-pressed="${S.hab===h[0]}"`)}<p>${c[5]}${h[4]?` <b>Vinculada a ${esc0([...MAN,...CARTAS].find(x=>x[0]===h[4])?.[1]??'')||'algo sem nome'}.</b>`:''}</p><footer><span>${h[3]}</span>${S.ed?bt('esquece:'+h[0],'Retirar','btn',`aria-label="Retirar ${h[0]}"`):bt('hab:'+h[0],USOS[h[0]].length?'Usar':'Ajuste','btn',`aria-label="${USOS[h[0]].length?'Usar':'Ajuste da mesa em'} ${h[0]}"`)}</footer></article>`}
function suasHab(){const L=LIMITE(),vago=Math.max(0,L.hab-HAB.length)
 return `<section class="p-suas ${L.hab>4?'muitas-h':''}"><div class="tit"><h2>Habilidades treinadas</h2><span>${HAB.length} de ${L.hab}</span></div><div class="treinadas">${HAB.map(cartaoHab).join('')}${Array.from({length:vago},()=>`<div class="vaga-h"><b>Vaga livre</b><span>${S.ed?'Escolha um aspecto na roda e aprenda uma habilidade.':'Edite o personagem para preencher.'}</span></div>`).join('')}</div></section>`}
function gradePer(){const v=S.ed&&vagas(),g2=PER.filter(p=>p[2]===2).length,t=treinamento()
 return `<section class="p-per"><div class="tit"><h2>Perícias</h2>${S.ed?`<div class="vagas">${v.tipos.map(([n,q,m])=>`<span class="${q<m?'aberta':''}">${n} <b>${q}/${m}</b></span>`).join('')}<span class="${g2<2?'aberta':''}">Grau 2 <b>${g2}/2</b></span></div>`:`<p class="dica">Em destaque, as de <b>${asp(S.asp)[1]}</b></p>`}</div>
 ${S.ed&&t.vagas?`<div class="desempate"><span>Empate: escolha ${t.vagas} para treinar perícias</span>${t.empate.map(id=>bt('treino:'+id,asp(id)[1],'op '+(t.sel.includes(id)?'sel':''),`aria-pressed="${t.sel.includes(id)}"`)).join('')}</div>`:''}
 <div class="colunas">${ATR.map(a=>`<div><h3>${a[1]}</h3>${PER.filter(p=>p[1]===a[0]).sort((x,y)=>y[2]-x[2]||x[0].localeCompare(y[0])).map(p=>{const la=perC(p[0])[2].includes(S.asp),c=`pe-l ${p[2]?'':'sem'} ${la?'la':''} ${v&&v.sobra.includes(p[0])?'sobra':''}`,cor=`style="--cor:var(--${S.asp})"`
  return S.ed?`<div class="${c}" ${cor}><span>${p[0]}</span>${passo('mper:'+p[0],p[2],p[2]>0,p[2]===0?v.cabe(p[0]):p[2]===1&&g2<2,p[0])}</div>`:bt('veper:'+p[0],`${svg(G.pericia({grau:p[2]}),15)}<span>${p[0]}</span><em>${DADO_GRAU[p[2]].map(f=>dd(f,null,19)).join('')}</em>`,c,cor+` aria-label="${p[0]}, ${p[2]?'grau '+p[2]:'sem treino'}"`)}).join('')}</div>`).join('')}</div></section>`}
function personagem(){const {erro,falta}=pendencias()
 return `<div class="P">${!S.ed&&(erro.length||falta.length)?`<p class="pend"><span>Falta escolher: ${[...erro,...falta].join(', ')}.</span>${NIVEL===1?bt('editar','Completar','btn'):''}</p>`:''}
 <div class="p-cima"><div class="p-lado"><div class="p-roda">${rodaG()}${S.ed?'':bt('editar','Editar personagem','btn',NIVEL>1?'disabled title="A evolução por nível ainda não tem regras definidas"':'')}</div>${painelAsp()}</div>${suasHab()}</div>${gradePer()}</div>`}
function barraEd(){const [pv,pe,so,de]=S.ed.antes,{erro,falta}=pendencias(),mudou=foto()!==S.ed.foto
 const d=[['PV máx.',pv,max.pv()],['PE máx.',pe,max.pe()],['Sobrecarga máx.',so,max.so()],['Defesa',de,defTotal()]].filter(x=>x[1]!==x[2])
 return `<section class="barra-ed ${S.aviso?'chama':''}" aria-label="Edição do personagem"><div><p class="previa">${d.length?d.map(x=>muda(...x)).join(''):mudou?'Nenhum total mudou':'Mude o que quiser. Nada vale até salvar.'}</p><p class="dica" aria-live="polite">${S.aviso?'<b>Salve ou cancele a edição para sair daqui.</b> ':''}${erro.length?`<b class="err">Para salvar: ${erro.join(', ')}.</b> `:''}${falta.length?`Ainda falta: ${falta.join(', ')}.`:''}</p></div><div class="linha">${bt('cancela-ed','Cancelar','btn')}${bt('salva-ed','Salvar','btn forte',mudou&&!erro.length?'':'disabled')}</div></section>`}
pops.atr=p=>{const a=atr(p.k),l=PER.filter(x=>x[1]===p.k).map(x=>x[0]);return [a[1]+' '+a[2],`<p>${C_ATR.find(x=>x[0]===a[1])[1]}</p>${p.k==='Ser'?'<p class="dica">Não recebe pontos. É a média entre Brio, Cognição e o maior atributo físico, arredondada para cima.</p>':''}${p.k===S.sobre?'<p class="dica"><b>É o seu atributo de Sobrecarga:</b> pode forçar, manter ou rerrolar este dado.</p>':''}<p class="dica">${DADO_ATR[a[2]]?`Soma um d${DADO_ATR[a[2]]} aos testes.`:'Com 1 ponto, não soma dado aos testes.'} Perícias: ${l.join(', ')}.</p>`]}
pops.per=p=>{const x=per(p.k),c=perC(p.k),A=[...ATR];const nome=id=>A.find(a=>a[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()===id)[1];return [p.k,`<p>${c[3]}</p><dl class="conta"><div><dt>Grau</dt><dd>${x[2]||'Sem treino'}</dd></div><div><dt>Atributos</dt><dd>${c[1].map(nome).join(', ')}</dd></div><div><dt>Aspectos</dt><dd>${c[2].map(i=>asp(i)[1]).join(', ')}</dd></div></dl><div class="linha">${bt('testar:'+p.k,'Testar em Jogar','btn forte')}</div>`]}
pops.asp=()=>{const a=asp(S.asp);return [a[1],`<p>${C_ASP.find(x=>x[0]===a[0])[2]}</p>`]}
const sai=()=>{S.ed=null;S.aviso=false;S.pop=null}
Object.assign(FAZ,{
 asp(x){S.asp=x;if(habC(S.hab)[1]!==x)S.hab=(HAB.find(h=>h[1]===x)??C_HAB.find(h=>h[1]===x))[0]}, sobreasp(){S.pop=S.pop?.t==='asp'?null:{t:'asp'}},
 vehab(x){S.hab=x;S.asp=habC(x)[1]}, veper(k){S.pop={t:'per',k}}, veatr(k){S.pop=S.pop?.t==='atr'&&S.pop.k===k?null:{t:'atr',k}},
 testar(k){S.aba='jogar';S.pop=null;abreTeste('per:'+k,k);return '[data-do=rolar]'},
 editar(){S.aba='personagem';S.pop=null;S.recibo='';S.ed={foto:foto(),antes:[max.pv(),max.pe(),max.so(),defTotal()],dano:max.pv()-S.pv,gasto:max.pe()-S.pe,pv:S.pv,pe:S.pe}},
 matr(x){const [k,d]=x.split(':');atr(k)[2]+=+d;recalcula()}, masp(d){asp(S.asp)[2]+=+d}, mper(x){const [k,d]=x.split(':');per(k)[2]+=+d},
 treino(id){const t=treinamento();S.treino=t.sel.includes(id)?S.treino.filter(x=>x!==id):[...S.treino.filter(x=>t.empate.includes(x)),id].slice(-t.vagas)},
 aprende(n){const h=habC(n);HAB.push([n,h[1],h[5],CUSTO[n]??''])}, esquece(n){HAB.splice(HAB.findLastIndex(h=>h[0]===n),1)},
 'cancela-ed'(){const e=S.ed;poe(e.foto);S.pv=e.pv;S.pe=e.pe;sai()},
 'salva-ed'(){const e=S.ed,novo=foto(),pv=S.pv,pe=S.pe;poe(e.foto);S.pv=e.pv;S.pe=e.pe;guarda('Personagem editado');poe(novo);S.pv=pv;S.pe=pe;S.tes={};mao();sai()}})
