// O que faltava pelo inventário: habilidades na rolagem, conjuração, dano, terreno e busca.
const {chromium}=require('C:/Users/Windows 11/Documents/RPG/node_modules/@playwright/test')
const B='file:///C:/Users/Windows%2011/orca/workspaces/RPG/alewife/docs/ficha-digital/prototipos/index.html'
;(async()=>{const b=await chromium.launch()
await Promise.all([[1919,909],[1440,860],[1100,760],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(6000);const ok=(c,m)=>{if(!c)console.log('FALHA',w,m)}
p.on('pageerror',e=>console.log('ERRO',w,e.message));const foto=n=>p.screenshot({path:(process.env.FOTOS||require('os').tmpdir())+`/c-${n}-${w}.png`})
const E=x=>p.evaluate(x),c=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)throw Error('sem '+s);e.click()},s)},vai=q=>p.goto(B+q)
const mede=async n=>{const o=await E(`(()=>{const m=document.querySelector('main'),f=document.querySelector('.f-in'),t=document.querySelector('.topo'),x=e=>e?e.scrollWidth-e.clientWidth:0,y=e=>e?e.scrollHeight-e.clientHeight:0;return [document.documentElement.scrollWidth-innerWidth,x(m),x(f),x(t),y(m),y(f?.parentElement),y(document.querySelector('.pop'))]})()`);const r=o.slice(0,4).some(v=>v>(w<500?4:0))||(w===1919&&(o[4]>0||o[6]>0||(o[5]>0&&await E("S.acao.t!=='man'"))));if(r)console.log('FALHA',w,'mede',n,'x doc/main/faixa/topo, y main/faixa/pop',o.join())}
const da=(...l)=>E(`(()=>{const vai=['Guardião','Inabalável','No Limite','Domínio Aprimorado','Afinidade'];${l.map(n=>`{const i=HAB.findIndex(h=>vai.includes(h[0]));if(i>=0&&!temHab('${n}'))HAB.splice(i,1)};if(!temHab('${n}'))HAB.push(['${n}',habC('${n}')[1],habC('${n}')[5],CUSTO['${n}']]);`).join('')}render()})()`),P='plano(S.tes[chave()])',val=async l=>{await c('[data-do=fisicos]');for(const [i,v] of l.entries())await p.fill(`[data-in="d.${i}"]`,String(v))}
try{
for(const n of [5,10])for(const k of ['atq:Machadinha','atq:Pistola','def:Reflexos','per:Medicina']){await vai('?aba=jogar&nivel='+n);await c(`[data-do="${k}"]`);await c('[data-do=rolar]');await mede(n+k);if(n===10)await foto(k.replace(':','-'))}
// Ataque Poderoso: 2 PE ou sem o maior dado
await vai('?aba=jogar&nivel=5');await c('[data-do="atq:Machadinha"]');const pe=await E('S.pe');await c('[data-do="op:poderdado"]');ok(await E(P+'.d.map(x=>x.f).join()')==='20,4,6','poder sem maior dado');await c('[data-do="op:poderpe"]');ok(await E(P+'.d.map(x=>x.f).join()')==='20,4,6,6','poder com PE');await c('[data-do=rolar]');await c('[data-do=confirma-teste]');ok(await E('S.pe')===pe-2,'cobra 2 PE');await c('[data-do=desfazer]');ok(await E('S.pe')===pe,'desfaz PE')
await c('[data-do="atq:Machadinha"]');await c('[data-do="op:poderpe"]');await c('[data-do=rolar]');await E('S.pe=1;render()');ok(await p.locator('[data-do=confirma-teste]').isDisabled(),'sem PE não confirma')
// Acuidade: uma vez por ataque
await da('Acuidade com Armas Brancas');ok(await p.locator('[data-do^="rerper:"]').count()===2,'acuidade');await foto('acuidade');await mede('acuidade');await c('[data-do^="rerper:"]');ok(await p.locator('[data-do^="rerper:"]').count()===0,'acuidade uma vez')
// Esquiva paga
await vai('?aba=jogar&nivel=5');await c('[data-do="def:Reflexos"]');ok(await E(P+'.fica')===2,'esquiva sem pagar');await c('[data-do="op:paga"]');ok(await E(`[${P}.fica,${P}.pe].join()`)==='3,1','esquiva paga');await c('[data-do=rolar]');await foto('esquiva');await c('[data-do="op:def"]');ok(await E(P+'.pe')===0,'sem defesa ativa não paga')
// Precisão
await vai('?aba=jogar&nivel=10');await E("per('Pontaria')[2]=2;render()");await c('[data-do="atq:Pistola"]');await c('[data-do="op:sobe"]');ok(await E(P+'.d.map(x=>x.f).slice(-2).join()')==='6,6','precisão sobe o menor')
await E("MOC.prof=['brancas'];render()");ok((await p.innerText('.t-info')).includes('Sem proficiência'),'aviso proficiência');await foto('sem-prof');await mede('sem-prof');await E("ITENS.find(x=>x.id==='pistola').prof='';render()");ok((await p.innerText('.t-info')).includes('Defina a categoria'),'categoria')
// gatilhos
await da('Lábia Aprimorada','Infiltração','Sabotagem','Sorrateiro');await c('[data-do="per:Medicina"]');const f0=await E(P+'.fica');await c('[data-do="op:estabiliza"]');ok(await E(P+'.fica')===f0+1,'estabilizar');await c('[data-do="op:social"]');ok(await E(P+'.vale.length')===2,'dois gatilhos');await c('[data-do=rolar]');await foto('gatilhos');await mede('gatilhos');await c('[data-do="per:Furtividade"]');ok(await E(P+'.vale.join()')==='Sorrateiro','sorrateiro')
// a ficha muda, a rolagem velha cai
await c('[data-do=rolar]');await E("per('Furtividade')[2]=3;render()");ok(await E('S.tes[chave()].val.length')===0,'dados velhos')
// Forçar Limites
await da('Forçar Limites');await c('[data-do="per:Resistência"]');await c('[data-do=rolar]');await c('[data-do=rerrola]');await c('[data-do=rerrola]');ok(await p.locator('[data-do=rerrola]').count()===0&&await E(P+'.so')===2,'rerrola duas vezes')
// usos novos
await vai('?aba=jogar&nivel=10');await da('Modulador','Estrategista');await c('[data-do="hab:Modulador"]');await p.fill('[data-in="u.cx"]','3');ok((await p.innerText('.t-fim')).includes('24 → 20'),'modulador 1 + 3');await foto('modulador');await mede('modulador');await c('[data-do="hab:Estrategista"]');await c('[data-do="uso:3"]');ok((await p.innerText('.t-fim')).includes('0 → 3'),'estrategista');await mede('estrategista')
// conjuração
await vai('?aba=jogar&nivel=10');await c('[data-do="man:desabar"]');await c('[data-do="carta:partir"]');await c('[data-do=desperta]');ok(await E('custoMan().total')===5,'despertar 6-2 + 3-2');ok(await E("(()=>{const b=document.querySelector('[data-do=conjurar]').getBoundingClientRect(),t=[...document.querySelector('.conj').children].find(e=>e.offsetHeight).getBoundingClientRect(),f=document.querySelector('.faixa').getBoundingClientRect();return b.bottom<=f.bottom+1&&t.top>=f.top-1})()"),'conjurar cortado');await foto('despertar');await mede('despertar');await c('[data-do=conjurar]');ok(await E('[S.pe,S.so].join()')==='19,3','despertar cobra');await c('[data-do=desfazer]')
await c('[data-do="man:absorver"]');await c('[data-do=desperta]');ok(await E('custoMan().erros.length')===1,'despertar sem vínculo');await foto('conj-erro');await mede('conj-erro');await c('[data-do=desperta]')
await E("CARTAS.find(x=>x[0]==='erosao')[5]=false;render()");await c('[data-do="carta:erosao"]');ok(await p.locator('[data-do=conjurar]').isDisabled(),'não conhecida trava');await da('Versatilidade','Combinação');ok(await E('custoMan().total')===4,'versatilidade +1');await c('[data-do="repete:erosao"]');ok(await E('custoMan().total')===6,'combinação repete');await foto('repete');await mede('repete')
// dano, terreno, busca
await vai('?aba=jogar');await E("MOC.aj.push({id:'z',alvo:'Dano',val:3,motivo:'teste'});render()");ok((await p.innerText('.atq')).includes('1d6 + 5'),'ajuste de dano');await p.fill('[data-in=q]','percepcao');ok(await p.locator('.per').count()===1,'busca sem acento');await p.fill('[data-in=q]','')
await da('Aclimatação');await c('[data-do="explica:def"]');ok((await p.innerText('.pop')).includes('terreno: 4 m'),'terreno');await c('[data-do="rod:1"]');ok((await p.innerText('.pop')).includes('terreno: 6 m'),'aclimatação');await foto('terreno');await mede('terreno')
}catch(e){console.log('PAROU',w,e.message.slice(0,260))}}))
await b.close();console.log('fim')})()
