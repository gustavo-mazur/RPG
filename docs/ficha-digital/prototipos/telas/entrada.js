/* Tela entrada: capa do produto e conta (inventário T01 a T05). Nada é enviado nem guardado. */
(()=>{
 const INVALIDO='Este link de recuperação é inválido ou expirou. Volte e peça um novo em Esqueci a senha.',
  ENVIADO='Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação.',
  ATUALIZADA='Senha atualizada. Entre com a nova senha.'
 /* título, botão, campos, naipe da carta e cor */
 const MODOS={entrar:['Entrar','Entrar',['email','senha'],'espadas','#a63a43'],
  criar:['Criar conta','Criar conta',['nome','email','senha'],'copas','#a63a43'],
  recuperar:['Recuperar senha','Enviar link',['email'],'paus','#2b7a74'],
  nova:['Definir nova senha','Definir nova senha',['senha'],'ouros','#9a5a12']}
 /* situação: modo, erro, campo marcado, aviso de sucesso */
 const SIT={entrar:['entrar'],criar:['criar'],recuperar:['recuperar'],nova:['nova'],
  enviado:['recuperar','','',ENVIADO],atualizada:['entrar','','',ATUALIZADA],invalido:['nova',INVALIDO],
  errada:['entrar','E-mail ou senha incorretos.'],emuso:['criar','Este e-mail já está em uso.','email'],
  muitas:['entrar','Muitas tentativas. Aguarde alguns minutos.'],aguarde:['entrar'],abrindo:['entrar'],falha:['entrar']}
 const D={}
 let vez=0
 const poe=k=>{const [modo,erro='',campo='',aviso='']=SIT[k];Object.assign(D,{modo,erro,campo,aviso,espera:k==='aguarde',abre:k==='abrindo'||k==='falha'?k:''});vez++}
 poe('entrar')
 const vai=k=>{S.sit.entrada=k;poe(k)}
 const depois=(ms,f)=>{const v=++vez;setTimeout(()=>{if(v===vez&&S.v==='c'&&S.t==='entrada'){f();render()}},ms)}

 const CAMPO={nome:['Nome do jogador','type="text" autocomplete="off" maxlength="100" placeholder="Seu nome"'],
  email:['E-mail','type="email" autocomplete="off" maxlength="254" placeholder="pessoa@exemplo.com"'],
  senha:['Senha','type="password" autocomplete="new-password" maxlength="128"']}
 const campo=k=>{const [rot,x]=CAMPO[k],ph=k!=='senha'?'':D.modo==='entrar'?'placeholder="Sua senha"':'placeholder="Pelo menos 8 caracteres"'
  return `<label class="ent-campo"><span>${rot}</span><input name="${k}" ${x} ${ph} ${D.campo===k?'aria-invalid="true" aria-describedby="ent-erro"':''}></label>`}

 const roda=c=>`<img class="${c}" src="../design/icones/marca-emblema-roda.svg" alt="Roda de aspectos">`
 const capa=()=>`<section class="ent-capa" aria-label="A Convergência RPG">
  <div class="ent-marca">${roda('ent-emblema')}<div><h1>A Convergência</h1><span class="ent-rpg">RPG</span></div>
   <div class="ent-dados" aria-hidden="true">${[[4,'combate'],[6,'defesa'],[8,'criacao'],[10,'adaptacao'],[12,'manipulacao'],[20,'introspeccao']].map(([f,c])=>`<i style="color:var(--${c})">${svg(G.dado({faces:f}),54)}</i>`).join('')}</div></div>
  <div class="ent-turma" aria-hidden="true">${[2,1,0,3].map(c=>`<div>${desenho(c)}</div>`).join('')}</div>
  <div class="ent-mao" aria-hidden="true">${[['espadas','#a63a43'],['copas','#a63a43'],['paus','#2b7a74'],['ouros','#9a5a12']].map(([n,c])=>`<i>${svg(G.carta({naipe:n,cor:c}),'100%')}</i>`).join('')}</div>
 </section>`

 const formulario=()=>{const [titulo,botao,campos,naipe,cor]=MODOS[D.modo]
  return `<div class="ent-topo"><h2>${titulo}</h2><i class="ent-carta" aria-hidden="true">${svg(G.carta({naipe,cor}),'100%')}</i></div>
  <form class="ent-form" data-form="entrada-conta" novalidate>
   ${campos.map(campo).join('')}
   <div class="ent-ajuda">${D.modo==='entrar'?bt('entrada-modo:recuperar','Esqueci a senha','lk'):D.modo==='recuperar'||D.modo==='nova'?'<p>O link de recuperação vale por 30 minutos.</p>':''}</div>
   <div class="ent-recado">${D.erro?`<p id="ent-erro" class="ent-erro" role="alert">${D.erro}</p>`:''}${D.aviso?`<p class="ent-aviso" role="status">${ic('confirmado',18)}<span>${D.aviso}</span></p>`:''}</div>
   <button type="submit" class="btn forte ent-enviar" ${D.espera?'disabled':''}>${D.espera?'Aguarde…':botao+ic('seta-direita',18)}</button>
   ${D.modo==='entrar'?bt('entrada-modo:criar','Criar conta','btn ent-outro'):bt('entrada-modo:entrar',ic('voltar',16)+'Voltar para entrar','btn ent-outro')}
  </form>`}

 const abertura=()=>D.abre==='abrindo'
  ?`<div class="ent-abre">${roda('ent-girando')}<p class="ent-abre-t" role="status">Abrindo fichas…</p></div>`
  :`<div class="ent-abre">${roda('ent-parada')}<h2>As fichas não abriram</h2><p role="alert">Sem conexão com o servidor.</p>${bt('entrada-tentar',ic('tentar-novamente',18)+'Tentar novamente','btn forte')}</div>`

 TELAS.entrada={semTopo:true,
  situacoes:[['entrar','Entrar'],['criar','Criar conta'],['recuperar','Recuperar senha'],['nova','Definir nova senha'],['enviado','Link enviado'],['atualizada','Senha atualizada'],['invalido','Link inválido'],['errada','Senha errada'],['emuso','E-mail já em uso'],['muitas','Muitas tentativas'],['aguarde','Enviando'],['abrindo','Abrindo'],['falha','Falha ao abrir']],
  poe,
  html:()=>`<div class="ent">${capa()}<aside class="ent-folha"><p class="ent-tarja">Ficha de personagem</p><div class="ent-papel">${D.abre?abertura():formulario()}</div>${D.abre?'':bt('instalar',ic('instalar',18)+'Instalar no celular','ent-instalar')}</aside></div>`}

 Object.assign(FAZ,{
  'entrada-modo'(m){vai(m);return '.ent-form input'},
  'entrada-tentar'(){vai('abrindo');depois(900,()=>vai('entrar'))}})

 /* Devolve o que foi digitado aos campos depois do redesenho, sem guardar em lugar nenhum. */
 const devolve=(fd,foco)=>{const l=[...fd];queueMicrotask(()=>{for(const [k,v] of l){const e=document.querySelector(`.ent-form [name="${k}"]`);if(e)e.value=v}if(foco)document.querySelector(`.ent-form [name="${foco}"]`)?.focus()})}
 ENVIA['entrada-conta']=fd=>{
  if(D.espera)return
  const m=D.modo,tem=MODOS[m][2],v=k=>String(fd.get(k)??'')
  const falha=tem.includes('nome')&&!v('nome').trim()?['nome','Informe o nome.']
   :tem.includes('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email').trim())?['email','Informe um e-mail válido.']
   :tem.includes('senha')&&v('senha').length<8?['senha','Use pelo menos 8 caracteres.']:null
  D.aviso='';D.erro=falha?.[1]??'';D.campo=falha?.[0]??''
  if(falha)return devolve(fd,falha[0])
  D.espera=true;devolve(fd)
  depois(700,()=>{D.espera=false
   if(m==='recuperar'){vai('enviado');devolve(fd)}else if(m==='nova')vai('atualizada');else FAZ.tela(S.convitePend?'convite':'personagens')})}
})()
