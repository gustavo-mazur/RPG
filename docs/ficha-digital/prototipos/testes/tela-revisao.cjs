// Defeitos achados pela revisão independente de 23/12/2026, para não voltarem.
require('./_tela.cjs')('campanhas',async({p,w,ok,E,c,foto,sit,B})=>{
 const vai=q=>p.goto(B+'?'+q),pop=()=>p.innerText('.pop'),tela=async n=>ok(await E(`S.v==='c'&&S.t==='${n}'`),'vai para '+n),cel=w===390,meio=w>390
 await vai('aba=jogar&nivel=10');await c('[data-do="explica:def"]');let t=await pop();ok(/Esquiva Instintiva/.test(t)&&/Bloqueio Firme/.test(t),'defesa melhorada à parte');await foto('rev-defesa')
 if(w===1919)ok(await E("(()=>{const e=document.querySelector('.pop');return e.scrollHeight<=e.clientHeight+1})()"),'defesas cabem')
 await E("per('Reflexos')[2]=0;per('Resistência')[2]=0;render()");ok(!(await pop()).includes('NaN'),'sem treino não dá NaN')
 await vai('aba=jogar');if(!meio||w>1200)ok(await p.locator('[data-do="per:Conjuração"]').last().isVisible(),'DT e rolar conjuração à vista');await foto('rev-jogar');await E("FAZ.per?.('Furtividade');render()")
 if(cel)ok(await p.locator('.t-info .dica').isVisible(),'descrição da perícia à vista');await foto('rev-teste')
 await vai('aba=anotacoes');ok(await E("(()=>{const s=document.querySelector('.abas .sel').getBoundingClientRect();return s.left>=0&&s.right<=innerWidth})()"),'aba atual à vista')
 await vai('aba=jogar');await c('[data-do=nota-rapida]');await p.fill('[data-rascunho]','meio texto');await p.keyboard.press('Escape');await c('[data-do=nota-rapida]');ok(await p.inputValue('[data-rascunho]')==='meio texto','rascunho fica')
 await vai('situacao=pendente');await c('[data-do=fichas]');await c('.pop [data-do="tela:personagens"]');await tela('personagens')
 for(const q of ['ler=1','ler=link','situacao=falha']){await vai('aba=jogar&'+q);await c('[data-do^="cond:"]');ok(await p.locator('.pop-cond').isVisible(),'condição abre em '+q);await vai('aba=mochila&'+q);await c('[data-do^="imp:"]');ok(await p.locator('.pop-implante').isVisible(),'implante abre em '+q)}
 await vai('aba=perfil&ler=1');await E("PF.img=null;render()");ok((await p.innerText('.pf')).includes('Sem imagem'),'sem imagem')
 await vai('tela=entrada');await c('[data-do=instalar]');ok((await p.innerText('#app')).includes('Instalar o aplicativo'),'instalar abre a tela certa');await c('[data-do=fecha-avisos]');await tela('entrada')
 await vai('tela=convite');await c('[data-do="tela:entrada"]');await p.fill('[type=email]','pessoa@exemplo.com');await p.fill('[type=password]','exemplo-123');await p.press('[type=password]','Enter');await p.waitForFunction("S.t!=='entrada'");await tela('convite')
 await vai('tela=personagens');await c('.personagens-rasc [data-do="criacao:meio"]');ok((await p.innerText('#app')).includes('Samira'),'continua o rascunho da Samira');await vai('tela=personagens');await c('[data-do="criacao:comeco"]');ok(await E("sitT()==='comeco'"),'criar começa vazio')
 await vai('tela=campanhas');await c('[data-do="campanhas-abre:poco"]');t=await p.innerText('#app');ok(t.includes('Poço de Sal')&&t.includes('Plínio'),'abre a campanha certa')
 await vai('tela=campanha&sit=rascunho');ok((await p.innerText('.campanha-minha')).includes('Continuar criação'),'rascunho continua a criação')
 await vai('v=m');await p.selectOption('[data-situam]','texto').catch(()=>E("poeCamp('texto');render()"));const antes=await p.inputValue('[data-mn=x]');await p.fill('[data-mn=x]','mudei');await c('[data-do=versao-salva]');ok(await p.inputValue('[data-mn=x]')===antes,'versão salva volta')
 ok(await E("(()=>{const a=ITENS.find(x=>x.tipo==='Arma');ITENS.push({...a,id:'dup',uso:true});a.uso=true;sincroniza();const n=ATQ.map(x=>x[0]);return new Set(n).size===n.length})()"),'armas de mesmo nome')
})
