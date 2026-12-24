// Ajuda comum dos testes das telas novas. No máximo 3 navegadores por vez, mesmo com vários agentes.
const {chromium}=require('C:/Users/Windows 11/Documents/RPG/node_modules/@playwright/test'),fs=require('fs'),path=require('path'),os=require('os')
const B='file:///C:/Users/Windows%2011/orca/workspaces/RPG/alewife/docs/ficha-digital/prototipos/index.html',FOTOS=process.env.FOTOS||path.join(os.tmpdir(),'fotos')
const vivo=n=>{try{process.kill(n,0);return true}catch{return false}},dorme=t=>new Promise(r=>setTimeout(r,t))
async function vez(){for(;;){for(let i=0;i<3;i++){const f=path.join(os.tmpdir(),`tela-vez-${i}`);try{fs.writeFileSync(f,String(process.pid),{flag:'wx'});process.on('exit',()=>{try{fs.unlinkSync(f)}catch{}});return}catch{try{const n=+fs.readFileSync(f,'utf8');if(n&&!vivo(n))fs.unlinkSync(f)}catch{}}}await dorme(400)}}
/* roda('campanhas', async({p,w,ok,c,foto,mede,sit,E})=>{...}) em cada largura. */
module.exports=async(tela,passo)=>{fs.mkdirSync(FOTOS,{recursive:true});await vez();const b=await chromium.launch()
for(const [w,h] of [[1919,909],[1440,860],[1100,760],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(6000)
 const ok=(v,m)=>{if(!v)console.log('FALHA',w,m)},E=x=>p.evaluate(x),foto=n=>p.screenshot({path:path.join(FOTOS,`${tela}-${n}-${w}.png`)})
 p.on('pageerror',e=>console.log('ERRO',w,e.message))
 const c=async s=>{const e=p.locator(s).first();await e.click()}
 const sit=async k=>{await p.selectOption('[data-sitt]',k)}
 // Sem rolagem lateral em nenhuma largura, sem rolagem da página em 1919, sem texto cortado.
 const mede=async n=>{const o=await E(`(()=>{const x=document.documentElement.scrollWidth-innerWidth,y=[document.documentElement,...document.querySelectorAll('.T>main,.pop')].map(e=>e.scrollHeight-e.clientHeight).reduce((a,b)=>Math.max(a,b),0),v=[...document.querySelectorAll('#app :is(button,h1,h2,h3,b,p,span,small,label,dt,dd)')].filter(e=>e.offsetParent&&!e.closest('.oculto')&&getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+2).map(e=>e.className+':'+e.textContent.trim().slice(0,24));return {x,y,v:[...new Set(v)].slice(0,6).join('|')}})()`);if(o.x>0)console.log('FALHA',w,n,'rolagem lateral',o.x);if(w===1919&&o.y>1)console.log('FALHA',w,n,'rolagem vertical',o.y);if(o.v)console.log('FALHA',w,n,'texto cortado',o.v)}
 try{await p.goto(B+'?tela='+tela);await passo({p,w,h,ok,E,c,foto,mede,sit,B})}catch(e){console.log('PAROU',w,e.message.slice(0,300))}await p.close()}
await b.close();console.log('fim')}
