// PROTÓTIPO. O que cada botão, campo e atalho faz.
const mao=()=>{S.acao={t:'man'}}
const zera=r=>{r.val=[];r.sel=null;r.rer=0;r.rerP=false}
const FAZ={
 nada(){}, fecha(){S.pop=null}, ver(x){S.v=x==='m'?'m':'b';S.ler=false;S.pop=null}, nivel(x){S.v='b';S.ler=false;nivel(+x)}, aba(x){S.aba=x;S.pop=null;S.recibo='';if(x==='anotacoes'&&innerWidth>1000)S.nota??=listaNotas()[0]?.id??null},
 explica(k){S.pop=S.pop?.t==='explica'&&S.pop.k===k?null:{t:'explica',k}}, red(x){S.pop.red=+x}, rod(d){S.pop.rod=Math.max(0,(S.pop.rod??0)+ +d)}, desperta(){S.desp=!S.desp}, repete(x){S.mao.push(x)},
 vertudo(id){S.aba='anotacoes';S.pop=null;S.area='tudo';S.qn='';if(id)S.nota=+id;else if(innerWidth>1000)S.nota??=listaNotas()[0]?.id??null}, rerper(i){const r=S.tes[chave()],p=plano(r);r.val[i]=r.fis?0:dado(p.d[i].f);r.sel=null;r.rerP=true;return r.fis?`[data-in="d.${i}"]`:null}, defmod(x){S.defMod+=+x},
 ajusta(x){S.pop={t:'ajusta',k:x.slice(0,2),d:x.slice(2),n:'1'};return '[data-in=qtd]'}, qtd(x){S.pop.n=x},
 'confirma-ajuste'(){const p=S.pop,para=pops.ajusta(p)[2],de=S[p.k];if(para!==de){guarda(`${nomes[p.k]} ${de} → ${para}`);S[p.k]=para}S.pop=null},
 desfazer, hist(){S.pop=S.pop?.t==='hist'?null:{t:'hist'}}, 'nota-rapida'(){S.pop={t:'nota'};return '.pop textarea'},
 rodada(){avanca('rodadas')}, cena(){avanca('cenas')},
 'nova-cond'(){const id=Math.max(0,...S.conds.map(c=>c.id))+1;guarda('Nova condição');S.conds.push({id,n:'',alvo:'Só descrição',val:0,dur:'rodadas',rest:1,origem:'',desc:''});S.pop={t:'cond',id};return '[data-in="c.n"]'},
 cond(x){S.pop={t:'cond',id:+x}}, 'tira-cond'(x){if(!S.pop.certeza){S.pop.certeza=true;return}const c=S.conds.find(y=>y.id===+x);guarda('Encerrar '+(c.n||'condição'));S.conds=S.conds.filter(y=>y!==c);S.pop=null},
 todas(){S.todas=!S.todas}, man(x){if(S.man!==x)S.desp=false;S.man=x;mao();S.recibo=''}, carta(x){S.mao=S.mao.includes(x)?S.mao.filter(c=>c!==x):[...S.mao,x];S.recibo=''}, res(x){S.res=x},
 conjurar(){const m=man(),{paga,so}=custoMan(),c=S.mao.map(id=>CARTAS.find(x=>x[0]===id)[1]);guarda(`Conjurar ${m[1]}${c.length?' com '+c.join(', '):''}, ${S.res.toLowerCase()}, −${paga} PE${so?`, +${so} Sobrecarga`:''}`);S.pe-=paga;S.so+=so;S.desp=false;S.mao=[];S.res='Sucesso'},
 per(x){abreTeste('per:'+x,x);return '[data-do=rolar]'}, atq(x){abreTeste('atq:'+x,ATQ.find(a=>a[0]===x)[1]);return '[data-do=rolar]'}, def(x){abreTeste('def:'+x,x,true);return '[data-do=rolar]'},
 retoma(k){S.acao={t:'teste',k}},
 op(x){const r=S.tes[chave()];zera(r);const e={passo1:['passo',1,0],passo2:['passo',2,0],poderpe:['poder','pe',''],poderdado:['poder','dado','']}[x];if(e)r[e[0]]=r[e[0]]===e[1]?e[2]:e[1];else r[x]=!r[x];if(!r.def)r.paga=false},
 rolar(){const r=S.tes[chave()];zera(r);r.fis=false;r.val=plano(r).d.map(x=>dado(x.f))}, fisicos(){const r=S.tes[chave()];zera(r);r.fis=!r.fis;return r.fis?'[data-in="d.0"]':null},
 // Escolher além do limite troca o último dado livre, como no app.
 dado(x){const r=S.tes[chave()],p=plano(r),i=+x;let s=p.sel.filter(k=>k!==i);if(!p.sel.includes(i)){if(s.length===p.fica)s.splice(s.findLastIndex(k=>!p.obr.includes(k)),1);s.push(i)}r.sel=s},
 rerrola(){const r=S.tes[chave()],p=plano(r);r.val[1]=r.fis?0:dado(p.d[1].f);r.sel=null;r.rer++;return r.fis?'[data-in="d.1"]':null},
 'cancela-teste'(){delete S.tes[chave()];mao()}, 'volta-mao':mao,
 'confirma-teste'(){const k=chave(),r=S.tes[k],p=plano(r),a=k.startsWith('atq:')?nomeTeste(k)+', ':'';guarda(`${a}${r.per} ${p.total} (${p.sel.map(i=>r.val[i]).join(' + ')}${p.bonus?' '+sinal(p.bonus):''})${p.pe?`, −${p.pe} PE`:''}${p.so?`, +${p.so} Sobrecarga`:''}`);S.pe-=p.pe;S.so+=p.so;delete S.tes[k];mao()},
 hab(n){S.aba='jogar';S.acao={t:'hab',n};S.uso={i:USOS[n].length?0:'mesa'};S.recibo=''}, uso(x){S.uso.i=x==='mesa'?x:+x},
 'confirma-uso'(){const n=S.acao.n,u=S.uso,o=USOS[n][u.i],pe=o?o[1]:+u.pe||0,so=o?o[2]:+u.so||0;guarda(`${n}, ${o?o[0].toLowerCase():u.txt}${pe?`, −${pe} PE`:''}${so?`, +${so} Sobrecarga`:''}`);S.pe-=pe;S.so+=so;mao()},
 area(x){S.area=x;S.nota=innerWidth>1000?listaNotas()[0]?.id??null:null}, nota(x){S.nota=+x||null}, novaarea(){S.novaArea=true;return '[name=nome]'}, nova(){S.nota=criar(S.area==='tudo'?'sessoes':S.area,'');return '.cad-titulo'},
 fixar(){const n=CAD.find(y=>y.id===S.nota);n.f=!n.f}, apagar(){if(S.apagar===S.nota){CAD.splice(CAD.findIndex(y=>y.id===S.nota),1);S.nota=null}else S.apagar=S.nota}}
function avanca(u){guarda(u==='rodadas'?`Rodada ${S.rodada+1}`:'Nova cena');S.conds.forEach(c=>{if(c.dur===u)c.rest=Math.max(0,c.rest-1)});if(u==='rodadas')S.rodada++}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return
 const d=b.dataset.do,i=d.indexOf(':'),k=i<0?d:d.slice(0,i);S.aviso=false
 if(S.ed&&['aba','ver','nivel','nota-rapida','hab','testar','vai','vertudo','fichas','tela'].includes(k)&&d!=='aba:personagem'){S.aviso=true;render();return}
 if(k!=='apagar')S.apagar=null;if(!k.startsWith('tira-'))S.certo=null;render(FAZ[k](i<0?'':d.slice(i+1)))})
document.addEventListener('input',e=>{const el=e.target,k=el.dataset.in,v=el.value
 if(el.dataset.rascunho!==undefined)S.rascunho=v
 if(el.dataset.qn!==undefined){S.qn=v;const p=el.selectionStart;render('[data-qn]');$('[data-qn]').setSelectionRange(p,p);return}
 if(el.dataset.n){if(el.matches('select'))return;const n=CAD.find(n=>n.id===S.nota),i=$('.cad-item.sel');n[el.dataset.n]=v;if(i){i.querySelector('b').textContent=n.t||'Sem título';i.querySelector('.cad-txt').textContent=n.x||'Nota vazia'}gravaTexto();return}
 if(!k)return;const num=/[^0-9]/g,[a,b]=k.split('.')
 if(k==='q')S.q=v;if(k==='qtd')S.pop.n=v.replace(num,'').slice(0,4)
 if(a==='c'){S.conds.find(c=>c.id===S.pop.id)[b]=b==='rest'?v.replace(num,''):b==='val'?v.replace(/[^0-9+-]/g,''):v}
 digita(a,b,v);digitaMoc(a,b,v);digitaPf(a,b,v);digitaMe(a,b,v);DIGITA[a]?.(b,v,e.target)
 if(a==='h'){HAB[+b][4]=v}if(a==='s')S.sobre=v
 if(a==='u')S.uso[b]=b==='txt'?v:v.replace(num,'')
 if(a==='t'){const r=S.tes[chave()];if(b==='atr'){Object.assign(r,novoTeste(r.per,false,r.k),{atr:v})}else r.alvo=v.replace(num,'')}
 if(a==='d'){const r=S.tes[chave()],n=plano(r).d.length;r.val=Array.from({length:n},(_,i)=>i===+b?+v.replace(num,'')||0:r.val[i]||0);r.sel=null}
 render()})
document.addEventListener('change',e=>{if(e.target.matches('select[data-n]')){CAD.find(n=>n.id===S.nota).a=e.target.value;render()}})
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=new FormData(f)
 if(f.dataset.form==='rapida'){criar(d.get('a'),d.get('x'));S.rascunho='';S.pop=null;S.recibo='Nota salva em '+areaDe(d.get('a'))[1]}
 if(f.dataset.form==='area'){const id='area'+AREAS.length;AREAS.push([id,d.get('nome'),['var(--criacao)','var(--introspeccao)','var(--manipulacao)'][AREAS.length%3]]);S.area=id;S.novaArea=false;S.nota=null}
 ENVIA[f.dataset.form]?.(d,f)
 render()})
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('g[data-do]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 if(S.ed&&S.teclas&&!e.target.closest('input,textarea,select')&&/^[1-6\/]$/.test(e.key)){S.aviso=true;render();return}
 if(e.key==='Enter'&&e.target.dataset?.in==='qtd'){$('[data-do=confirma-ajuste]')?.click();return}
 if(e.key==='Escape'&&S.pop){S.pop=null;render();return}
 if(!S.teclas||['abrindo','erro'].includes(S.salva)||e.ctrlKey||e.metaKey||e.altKey||S.v!=='b'||e.target.closest('input,textarea,select'))return
 const a=abasV()[+e.key-1];if(a){FAZ.aba(a[0]);render()}else if(e.key==='/'){e.preventDefault();S.aba='jogar';render('[data-in=q]')}})
function inicia(){completa()
if(S.aba==='anotacoes'&&innerWidth>1000)S.nota=6
if([5,10].includes(+url.get('nivel')))nivel(+url.get('nivel'))
let largura=innerWidth;addEventListener('resize',()=>{if(innerWidth!==largura){largura=innerWidth;render()}})
render()}
