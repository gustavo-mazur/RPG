const {chromium}=require('C:/Users/Windows 11/Documents/RPG/node_modules/@playwright/test')
const B='file:///C:/Users/Windows%2011/orca/workspaces/RPG/alewife/docs/ficha-digital/prototipos/index.html'
;(async()=>{const b=await chromium.launch()
await Promise.all([[1919,909],[1440,860],[1366,650],[1100,760],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(6000);const ok=(c,m)=>{if(!c)console.log('FALHA',w,m)}
p.on('pageerror',e=>console.log('ERRO',w,e.message));const foto=(n,f)=>p.screenshot({path:(process.env.FOTOS||require("os").tmpdir())+`/r-${n}-${w}.png`,fullPage:!!f})
const c=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)throw Error('sem '+s);e.click()},s)},E=x=>p.evaluate(x)
const mede=async n=>{const o=await E(`(()=>{const m=document.querySelector('main'),f=document.querySelector('.f-in');return [document.documentElement.scrollWidth-innerWidth,m.scrollWidth-m.clientWidth,f?f.scrollWidth-f.clientWidth:0,m.scrollHeight-m.clientHeight,f?f.parentElement.scrollHeight-f.parentElement.clientHeight:0].join()})()`);if(!/^0,0,0/.test(o)||w<1500)console.log(w,n,'x/x/faixa-x/y/faixa-y',o)}
try{
for(const a of ['jogar','personagem','mochila','perfil','anotacoes']){await p.goto(B+'?aba='+a);await p.waitForTimeout(100);await mede(a);await foto(a,w<500)}
await p.goto(B+'?aba=jogar')
// teste de Resistência: Vigor, forçar, digitar, trocar mantido, confirmar, desfazer
await c('[data-do="per:Resistência"]');await c('[data-do="op:passo1"]');ok(await E('plano(S.tes[chave()]).d.map(x=>x.f).join()')==='20,8,4,6','dados forçados');await c('[data-do="op:manter"]');await c('[data-do=fisicos]')
for(const [i,v] of [[0,12],[1,5],[2,3],[3,6]])await p.fill(`[data-in="d.${i}"]`,String(v))
ok(await E('plano(S.tes[chave()]).total')===23,'total 12+5+6');await c('[data-do="dado:2"]');ok(await E('plano(S.tes[chave()]).total')===20,'troca de dado');await mede('teste');await foto('teste')
await c('[data-do="man:peso"]');ok(await p.locator('.esperando').count()===1,'em espera');await c('[data-do="retoma:per:Resistência"]');await c('[data-do=confirma-teste]');ok(await E('S.so')===2,'sobrecarga');await c('[data-do=desfazer]');ok(await E('S.so')===0,'desfazer')
await p.fill('[data-in=q]','perc');await c('[data-do="per:Percepção"]');ok(await E('plano(S.tes[chave()]).bonus')===-2,'condição no teste');await c('[data-do=cancela-teste]');await p.fill('[data-in=q]','')
await c('[data-do="atq:Desarmado"]');await c('[data-do="op:golpes"]');ok(await E('plano(S.tes[chave()]).d.map(x=>x.f).join()')==='20,4,6','dois golpes');await p.fill('[data-in="t.alvo"]','2');await c('[data-do=rolar]');ok((await p.innerText('.total')).includes('Acertou'),'acerto');await mede('ataque');await foto('ataque');await c('[data-do=cancela-teste]')
await c('[data-do="man:absorver"]');await c('[data-do="carta:erosao"]');await c('[data-do="res:Interrupção"]');await foto('conjurar');await c('[data-do=conjurar]');ok(await E('S.pe')===3,'interrupção paga 2 de 3');await foto('recibo')
await c('[data-do="hab:Guardião"]');await c('[data-do="uso:1"]');await foto('hab');await c('[data-do=confirma-uso]');ok(await E('S.pe')===2,'guardião');await c('[data-do="hab:Domínio Aprimorado"]');ok(await p.locator('[data-do=confirma-uso]').isDisabled(),'mesa exige texto');await p.fill('[data-in="u.txt"]','combinado');await mede('mesa');await c('[data-do=confirma-uso]')
await c('[data-do="ajusta:pv-"]');await p.fill('[data-in=qtd]','25');await foto('dano');await p.press('[data-in=qtd]','Enter');ok(await E('S.pv')===0,'dano');ok((await p.innerText('.heroi')).includes('Condição crítica'),'crítica');await c('[data-do=desfazer]')
await c('[data-do="ajusta:so+"]');await p.fill('[data-in=qtd]','4');await c('[data-do=confirma-ajuste]');ok((await p.innerText('.heroi')).includes('1 acima'),'excesso');await c('[data-do=desfazer]')
await c('[data-do=nova-cond]');await p.fill('[data-in="c.n"]','Abalado');await p.selectOption('[data-in="c.alvo"]','Defesa');await p.fill('[data-in="c.val"]','-3');ok(await E('defTotal()')===13,'condição na defesa');await foto('cond');await c('[data-do=fecha]');await c('[data-do=rodada]');ok(await E('defTotal()')===16,'encerra');ok(await E('S.rodada')===2,'rodada')
await c('[data-do="explica:def"]');await foto('defesa');await p.keyboard.press('Escape');ok(!await E('S.pop'),'esc');await c('[data-do=hist]');await foto('hist');await c('[data-do=fecha]')
await E('document.activeElement.blur()');await p.keyboard.press('4');ok(await E('S.aba')==='mochila','atalho');await p.keyboard.press('/');ok(await E('document.activeElement.dataset.in')==='q','barra')
await c('[data-do=nota-rapida]');await p.fill('.pop textarea','oi');await c('.pop .forte');ok(await E('CAD.length')===9,'nota');await p.goto(B+'?v=m');await foto('mestre')
}catch(e){console.log('PAROU',w,e.message.slice(0,200))}}))
await b.close();console.log('fim')})()
