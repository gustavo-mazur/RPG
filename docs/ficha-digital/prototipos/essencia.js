// PROTÓTIPO. Tela Essência: inventário T20 e T27. Como no app, cada mudança salva sozinha.
// MAN ganha 8 forma, 9 efeitos, 10 complexa, 11 subtotal. CARTAS ganha 5 conhecida, 6 na mão.
const ESS={conceito:'Desinteresse',forma:'Bocejos',efeito:'Proteção',texto:'Tudo que chega perto perde a força, como se não valesse o esforço. (Texto de exemplo)',formas:['Emanação','Fortificação / Revestimento'],efeitos:['Proteção','Condição','Movimentação','Dano','Acúmulo'],naipes:['ataque','efeitos','utilidade']}
const FE={absorver:[1,['Proteção','Acúmulo']],peso:[0,['Condição','Dano']],bocejo:[0,['Condição']],couraca:[1,['Proteção']],puxao:[0,['Movimentação','Dano']],desabar:[0,['Dano','Condição','Dano']],devolver:[0,['Dano','Acúmulo']],casulo:[0,['Proteção','Proteção']],silencio:[0,['Condição']],ancora:[0,['Condição','Movimentação']]}
const mod=(l,n)=>l.find(x=>x[0]===n)?.[1]??0
function completa(){MAN.forEach(m=>{if(m.length>8)return;const f=FE[m[0]];m[8]=C_FORMA[f[0]][0];m[9]=[...f[1]];m[10]=false;m[11]=m[2]-mod(C_TEMPO,m[4])-mod(C_ALC,m[3])});CARTAS.forEach(c=>{if(c.length<7){c[5]=true;c[6]=true}});S.ct=CARTAS[0]?.[0]}
const LE=()=>({conhece:asp('introspeccao')[2]+HAB.filter(h=>h[0]==='Afinidade').length,leva:2*asp('introspeccao')[2],efeitos:temHab('Domínio Aprimorado')?7:5})
const repete=n=>C_EF.find(e=>e[0]===n)[2]
/* Mesma conta de castCost em packages/rules/src/actions.ts. */
function tecnica(m){const t=mod(C_TEMPO,m[4]),a=mod(C_ALC,m[3]),erros=[]
 if(!m[8]||!m[9].length)erros.push('Escolha a forma e o efeito principal.')
 if(m[4]==='Duas rodadas'&&(m[7]==='passiva'||!m[10]))erros.push('Duas rodadas pede uma técnica complexa que não seja passiva.')
 if(!m[11])erros.push('Informe o custo dos efeitos.')
 m[9].forEach((e,i)=>{if(m[9].indexOf(e)===i)return;const r=repete(e);if(r==='Não se Aplica')erros.push(`${e} não pode repetir.`);if(r.startsWith('Paga')&&!(m[11]>1))erros.push(`Repetir ${e} custa PE. Some ao custo dos efeitos.`)})
 return {t,a,erros,total:erros.length?null:Math.max(1,m[11]+t+a)}}
const mexe=m=>{m[2]=tecnica(m).total}
const mais=n=>n?sinal(n):'0'

/* Resumos de poucas palavras para a leitura rápida; o texto do livro aparece no painel de escolha. */
const CURTO={Emanação:'sai do corpo','Fortificação / Revestimento':'reforça corpo ou arma',Conjuração:'materializa algo',Manipulação:'controla o que já existe',Transformação:'muda a própria forma',
 Dano:'fere um alvo',Recuperação:'cura ou repara',Proteção:'reduz ou impede ataques',Condição:'prejudica o alvo',Movimentação:'desloca alvos',Construção:'cria estruturas e objetos',Fortificação:'reforça algo que já existe',Transmutação:'modifica algo que já existe',Percepção:'detecta e revela',Aceleração:'muda o tempo de execução',Duração:'muda a duração',Espaço:'muda área e alvos',Aprimoramento:'melhora testes e capacidades',Acúmulo:'guarda para depois',Conversão:'troca um recurso',Transferência:'passa a outro alvo',Interrupção:'corta uma ação'}
const selo=(n,k)=>`<li class="selo ${k}"><b>${n.replace(' / Revestimento','')}</b><span>${CURTO[n]}</span></li>`
const vago=(k,q)=>`<li class="selo vago">${bt('edita-ess:'+k,ic('adicionar',18),'',`aria-label="Escolher ${q}"`)}</li>`
/* Três peças: cartão de identidade, fichas de forma e fichas de efeito. Vaga vazia abre a escolha (pops.essencia). */
function painelEss(){const max=LE().efeitos,ef=C_EF.map(e=>e[0]).filter(e=>ESS.efeitos.includes(e)),fo=C_FORMA.map(f=>f[0]).filter(f=>ESS.formas.includes(f))
 return `<section class="ess" aria-label="Sua Essência"><div class="e-id"><div class="e-topo"><h2>${esc0(ESS.conceito)||'Sua Essência'}</h2>${bt('edita-ess','Editar','btn')}</div>${ESS.texto?`<p class="e-texto">${esc0(ESS.texto)}</p>`:''}
 <dl class="e-prim"><div><dt>Forma primária</dt><dd>${esc0(ESS.forma)||'Em branco'}</dd></div><div><dt>Efeito primário</dt><dd>${esc0(ESS.efeito)||'Em branco'}</dd></div></dl></div>
 <div class="e-col"><h3>Formas</h3><ul class="selos ${fo.length>4?'cinco':''}">${fo.map(f=>selo(f,'s-forma')).join('')}${fo.length<C_FORMA.length?vago('forma','outra forma'):''}</ul></div>
 <div class="e-col e-efs"><h3>Efeitos <small class="${ef.length>max?'passou':''}">${ef.length} de ${max}</small></h3><ul class="selos">${ef.map(e=>selo(e,'s-efeito')).join('')}${vago('efeito','outro efeito').repeat(Math.max(0,max-ef.length))}</ul></div></section>`}
const REPETE=t=>t.startsWith('Gratuita')?'Repetir é grátis':t.startsWith('Paga')?'Repetir custa PE':t.startsWith('Parc')?'Repetir é grátis em parte':'Não repete'
const opcao=(k,n,on,texto,trava,rep)=>bt(`${k}:${n}`,`<b>${n}${rep?`<small class="rep" title="${rep}">${REPETE(rep)}</small>`:''}${on?ic('confirmado',15):''}</b><span>${texto}</span>`,'opc '+(on?'sel':''),`aria-pressed="${on}" ${trava?'disabled':''}`)
pops.essencia=()=>{const max=LE().efeitos,n=ESS.efeitos.length,cheio=n>=max
 return ['Editar Essência',`<div class="ee" data-rola="ee"><section><h3>Identidade</h3><label>Elemento ou conceito<input data-in="e.conceito" placeholder="Ex. Vibração" maxlength="120" value="${esc0(ESS.conceito)}"></label><label>Forma primária: como ela aparece<input data-in="e.forma" placeholder="Ex. Ondas" maxlength="120" value="${esc0(ESS.forma)}"></label><label>Efeito primário: para que ela serve<input data-in="e.efeito" placeholder="Ex. Dano" maxlength="120" value="${esc0(ESS.efeito)}"></label><label>Descrição<textarea data-in="e.texto" rows="5" maxlength="1000">${esc0(ESS.texto)}</textarea></label></section>
 <section><h3>Formas <small>como ela sai</small></h3><p>Formas que o personagem conhece.</p><div class="opcs">${C_FORMA.map(f=>opcao('forma',f[0],ESS.formas.includes(f[0]),f[1])).join('')}</div></section>
 <section class="ee-ef"><h3>Efeitos <small>o que ela faz</small></h3><p aria-live="polite"><b class="${n>max?'passou':''}">${n} de ${max}</b> efeitos escolhidos.${cheio?' Para trocar, tire um dos marcados.':''}</p><div class="opcs">${C_EF.map(e=>{const on=ESS.efeitos.includes(e[0]);return opcao('efeito',e[0],on,e[1],!on&&cheio,e[2])}).join('')}</div></section></div>
 <div class="ee-fim">${bt('fecha','Pronto','btn forte')}</div>`]}
const segM=(k,l,v,rot)=>`<fieldset><legend>${rot}</legend><div class="seg">${l.map(([n,x,curto])=>bt(`${k}:${n}`,`<span>${curto??n}</span>${x===null?'':`<small>${mais(x)}</small>`}`,n===v?'sel':'',`aria-pressed="${n===v}" aria-label="${n}${x?`, ${sinal(x)} PE`:''}"`)).join('')}</div></fieldset>`
const curtoT=n=>n.replace('Ação de ','').replace('Ação ','').replace(/^./,c=>c.toUpperCase()), curtoA=n=>n.replace(/ \((.*)\)/,' $1')
function bancada(){const m=man();if(!m)return `<div class="bancada vazia-b"><h3>Nenhuma manifestação ainda</h3><p>${ESS.formas.length&&ESS.efeitos.length?'Monte a primeira com as formas e os efeitos que você conhece.':'Escolha em Editar as formas e os efeitos que você conhece. Depois monte a primeira.'}</p>${bt('nova-man','Criar manifestação','btn forte',ESS.formas.length&&ESS.efeitos.length?'':'disabled')}</div>`
 const c=tecnica(m),formas=C_FORMA.map(f=>f[0]).filter(f=>ESS.formas.includes(f)||f===m[8])
 const vaga=i=>{const outros=m[9].filter((_,j)=>j!==i),l=C_EF.map(e=>e[0]).filter(e=>(ESS.efeitos.includes(e)||m[9][i]===e)&&(!outros.includes(e)||repete(e)!=='Não se Aplica'));return `<label>${i?'Adicional':'Principal'}<select data-in="m.ef${i}" ${i>m[9].length?'disabled':''}><option value="">${i?'Nenhum':'Escolher'}</option>${l.map(e=>`<option ${m[9][i]===e?'selected':''}>${e}</option>`).join('')}</select></label>`}
 return `<div class="bancada"><div class="b-campos"><input class="b-nome" data-in="m.nome" aria-label="Nome da manifestação" placeholder="Nome da manifestação" maxlength="120" value="${esc0(m[1])}"><label class="b-txt"><span class="oculto">Descrição</span><textarea data-in="m.txt" rows="2" maxlength="1000" placeholder="O que acontece quando você usa?">${esc0(m[6])}</textarea></label>
 <fieldset><legend>Forma</legend><div class="seg">${formas.map(f=>bt('m8:'+f,f,m[8]===f?'sel':'',`aria-pressed="${m[8]===f}" title="${CURTO[f]}"`)).join('')||'<span class="nada">Escolha uma forma em Editar.</span>'}</div></fieldset>
 <div class="b-ef">${[0,1,2].map(vaga).join('')}</div>
 ${segM('m4',C_TEMPO.map(t=>[...t,curtoT(t[0])]),m[4],'Tempo')}${segM('m3',C_ALC.map(t=>[...t,curtoA(t[0])]),m[3],'Alcance')}
 <div class="b-fim">${segM('m7',[['passiva',null,'Passiva'],['trajetoria',null,'Trajetória'],['direta',null,'Direta']],m[7],'Resolução')}<label>Dano<input data-in="m.dano" placeholder="Nenhum" value="${esc0(m[5])}"></label>${bt('complexa','Complexa','op '+(m[10]?'sel':''),`aria-pressed="${m[10]}"`)}</div></div>
 <aside class="b-conta" aria-label="Custo"><dl><div><dt>Efeitos</dt><dd>${passo('msub',m[11]??'?',m[11]>1,true,'custo dos efeitos')}</dd></div><div><dt>Tempo</dt><dd>${mais(c.t)}</dd></div><div><dt>Alcance</dt><dd>${mais(c.a)}</dd></div></dl><p class="b-total" aria-live="polite"><b>${c.total??'?'}</b> PE</p>
 <p class="dica">${c.erros.length?`<b class="err">${c.erros.join(' ')}</b>`:{passiva:`DT ${10+c.total}. Superar ou alcançar.`,direta:'O alvo resiste se superar sua Conjuração.',trajetoria:'Supere a Defesa do alvo.'}[m[7]]}</p>
 <div class="b-acoes">${bt('leva-jogar','Usar em Jogar','btn forte',c.total===null?'disabled':'')}${bt('tira-man',S.certo==='man'?'Confirmar exclusão':'Excluir','btn')}</div></aside></div>`}
function oficina(){return `<section class="oficina" aria-label="Manifestações"><div class="o-lista"><h2>Manifestações</h2><div data-rola="olista">${MAN.map(m=>bt('abre-man:'+m[0],`<b>${esc0(m[1])||'Sem nome'}</b><span>${m[2]??'?'} PE</span>`,S.man===m[0]?'sel':'',`aria-pressed="${S.man===m[0]}"`)).join('')}${bt('nova-man',ic('adicionar',15)+' Nova','nova-m',ESS.formas.length&&ESS.efeitos.length?'':'disabled')}</div></div>${bancada()}</section>`}
const cartaB=c=>`<span class="vaga">${bt('abre-carta:'+c[0],`<span class="c-indice"><b>${c[3]??'?'}</b><small>PE</small>${nap(c[2],18)}</span><b class="c-nome">${esc0(c[1])||'Sem nome'}</b><span class="c-arte">${nap(c[2],62)}</span><span class="c-texto">${esc0(c[4])}</span>${c[6]&&c[5]?'':`<span class="c-fora">${c[5]?'Fora da mão':'Não conhecida'}</span>`}`,`carta n-${c[2]} ${S.ct===c[0]?'sel':''} ${c[6]?'':'fora'}`,`aria-label="${esc0(c[1])||'Carta sem nome'}, ${NAIPE[c[2]][1]}" aria-pressed="${S.ct===c[0]}"`)}</span>`
function baralho(){const L=LE(),n=CARTAS.filter(c=>c[5]).length,l=CARTAS.filter(c=>c[6]).length,c=CARTAS.find(x=>x[0]===S.ct)
 return `<section class="baralho" aria-label="Baralho"><div class="tit"><h2>Baralho</h2><span class="${n>L.conhece?'passou':''}">Conhece <b>${n} de ${L.conhece}</b></span><span class="${l>L.leva?'passou':''}">Na mão <b>${l} de ${L.leva}</b></span><div class="naipes" role="group" aria-label="Naipes que você domina"><span>Naipes que domina</span>${Object.keys(NAIPE).map(k=>bt('naipe:'+k,`${nap(k,16)} ${NAIPE[k][1]}`,'op '+(ESS.naipes.includes(k)?'sel':''),`aria-pressed="${ESS.naipes.includes(k)}"`)).join('')}</div></div>
 <div class="b-mesa"><div class="leque" data-rola="deck">${CARTAS.map(cartaB).join('')}${bt('nova-carta',ic('adicionar',22)+'<span>Nova carta</span>','nova-c')}</div>
 ${c?`<div class="c-ed"><div class="c-l1"><input data-in="k.nome" aria-label="Nome da carta" placeholder="Nome da carta" maxlength="120" value="${esc0(c[1])}"><label><span class="oculto">Custo em PE</span>${passo('kcusto',(c[3]??'?')+' PE',c[3]>0,true,'custo da carta')}</label></div>
 <div class="seg" role="group" aria-label="Naipe da carta">${Object.keys(NAIPE).map(k=>bt('knaipe:'+k,nap(k,17),c[2]===k?'sel':'',`aria-pressed="${c[2]===k}" aria-label="${NAIPE[k][1]}" title="${NAIPE[k][1]}"`)).join('')}</div>
 <textarea data-in="k.txt" aria-label="Texto da carta" maxlength="1000" placeholder="O que esta carta muda?">${esc0(c[4])}</textarea>${c[5]&&!ESS.naipes.includes(c[2])?`<p class="err"><b>Você não domina o naipe ${NAIPE[c[2]][1]}.</b></p>`:''}
 <div class="linha">${bt('kliga:5','Conheço','op '+(c[5]?'sel':''),`aria-pressed="${c[5]}"`)}${bt('kliga:6','Na mão','op '+(c[6]?'sel':''),`aria-pressed="${c[6]}"`)}${bt('tira-carta',S.certo==='carta'?'Confirmar exclusão':'Excluir','lk')}</div></div>`:'<div class="c-ed"><p>Escolha uma carta para editar ou crie uma nova.</p></div>'}</div></section>`}
const essencia=()=>`<div class="E">${painelEss()}${oficina()}${baralho()}</div>`

const kc=()=>CARTAS.find(c=>c[0]===S.ct), liga=(l,x)=>{const i=l.indexOf(x);i<0?l.push(x):l.splice(i,1)}
const muda1=(i,v)=>{const m=man();m[i]=v;mexe(m)}
Object.assign(FAZ,{
 'edita-ess'(k){S.pop={t:'essencia'};return k?`.opc[data-do^="${k}:"]:not(.sel)`:'[data-in="e.conceito"]'},
 forma(x){liga(ESS.formas,x)}, efeito(x){if(ESS.efeitos.includes(x)||ESS.efeitos.length<LE().efeitos)liga(ESS.efeitos,x)}, naipe(x){liga(ESS.naipes,x)},
 'abre-man'(x){S.man=x}, m3(x){muda1(3,x)}, m4(x){muda1(4,x)}, m7(x){muda1(7,x)}, m8(x){muda1(8,x)}, complexa(){muda1(10,!man()[10])}, msub(d){muda1(11,Math.max(1,(man()[11]??0)+ +d))},
 'nova-man'(){const id='m'+Date.now();MAN.push([id,'',null,'Curto (6 m)','Ação padrão','','','direta',ESS.formas[0],[ESS.efeitos[0]],false,null]);S.man=id;return '.b-nome'},
 'tira-man'(){if(S.certo!=='man'){S.certo='man';return}S.certo=null;MAN.splice(MAN.indexOf(man()),1);S.man=MAN[0]?.[0]},
 'leva-jogar'(){S.aba='jogar';mao()},
 'abre-carta'(x){S.ct=x}, knaipe(x){kc()[2]=x}, kcusto(d){const c=kc();c[3]=Math.max(0,(c[3]??0)+ +d)},
 kliga(i){const c=kc();c[i]=!c[i];if(!c[6])S.mao=S.mao.filter(x=>x!==c[0])},
 'nova-carta'(){const id='c'+Date.now();CARTAS.push([id,'',ESS.naipes[0]??'ataque',null,'',true,true]);S.ct=id;return '.c-ed input'},
 'tira-carta'(){if(S.certo!=='carta'){S.certo='carta';return}S.certo=null;const c=kc();CARTAS.splice(CARTAS.indexOf(c),1);S.mao=S.mao.filter(x=>x!==c[0]);S.ct=CARTAS[0]?.[0]}})
function digita(a,b,v){if(a==='e')ESS[b]=v
 if(a==='k')kc()[b==='nome'?1:4]=v
 if(a==='m'){const m=man();if(b==='nome')m[1]=v;if(b==='txt')m[6]=v;if(b==='dano')m[5]=v;if(b.startsWith('ef')){const i=+b[2];if(v)m[9][i]=v;else m[9].splice(i,1)}mexe(m)}}
