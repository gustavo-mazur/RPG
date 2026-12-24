// Tela convite (inventário T09): a convocação, o que o mestre vê e a decisão.
(()=>{
 const LONGO='O estranho caso do elevador que só para no andar que ninguém consegue encontrar'.padEnd(80,'.').slice(0,80)
 const D={}
 const poe=k=>{const c=CAMPS.find(x=>x.id===(k==='mestre'?'turno':'andar'));Object.assign(D,{nome:k==='longo'?LONGO:c.n,mestre:c.mestre,cod:k==='mestre'?'P3WN8CAF':S.convite||'K7QM2RXD'})}
 const codigo=()=>`<span>${esc0(D.cod.slice(0,4))}</span> <span>${esc0(D.cod.slice(4))}</span>`
 const canhoto=(extra='')=>`<div class="convite-canhoto ${extra}"><p class="convite-rot">Código do convite</p><p class="convite-cod">${codigo()}</p></div>`
 const volta=c=>bt('tela:campanhas','Voltar',c)
 /* Ficha com a folha do Perfil por cima: o que o mestre lê. */
 const desFichas=()=>`<div class="convite-fichas" aria-hidden="true"><span class="convite-folha um"><i>${desenho(0)}</i><s></s><s></s><s></s></span><span class="convite-folha dois">${ic('nav-perfil',34)}<em>Perfil</em><s></s><s></s><s></s><s></s></span></div>`
 /* Caderno fechado com cadeado: o que não sai da conta do jogador. */
 const desCaderno=()=>`<svg class="convite-caderno" viewBox="0 0 150 170" aria-hidden="true"><path d="M14 6H128V164H14Z" fill="#b498be"/><path d="M14 6H34V164H14Z" fill="#5e3869"/><path d="M52 30H110M52 46H96" stroke="#17141a" stroke-width="6"/><path d="M14 98H128V118H14Z" fill="#17141a"/><path d="M84 96V84a18 18 0 0 1 36 0V96" fill="none" stroke="#ffdc36" stroke-width="9"/><path d="M76 94H128V138H76Z" fill="#ffdc36"/><path d="M102 106a7 7 0 0 1 3 13l2 11H97l2-11a7 7 0 0 1 3-13Z" fill="#17141a"/></svg>`
 const convocacao=()=>{const eu=sitT()==='mestre',indo=sitT()==='entrando',trava=indo?'disabled':''
  return `<div class="convite convite-cheio">
  <section class="convite-bilhete" aria-label="Convite">
   <div class="convite-corpo"><div class="convite-faixa">${ic('livro-aberto',40)}<h2>Convocação</h2></div>
    <div class="convite-camp"><p class="convite-rot">Campanha</p><h1 class="${D.nome.length>40?'longo':''}">${esc0(D.nome)}</h1></div>
    <div class="convite-mestre"><span class="convite-selo" aria-hidden="true">${esc0(D.mestre.slice(0,1))}</span><p><span>Mestre: </span><b>${esc0(D.mestre)}</b></p></div>
   </div>${canhoto()}
  </section>
  <section class="convite-ve">${desFichas()}<div><h2>O mestre poderá ler as fichas que você levar</h2><p class="convite-inclui">Incluindo o Perfil</p></div></section>
  <section class="convite-nao">${desCaderno()}<h2>Suas anotações continuam só suas</h2></section>
  <div class="convite-decide ${eu?'eu':''}">${eu?'<p role="alert">Você é o mestre desta campanha.</p>':''}${bt('convite-entra','Entrar na campanha '+ic('seta-direita',20),'btn forte',eu?'disabled':trava)}${bt('tela:campanhas','Recusar','btn convite-recusa',trava)}</div>
 </div>`}
 /* Sem os dados da campanha: o mesmo bilhete, ocupando a tela. */
 const vazio=k=>`<div class="convite convite-so ${k}">
  <section class="convite-bilhete" aria-label="Convite">
   <div class="convite-corpo"><div class="convite-faixa">${ic('livro-aberto',40)}<h1>Convite</h1></div>
   ${k==='abrindo'?`<div class="convite-camp"><p class="convite-aviso" role="status">Abrindo convite…</p><div class="convite-espera" aria-hidden="true"><i></i><i></i><i></i></div></div>`
   :`<div class="convite-camp"><p class="convite-aviso" role="alert">${k==='invalido'?'Convite inválido ou trocado pelo mestre.':'Sem conexão com o servidor.'}</p><div class="linha">${k==='invalido'?volta('btn forte'):bt('convite-tenta',ic('tentar-novamente',18)+' Tentar novamente','btn forte')+volta('btn')}</div></div>`}
   </div>${canhoto(k==='invalido'?'riscado':'')}
  </section></div>`
 TELAS.convite={area:'campanhas',
  situacoes:[['tudo','Tudo certo'],['abrindo','Abrindo'],['invalido','Convite inválido'],['falha','Outra falha'],['mestre','Você é o mestre'],['entrando','Entrando'],['longo','Nome com 80 letras']],
  poe,
  html:()=>{if(!D.nome)poe(sitT());const k=sitT();return ['abrindo','invalido','falha'].includes(k)?vazio(k):convocacao()}}
 Object.assign(FAZ,{'convite-entra'(){if(sitT()!=='mestre'){S.camp=null;FAZ.tela('campanha');poeSit('semficha')}},'convite-tenta'(){poeSit('tudo')}})
})()
