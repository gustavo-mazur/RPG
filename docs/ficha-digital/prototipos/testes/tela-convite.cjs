require('./_tela.cjs')('convite',async({p,w,ok,c,foto,mede,B})=>{
 const tem=async t=>(await p.locator('#app .convite').innerText()).includes(t)
 const vai=async s=>{await c(s);return p.locator('#app .convite').count()}
 const volta=()=>p.goto(B+'?tela=convite'),ir=k=>p.goto(B+'?tela=convite&sit='+k)
 await mede('normal');await foto('normal')
 for(const t of ['O andar que não existe','Mestre: Helena','K7QM','O mestre poderá ler as fichas que você levar','Incluindo o Perfil','Suas anotações continuam só suas'])ok(await tem(t),'falta '+t)
 ok(!await vai('[data-do="convite-entra"]'),'entrar sai do convite');await volta()
 ok(!await vai('#app .convite [data-do="tela:campanhas"]'),'recusar sai do convite');await volta()
 for(const k of ['abrindo','invalido','falha','mestre','entrando','longo']){await ir(k);await mede(k);await foto(k)}
 await ir('abrindo');ok(await tem('Abrindo convite…'),'abrindo')
 await ir('invalido');ok(await tem('Convite inválido ou trocado pelo mestre.'),'inválido');ok(await p.locator('[data-do="convite-tenta"]').count()===0,'inválido sem tentar')
 ok(!await vai('#app .convite [data-do="tela:campanhas"]'),'voltar');await volta()
 await ir('falha');await c('[data-do="convite-tenta"]');ok(await tem('Convocação'),'tentar novamente')
 await ir('mestre');ok(await tem('Você é o mestre desta campanha.'),'mestre');ok(await p.locator('[data-do="convite-entra"]').isDisabled(),'mestre não entra')
 await ir('entrando');ok(await p.locator('#app .convite button:disabled').count()===2,'entrando desabilita')
 await ir('longo');ok((await p.locator('#app .convite h1').innerText()).length===80,'80 letras')
 const baixo=await p.locator('#app .convite .btn').evaluateAll(l=>l.filter(e=>e.offsetHeight<44).length);ok(!baixo,'alvo de toque')
})
