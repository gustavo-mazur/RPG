require('./_tela.cjs')('personagens',async({p,w,ok,E,c,foto,mede,sit,B})=>{
 // No celular o seletor da barra amarela fica escondido.
 sit=async k=>{await E(`poeSit(${JSON.stringify(k)});render()`)}
 const n=s=>p.locator(s).count(),txt=()=>p.locator('#app').innerText(),pop=()=>p.locator('.pop')
 // Alvos de toque na largura do celular.
 const toque=async q=>{if(w!==390)return;const r=await E(`[...document.querySelectorAll('.T>main button,.pop button')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<44||e.getBoundingClientRect().width<44)).map(e=>e.textContent.trim()||e.getAttribute('aria-label'))`);ok(!r.length,q+' alvo pequeno: '+r.join('|'))}
 await mede('normal');await foto('normal');await toque('normal')
 ok(await n('.personagens-cartao')===3,'três em jogo');ok(await n('.personagens-rasc')===2,'dois rascunhos')
 ok(/3\s+em jogo/.test(await txt())&&/2\s+rascunhos/.test(await txt()),'contagens')
 await c('[data-do="personagens-abre:olga"]');ok(await pop().isVisible(),'popup da ficha sem protótipo');await foto('popup');await mede('popup');await toque('popup');await c('.pop [data-do="fecha"]')
 await c('[data-do="personagens-excluir:nivaldo"]');let t=await pop().innerText();ok(t.includes('Excluir Nivaldo Epaminondas e todo o seu histórico?'),'pergunta com nome');ok(t.includes('anotações')&&t.includes('O andar que não existe'),'consequências');await foto('excluir');await mede('excluir');await toque('excluir')
 await c('.pop [data-do="fecha"]');ok(await n('.personagens-cartao')===3,'cancelar mantém')
 await c('[data-do="personagens-excluir:r2"]');ok((await pop().innerText()).includes('Excluir este rascunho e todo'),'pergunta do rascunho');await c('.pop [data-do="personagens-apaga:r2"]');ok(await n('.personagens-rasc')===1&&/1\s+rascunho\b/.test(await txt()),'exclui rascunho')
 await c('[data-do="personagens-duplica:olga"]');ok((await pop().innerText()).includes('Cópia criada'),'popup da cópia');await c('.pop [data-do="fecha"]');ok(await n('.personagens-cartao')===4,'duplicou');await mede('quatro');await foto('quatro')
 await c('.personagens-vaga');ok(await E(`S.t`)==='criacao','vaga leva à criação')
 await p.goto(B+'?tela=personagens');await c('.personagens-rasc [data-do^="criacao:"]');ok(await E(`S.t`)==='criacao','continuar criação')
 await p.goto(B+'?tela=personagens');await c('.personagens-abrir[data-do="abre-ficha"]');ok(await E(`S.v`)==='b','abre a ficha')
 await p.goto(B+'?tela=personagens')
 await sit('muitas');await mede('muitas');await foto('muitas');await toque('muitas');ok(await n('.personagens-cartao')>=12,'12 ou mais')
 await sit('uma');await mede('uma');await foto('uma')
 await sit('vazia');ok((await txt()).includes('Seu primeiro recruta'),'vazia');await mede('vazia');await foto('vazia');await toque('vazia')
 await sit('procurando');ok((await txt()).includes('Procurando fichas…'),'procurando');await mede('procurando');await foto('procurando')
 await sit('erro');await mede('erro');await foto('erro');await c('[data-do="personagens-tentar"]');ok(await n('.personagens-cartao')===3,'tentar novamente')
 await sit('acao');ok(await n('.personagens-erro[role=alert]')===1,'erro de ação');await mede('acao');await foto('acao');await toque('acao')
 await c('[data-do="personagens-duplica:olga"]');ok(await n('.personagens-cartao')===3,'falha não duplica')
})
