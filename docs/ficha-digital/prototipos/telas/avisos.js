// Telas cheias de aviso: sem conexão, instalar o aplicativo, já instalado e erro de página.
(()=>{
 /* O ícone do app: o mesmo desenho do manifesto (roda de aspectos sobre a tarja). */
 const app=(c='')=>`<span class="av-app ${c}"><img src="../design/icones/marca-emblema-roda.svg" alt=""></span>`
 const tit=(t)=>`<h1 id="av-titulo">${t}</h1>`

 /* Miniaturas dos passos. Amarelo marca onde tocar. */
 const tela=(h,rot)=>`<svg class="av-mini" viewBox="0 0 200 150" role="img" aria-label="${rot}"><rect width="200" height="150" fill="#33293b"/><rect x="24" y="8" width="152" height="142" fill="#f2eeea"/>${h}</svg>`
 const txt=(x,y,t,o='')=>`<text x="${x}" y="${y}" font-size="12" fill="#17141a" font-family="Arial,sans-serif" ${o}>${t}</text>`
 const forte='font-weight="700"'
 const pagina=(y=40)=>`<rect x="36" y="${y}" width="128" height="14" fill="#211c26"/><rect x="36" y="${y+20}" width="100" height="7" fill="#b498be"/><rect x="36" y="${y+33}" width="128" height="7" fill="#d8cfdb"/><rect x="36" y="${y+46}" width="84" height="7" fill="#d8cfdb"/>`
 const endereco=(y,x=34,l=132)=>`<rect x="${x}" y="${y}" width="${l}" height="18" fill="#fff" stroke="#786c7e"/>${txt(x+l/2,y+13,'https://…','text-anchor="middle"')}`
 const alvo=(x,y,l,h)=>`<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="none" stroke="#ffdc36" stroke-width="6"/><rect x="${x-4}" y="${y-4}" width="${l+8}" height="${h+8}" fill="none" stroke="#17141a" stroke-width="1.5"/>`
 const saida=(x,y)=>`<path d="M${x-7} ${y-2}H${x-10}V${y+12}H${x+10}V${y-2}H${x+7}M${x} ${y+5}V${y-11}M${x-5} ${y-6}L${x} ${y-11}L${x+5} ${y-6}" fill="none" stroke="#17141a" stroke-width="2"/>`
 const grade=()=>[0,1,2,3,4,5].map(i=>`<rect x="${40+(i%3)*44}" y="${26+Math.floor(i/3)*52}" width="32" height="32" fill="${['#b7aebb','#cbc3ce','#a398a8'][i%3]}"/>`).join('')
 const final=()=>tela(`${grade()}<image href="../design/icones/marca-emblema-roda.svg" x="84" y="78" width="32" height="32"/><rect x="84" y="78" width="32" height="32" fill="none"/>${alvo(81,75,38,38)}${txt(100,132,'Convergência','text-anchor="middle" '+forte)}`,'Ícone Convergência na tela inicial')
 const IPHONE=[
  ['Abra no Safari','Entre no endereço da mesa.',()=>tela(`${pagina(24)}<rect x="24" y="98" width="152" height="52" fill="#e3d8e6"/>${endereco(106)}${alvo(34,106,132,18)}${txt(100,142,'Safari','text-anchor="middle" '+forte)}`,'Safari com o endereço da mesa')],
  ['Toque em Compartilhar','O botão fica na barra do Safari.',()=>tela(`${pagina(24)}<rect x="24" y="104" width="152" height="46" fill="#e3d8e6"/><path d="M50 120L42 127L50 134M70 120L78 127L70 134" fill="none" stroke="#786c7e" stroke-width="2"/>${saida(100,126)}<rect x="122" y="119" width="14" height="17" fill="none" stroke="#786c7e" stroke-width="2"/><rect x="148" y="119" width="16" height="16" fill="none" stroke="#786c7e" stroke-width="2"/>${alvo(84,108,32,36)}`,'Botão Compartilhar do Safari')],
  ['Procure no menu','Escolha Adicionar à Tela de Início.',()=>tela(`${pagina(16)}<rect x="24" y="52" width="152" height="98" fill="#211c26" opacity=".35"/><rect x="28" y="56" width="144" height="94" fill="#fff"/>${txt(36,75,'Copiar')}<path d="M36 85H164M36 137H164" stroke="#d8cfdb"/>${txt(38,104,'Adicionar à',forte)}${txt(38,119,'Tela de Início',forte)}<path d="M143 100H157V114H143ZM150 103V111M146 107H154" fill="none" stroke="#17141a" stroke-width="1.6"/>${alvo(35,91,130,34)}`,'Menu Compartilhar com a opção de adicionar')]
 ]
 const ANDROID=[
  ['Abra o menu do Chrome','São os três pontos no alto.',()=>tela(`<rect x="24" y="8" width="152" height="34" fill="#e3d8e6"/>${endereco(16,32,108)}<g fill="#17141a"><rect x="156" y="16" width="4" height="4"/><rect x="156" y="23" width="4" height="4"/><rect x="156" y="30" width="4" height="4"/></g>${alvo(148,13,20,24)}${pagina(58)}${txt(100,138,'Chrome','text-anchor="middle" '+forte)}`,'Menu de três pontos do Chrome')],
  ['Escolha a opção','Instalar aplicativo ou Adicionar à tela inicial.',()=>tela(`${pagina(20)}<rect x="24" y="8" width="152" height="142" fill="#211c26" opacity=".35"/><rect x="50" y="12" width="122" height="132" fill="#fff"/>${txt(60,31,'Nova guia')}<path d="M60 41H162M60 118H162" stroke="#d8cfdb"/>${txt(61,61,'Instalar',forte)}${txt(61,76,'aplicativo',forte)}${txt(61,97,'Adicionar à')}${txt(61,111,'tela inicial')}${txt(60,135,'Ajuda')}${alvo(57,48,108,34)}`,'Opção Instalar aplicativo no menu')],
  ['Pronto','O ícone aparece na tela inicial.',final]
 ]
 const passos=(nome,navegador,lista)=>`<section class="av-so" aria-label="Passos no ${nome}"><header><h2>${nome}</h2><span>no ${navegador}</span></header><ol>${lista.map(([t,d,m],i)=>`<li>${m()}<b class="av-n">${i+1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>`

 /* A tela inicial de um celular qualquer, com o app no meio. */
 const celular=()=>`<figure class="av-cel"><div class="av-vidro"><div class="av-hora"><b>21:40</b><i></i></div><div class="av-apps">${Array.from({length:12},(_,i)=>i===5?`<span class="av-meu">${app()}<small>Convergência</small></span>`:`<span class="av-outro t${i%3}" aria-hidden="true"><i></i><s></s></span>`).join('')}</div><div class="av-doca" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><figcaption>Como fica na tela inicial</figcaption></figure>`

 /* Ganho desenhado: a mesma ficha com a barra do navegador e em tela própria. */
 const janela=propria=>`<svg viewBox="0 0 70 100" aria-hidden="true"><rect width="70" height="100" fill="#17141a"/><rect x="4" y="4" width="62" height="92" fill="#f2eeea"/>${propria?'<rect x="4" y="4" width="62" height="14" fill="#5e3869"/>':'<rect x="4" y="4" width="62" height="20" fill="#cbc3ce"/><rect x="9" y="9" width="44" height="10" fill="#fff"/><rect x="58" y="10" width="3" height="8" fill="#17141a"/>'}<rect x="10" y="32" width="50" height="10" fill="#211c26"/><rect x="10" y="48" width="23" height="20" fill="#b498be"/><rect x="37" y="48" width="23" height="20" fill="#d8cfdb"/><rect x="10" y="74" width="50" height="5" fill="#d8cfdb"/>${propria?'<rect x="10" y="84" width="50" height="5" fill="#d8cfdb"/>':''}</svg>`

 const quebrada=()=>`<div class="av-roda" role="img" aria-label="Roda de aspectos partida ao meio"><img class="e" src="../design/icones/marca-emblema-roda.svg" alt=""><img class="d" src="../design/icones/marca-emblema-roda.svg" alt=""></div>`
 const elo=()=>`<div class="av-elo" role="img" aria-label="O aparelho não alcança a mesa"><span><svg viewBox="0 0 48 64" aria-hidden="true"><path d="M8 2H40L44 6V58L40 62H8L4 58V6ZM9 9V51H39V9ZM20 55V58H28V55Z" fill="currentColor" fill-rule="evenodd"/></svg><b>Seu aparelho</b></span><i></i><em>✕</em><i></i><span><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 6H58V26H6ZM13 13V19H19V13ZM6 34H58V54H6ZM13 41V47H19V41ZM28 56H36V62H28Z" fill="currentColor" fill-rule="evenodd"/></svg><b>A mesa</b></span></div>`

 const VISTAS={
  semconexao:()=>`<section class="av-cheia av-off" aria-labelledby="av-titulo"><div class="av-cena">${quebrada()}</div>
   <div class="av-fala"><div class="av-listras" aria-hidden="true"></div>${tit('Sem conexão')}<p>Reconecte o aparelho para abrir a ficha e enviar as alterações pendentes.</p>${elo()}${bt('tela:personagens',ic('tentar-novamente',20)+'Tentar novamente','btn forte')}</div></section>`,
  instalar:()=>`<section class="av-inst" aria-labelledby="av-titulo">
   <header class="av-topo">${tit('Instalar o aplicativo')}${bt('fecha-avisos',ic('fechar',16)+'Fechar','btn')}</header>
   <div class="av-ganho"><h2>O que você ganha</h2>
    <div class="av-g1">${app()}<div><h3>Ícone próprio</h3><p>A Convergência RPG fica na tela inicial, com o nome Convergência.</p></div></div>
    <div class="av-g2"><h3>Tela própria</h3><p>Sem a barra do navegador, sobra mais espaço para a ficha.</p><div class="av-comp"><figure>${janela(false)}<figcaption>No navegador</figcaption></figure>${ic('seta-direita',24)}<figure>${janela(true)}<figcaption>Instalado</figcaption></figure></div></div>
    ${bt('avisos-instala',ic('instalar',20)+'Instalar aplicativo','btn forte')}
   </div>
   ${celular()}
   <div class="av-guia"><h2>Adicionar à tela inicial</h2>${passos('iPhone','Safari',IPHONE)}${passos('Android','Chrome',ANDROID)}
    <p class="av-https"><i aria-hidden="true">!</i><span><b>Use o endereço HTTPS da mesa.</b> A ficha precisa de conexão para abrir.</span></p></div>
  </section>`,
  instalado:()=>`<section class="av-cheia av-feito" aria-labelledby="av-titulo"><div class="av-cena">${celular()}</div>
   <div class="av-fala"><span class="av-selo">${ic('confirmado',40)}</span>${tit('Já instalado')}<p>Abra a ficha pelo ícone Convergência na tela inicial.</p>
   <dl class="av-ident"><div><dt>Aplicativo</dt><dd>A Convergência RPG</dd></div><div><dt>Na tela inicial</dt><dd>Convergência</dd></div><div><dt>Abre em</dt><dd>Tela própria</dd></div></dl>
   ${bt('fecha-avisos',ic('fechar',18)+'Fechar','btn forte')}</div></section>`,
  erro:()=>`<section class="av-erro" aria-labelledby="av-titulo"><div class="av-mao" aria-hidden="true">${['espadas','copas','','paus','ouros'].map((n,i)=>n?`<span class="c${i} ${n}"><b>A</b>${svg(G.simbolo(n),62)}</span>`:'<span class="av-falta">?</span>').join('')}</div>
   ${tit('Algo não abriu')}<p class="av-msg" role="alert">Resposta inválida do servidor.</p>${bt('tela:personagens',ic('tentar-novamente',20)+'Tentar novamente','btn forte')}</section>`
 }
 TELAS.avisos={area:'personagens',semTopo:true,
  situacoes:[['semconexao','Sem conexão'],['instalar','Instalar'],['instalado','Já instalado'],['erro','Erro de página']],
  html:()=>`<div class="tela-avisos av-${sitT()}">${VISTAS[sitT()]()}</div>`}
 Object.assign(FAZ,{'avisos-instala'(){S.pop={t:'avisos-nativo'}},'avisos-aceita'(){poeSit('instalado')}})
 /* Imita o pedido do próprio navegador, para o protótipo chegar em "Já instalado". */
 pops['avisos-nativo']=()=>['Instalar aplicativo?',`<div class="av-pedido">${app()}<p><b>A Convergência RPG</b><span>Pedido do navegador, simulado no protótipo</span></p></div><div class="linha">${bt('avisos-aceita','Instalar','btn forte')}${bt('fecha','Cancelar','btn')}</div>`]
})()
