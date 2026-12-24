// Painel do mestre e ficha em leitura.
const {chromium}=require('C:/Users/Windows 11/Documents/RPG/node_modules/@playwright/test')
const B='file:///C:/Users/Windows%2011/orca/workspaces/RPG/alewife/docs/ficha-digital/prototipos/index.html'
;(async()=>{const b=await chromium.launch()
await Promise.all([[1919,909],[1440,860],[1100,760],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(6000);const ok=(c,m)=>{if(!c)console.log('FALHA',w,m)}
p.on('pageerror',e=>console.log('ERRO',w,e.message));const foto=n=>p.screenshot({path:(process.env.FOTOS||require('os').tmpdir())+`/g-${n}-${w}.png`})
const E=x=>p.evaluate(x),c=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)throw Error('sem '+s);e.click()},s)}
const mede=async n=>{const o=await E(`(()=>{const y=[...document.querySelectorAll('main,.g-grupo,.g-jogs ul,.g-baixo,.G,.pop')].map(e=>[e.className||e.tagName,e.scrollHeight-e.clientHeight]).filter(x=>x[1]>0),v=[...document.querySelectorAll('.g-card,.g-card :is(.g-nome,.g-corpo),.g-jogs li,.g-conv')].filter(e=>e.scrollWidth>e.clientWidth+1||(!e.matches('.g-nome')&&e.scrollHeight>e.clientHeight+2)).map(e=>e.className+':'+e.textContent.slice(0,20));return {x:document.documentElement.scrollWidth-innerWidth,y:JSON.stringify(y),v:v.join('|')}})()`);if(o.x>0||(w===1919&&o.y!=='[]')||o.v)console.log('FALHA',w,'mede',n,o.x,o.y,o.v)}
const sit=v=>E(`(()=>{const e=document.querySelector('[data-situam]');e.value='${v}';e.dispatchEvent(new Event('change',{bubbles:true}))})()`)
try{await p.goto(B+'?v=m');await mede('painel');await foto('painel');ok(await p.locator('.g-card').count()===6,'cinco fichas e um jogador sem ficha')
for(const s of ['grande','vazia','texto','notas','abrindo','erro','fora']){await sit(s);await mede(s);await foto(s)}await sit('tudo')
await c('[data-do=tira-conv]');const a=await E('CAMP.cod');await c('[data-do=tira-conv]');ok(await E('CAMP.cod')!==a,'troca convite');await c('[data-do="tira-jog:Rafa"]');await mede('remover');await foto('remover');ok(await E('CAMP.jog.length')===6,'pede confirmação');await c('[data-do="tira-jog:Rafa"]');ok(await E("CAMP.jog.length===5&&!grupo().some(g=>g.id==='tome')&&NM.find(n=>n.id==='m2').sobre===''"),'remove jogador')
await p.fill('[data-in="y.q"]','tedio');ok(await p.locator('.g-lista .cad-item').count()===1,'busca');await p.fill('[data-in="y.q"]','');await p.selectOption('[data-in="y.f"]','irene');ok(await p.locator('.g-lista .cad-item').count()===1,'filtro');await p.selectOption('[data-in="y.f"]','')
await c('[data-do=fecha-nota-g]');ok(await p.locator('.g-folha').count()===0,'nota fecha');await mede('fechada');await foto('fechada');await c('[data-do="nota-g:m1"]');await p.keyboard.press('Escape');ok(await p.locator('.g-folha').count()===0,'Esc fecha');await c('[data-do=nova-g]');await p.fill('[data-mn=t]','Pista');await p.selectOption('[data-in="y.sobre"]','irene');ok(await E("NM[0].t==='Pista'&&NM[0].sobre==='irene'"),'nota nova');await c('[data-do=tira-nota-g]');await c('[data-do=tira-nota-g]');ok(await E('NM.length')===4,'exclui nota')
await c('[data-do="ler:irene"]');ok((await p.innerText('.pop')).includes('Irene'),'colega sem ficha');await c('[data-do="ler:nivaldo"]')
ok(await E("getComputedStyle(document.body).backgroundColor")==='rgb(43, 34, 49)','cores da ficha')
for(const n of [1,10])for(const t of ['jogar','personagem','essencia','mochila','perfil']){await E(`if(NIVEL!==${n}){nivel(${n});S.ler=true};FAZ.aba('${t}');render()`);await mede('ler-'+t+n);await foto('ler-'+t+n)
 ok(!await E("[...document.querySelectorAll('.B .btn')].some(e=>e.offsetParent&&e.textContent.trim())"),'sem botão de ação em '+t+n)}
ok(await p.locator('.abas button').count()===5,'sem anotações');await E("S.pv=50;FAZ.aba('jogar');render()");ok(await p.locator('[data-do=conjurar]').isDisabled(),'não conjura');await c('[data-do="explica:def"]');await foto('ler-defesa');await c('[data-do=fecha]')
await sit('fora');await foto('ler-fora');await c('[data-do=volta-m]');ok(await E("S.v==='m'&&!grupo().some(g=>g.id==='nivaldo')"),'ficha retirada sai do painel')
await c('[data-do=exclui-g]');await foto('excluir');await c('[data-do=confirma-g]');ok((await p.innerText('.G')).includes('Campanha excluída'),'exclui');await c('[data-do=volta-g]')
await c('[data-do="nivel:1"]');ok(await p.locator('[data-do=nota-rapida]').isEnabled()&&!await E('S.ler'),'volta a ser jogador')
}catch(e){console.log('PAROU',w,e.message.slice(0,260))}}))
await b.close();console.log('fim')})()
