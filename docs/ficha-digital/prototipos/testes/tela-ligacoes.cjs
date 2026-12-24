// Passagem entre as telas novas, o painel do mestre e a ficha.
require('./_tela.cjs')('campanhas',async({p,w,ok,E,c,foto,mede,B})=>{
 const t=async()=>p.innerText('#app'),em=async(n,m)=>ok(await E(`S.v==='c'&&S.t==='${n}'`),m)
 await c('[data-do="campanhas-abre:turno"]');ok((await t()).includes('Turno da madrugada')&&!(await t()).includes('Nivaldo Epaminondas'),'painel mostra o grupo certo')
 await c('[data-do=campanhas]');await em('campanhas','volta do painel')
 await p.fill('#campanhas-nome','Casa sem portas');await p.press('#campanhas-nome','Enter');ok((await t()).includes('Casa sem portas')&&(await t()).includes('Nenhum personagem ainda'),'campanha nova abre vazia');if(w===1919)await foto('nova')
 await c('[data-do=campanhas]');await p.fill('#campanhas-codigo','ab12-cd34');await p.press('#campanhas-codigo','Enter');await em('convite','código abre convite');ok(await E("document.querySelector('#app').textContent.replace(/\\s/g,'').includes('AB12CD34')"),'convite mostra o código')
 await c('[data-do=convite-entra]');await em('campanha','entra na campanha');ok(await p.locator('.campanha-minha').count()===0,'entra sem ficha');await c('[data-do=campanha-levar]');await c('[data-do="campanha-escolhe:nivaldo"]');await c('[data-do=campanha-confirma]');await c('[data-do=abre-ficha]');ok(await E("S.v==='b'"),'abre a ficha')
 await c('[data-do="tela:compartilhar"]');await em('compartilhar','compartilhar');await p.goto(B+'?aba=jogar');await foto('ficha');await c('[data-do=fichas]');await em('personagens','volta às fichas')
 await c('[data-do="tela:entrada"]');await em('entrada','sair');await p.selectOption('[data-irtela]','avisos');await em('avisos','seletor de telas')
})
