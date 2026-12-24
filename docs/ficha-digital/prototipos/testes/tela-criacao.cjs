require('./_tela.cjs')('criacao',async({p,w,ok,E,c,foto,mede,sit})=>{
 const vai=async i=>{await c(`.cr-prog [data-do="criacao-ir:${i}"]`)}
 const nomes=['perfil','atributos','pericias','habilidades','essencia','equipamentos','revisao']
 const todas=async n=>{for(let i=0;i<7;i++){await vai(i);await E('scrollTo(0,0)');await mede(`${n}-${i+1}-${nomes[i]}`);await foto(`${n}-${i+1}-${nomes[i]}`)}}
 const texto=s=>p.locator(s).first().innerText()
 const dobra=async()=>{if(w===1919){const b=await E(`[...document.querySelectorAll('.cr-palco,.cr-palco>div>*')].filter(e=>e.scrollHeight>e.clientHeight+1&&getComputedStyle(e).overflow!=='visible').map(e=>e.className+' '+(e.scrollHeight-e.clientHeight))`);if(b.length)console.log('rola no bloco',b.join(' | '))}}
 /* vazia */
 ok((await texto('.cr-falta')).includes('Informe o nome'),'pendência do nome');await todas('vazia');if(w===1919)ok(await E("(()=>{const e=document.querySelector('.cr-falta');return e.scrollHeight<=e.clientHeight+1})()"),'treze pendências cabem')
 ok(await p.locator('[data-do="criacao-conclui"]').isDisabled(),'concluir travado')
 for(const k of ['meio','quase','pronta']){await sit(k);await mede(k);await foto(k)}
 await sit('pronta');for(let i=0;i<7;i++){await vai(i);await E('scrollTo(0,0)');await mede('cheia-'+nomes[i]);await foto('cheia-'+nomes[i]);await dobra()}
 ok((await texto('.cr-final')).includes('17 PV'),'texto final com 17 PV');ok(await p.locator('[data-do="criacao-conclui"]').isEnabled(),'concluir liberado')
 await sit('quase');await mede('quase-revisao');ok(await p.locator('.cr-rev.falta').count()>=3,'blocos com pendência');ok(await p.locator('.cr-falta.tem button.cr-fc').count()===5,'cinco cartões do que falta');if(w===1919)ok(await E("(()=>{const e=document.querySelector('.cr-falta');return e.scrollHeight<=e.clientHeight+1})()"),'o que falta cabe sem rolar')
 await c('[data-do="criacao-ir:3"][aria-label="Editar Habilidades"]');ok((await texto('#cr-t')).includes('Habilidades'),'editar volta à etapa')
 /* fluxo desde o começo */
 await sit('comeco');await p.fill('[data-in="criacao.nome"]','Teste');ok((await texto('.cr-ident h1')).includes('Teste'),'nome no lado')
 await c('[data-do="criacao-img"]');ok(await p.locator('.cr-foto .retrato').count()===1,'imagem')
 await c('.cr-segue');ok((await texto('#cr-t')).includes('Atributos'),'continuar')
 for(const k of ['For','For','Vig','Vig'])await c(`[data-do="criacao-matr:${k}|1"]`)
 ok(await p.locator('[data-do="criacao-matr:Des|1"]').isDisabled(),'sem ponto sobrando');await c('[data-do="criacao-sobre:Vig"]')
 for(const k of ['combate','defesa','defesa','introspeccao','introspeccao'])await c(`.cr-asp [data-do="criacao-masp:${k}|1"]`)
 ok((await texto('.cr-falta')).includes('Nada pendente'),'atributos completos');await mede('fluxo-atr')
 await vai(2);for(const n of ['Luta','Resistência','Reflexos','Percepção','Conjuração','Misticismo','Determinação','Atletismo'])await c(`[data-do="criacao-mper:${n}|1"]`)
 for(const n of ['Luta','Resistência'])await c(`[data-do="criacao-mper:${n}|1"]`)
 ok((await texto('.cr-falta')).includes('Nada pendente'),'perícias completas: '+await texto('.cr-falta'))
 await vai(3);for(const n of ['Guardião','Artes Marciais','Domínio Aprimorado']){await c(`[data-do="criacao-hfoco:${n}"]`);await c(`[data-do="criacao-aprende:${n}"]`)}
 ok((await texto('.cr-falta')).includes('Nada pendente'),'habilidades completas')
 await p.selectOption('[data-in="criacao.filtro"]','introspeccao');await mede('filtro');await foto('filtro')
 await c('[data-do="criacao-hfoco:Despertar Simples"]');ok((await texto('.cr-hab-det')).includes('Requisito'),'requisito')
 await vai(4);await c('[data-do="criacao-edita-ess:forma"]');ok(await p.locator('.pop').isVisible(),'popup da essência');await c('[data-do="criacao-forma:Emanação"]');await c('[data-do="criacao-efeito:Dano"]');await mede('pop-ess');await foto('pop-ess');await c('.pop .btn.forte')
 await c('[data-do="criacao-nova-man"]');await p.fill('[data-in="criacao.m-n"]','Onda');await p.selectOption('[data-in="criacao.m-ef1"]','Dano')
 await c('[data-do="criacao-nova-carta:ataque"]');await p.fill('[data-in="criacao.k-n"]','Superação');await c('[data-do="tira-criacao-carta"]');await c('[data-do="tira-criacao-carta"]');ok(await p.locator('.carta').count()===0,'excluir carta em dois cliques')
 await vai(5);await c('[data-do="criacao-cria:Arma"]');await p.fill('[data-in="criacao.i-n"]','Faca');await mede('item');await foto('item')
 await c('[data-do="criacao-prof:brancas"]');await c('[data-do="criacao-prof:fogo"]');ok(await p.locator('[data-do="criacao-prof:disparo"]').isDisabled(),'só 2 proficiências')
 await c('[data-do="criacao-novo-imp"]');ok(await p.locator('.pop').isVisible(),'popup implante');await mede('pop-imp');await foto('pop-imp');await c('.pop .btn.forte')
 await c('[data-do="criacao-novo-aj"]');await p.fill('[data-in="criacao.j-motivo"]','Treino');await c('[data-do="criacao-ajval:x|1"]');await c('.pop .btn.forte')
 await c('[data-do="criacao-equipa:Arma"]');await mede('pop-equipa');await c('.pop .btn.forte')
 await vai(2);await c('[data-do="criacao-todas-per"]');await mede('pop-pers');await foto('pop-pers');await c('[data-do="fecha"]')
 /* estados */
 await sit('abrindo');await mede('abrindo');await foto('abrindo')
 await sit('erro');ok(await p.locator('.cr-salvo[role=alert]').isVisible(),'erro ao salvar');await mede('erro');await foto('erro')
 await sit('limite');await mede('limite');await foto('limite')
 await sit('pronta');await vai(6);await c('[data-do="criacao-conclui"]');ok(await p.locator('.B').count()===1,'abre a ficha')
})
