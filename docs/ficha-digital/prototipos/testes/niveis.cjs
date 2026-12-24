const {chromium}=require('C:/Users/Windows 11/Documents/RPG/node_modules/@playwright/test')
const B='file:///C:/Users/Windows%2011/orca/workspaces/RPG/alewife/docs/ficha-digital/prototipos/index.html'
;(async()=>{const b=await chromium.launch()
await Promise.all([[1919,909],[1440,860],[1366,650],[1100,760],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERRO',w,e.message))
for(const n of [1,5,10]){await p.goto(B+'?aba=jogar&nivel='+n);await p.waitForTimeout(150)
 console.log(w,'nv',n,await p.evaluate(()=>{const m=document.querySelector('main'),c=[...document.querySelectorAll('.vaga')].map(e=>e.getBoundingClientRect().left),q=document.querySelector('.conj').getBoundingClientRect(),u=document.querySelector('.vaga:last-child .carta').getBoundingClientRect()
  return `doc-x ${document.documentElement.scrollWidth-innerWidth} main-x ${m.scrollWidth-m.clientWidth} main-y ${m.scrollHeight-m.clientHeight} cartas ${c.length} passo ${Math.round(c[1]-c[0])} folga-conj ${Math.round(q.left-u.right)} cortados ${[...document.querySelectorAll('.per span,.m-corpo b,.c-nome,.hab-f b')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent).join('|')}`}))
 if(w>400){await p.evaluate(()=>{document.querySelector('[data-do="carta:erosao"]').click()});await p.hover('.vaga:nth-child(2) .c-indice')}
 await p.waitForTimeout(250);await p.screenshot({path:(process.env.FOTOS||require("os").tmpdir())+`/n${n}-${w}.png`,fullPage:w<400})}
 // regras dependentes do nível
 const r=await p.evaluate(()=>{abreTeste('def:Resistência','Resistência',true);const a=plano(S.tes['def:Resistência']);mao();return [S.pv,S.pe,a.d.map(x=>x.f).join(),a.fica,HAB.length,CARTAS.length,MAN.length].join(' ')});if(r!=='71 24 20,6,6,8 3 12 8 10')console.log('FALHA regra',w,r)}))
await b.close()})()
