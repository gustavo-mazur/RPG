require('./_tela.cjs')('avisos',async({p,w,ok,E,c,foto,mede})=>{
 const sit=k=>E(`poeSit('${k}');render()`) // em 390 o seletor da barra amarela fica escondido
 const inteira=n=>p.screenshot({path:require('path').join(require('os').tmpdir(),'fotos',`avisos-${n}-inteira-${w}.png`),fullPage:true})
 const passa=async n=>{await mede(n);await foto(n);if(w===390){await inteira(n);ok(await E(`[...document.querySelectorAll('.T button')].every(b=>b.offsetHeight>=44)`),n+' alvos de 44 px')}}
 const volta=async s=>{await c(s);ok(await E(`S.t==='personagens'`),'volta a personagens');await E(`FAZ.tela('avisos');render()`)}
 ok(await p.locator('h1:has-text("Sem conexão")').isVisible(),'abre em sem conexão')
 await passa('semconexao');await volta('.av-off [data-do="tela:personagens"]')
 await sit('instalar');await passa('instalar')
 ok(await p.locator('.av-so li').count()===6,'seis passos')
 ok(await p.locator('text=Use o endereço HTTPS da mesa.').isVisible(),'aviso de HTTPS')
 ok(await E(`[...document.images].every(i=>i.complete&&i.naturalWidth>0)`),'ícone carregou')
 await volta('.av-topo [data-do="fecha-avisos"]')
 await sit('instalar');await c('[data-do="avisos-instala"]');ok(await p.locator('.pop').isVisible(),'abre o pedido');await foto('pedido')
 await c('[data-do="avisos-aceita"]');ok(await p.locator('h1:has-text("Já instalado")').isVisible(),'vai para instalado')
 await sit('instalado');await passa('instalado')
 await sit('erro');await passa('erro');ok(await p.locator('[role="alert"]').isVisible(),'erro anunciado');await volta('.av-erro [data-do="tela:personagens"]')
})
