// PROTÓTIPO. Campanha vista pelo jogador: inventário T10 (F10-01 a F10-08). Irmã do painel do mestre.
(()=>{
 let AQUI, camp, COLEGAS
 const OCUPADA='Esta ficha já está em outra campanha. Retire-a de lá primeiro.'
 const MAIS=[['Célia do Arquivo','Téo',2],['Zeca Fontes','Mara',3],['Ivo Pestana','Nina',1],['','Caio',0],['Bartolomeu Nogueira de Alencar','Joana',0],['Sueli Amaral','Vera',2]]
 const D={}
 function poe(k){S.certo=null;camp=S.camp??CAMPS.find(c=>c.id==='andar');AQUI=camp.id;COLEGAS=camp.gente.filter(g=>g[1]!==CONTA.nome)
  const eu=FICHAS.filter(f=>camp.gente.some(g=>g[1]===CONTA.nome&&g[0]===f.n)).map(f=>f.id)
  Object.assign(D,{est:k,erro:'',escolha:'',fichas:k==='semlevar'?[]:FICHAS.map(f=>({...f})),
   minhas:['semficha','ninguem','semlevar'].includes(k)?[]:k==='rascunho'?['r1']:eu,
   colegas:k==='ninguem'?[]:k==='grande'?[...COLEGAS,...MAIS]:[...COLEGAS]})}
 poe('tudo')

 const nome=n=>esc0(n.trim())||'Novo personagem'
 const semImg=t=>`<span class="retrato campanha-semimg">${ic('nav-perfil',t)}</span>`
 const foto=f=>f.id==='nivaldo'?retrato():f.n?desenho(f.cor):semImg(64)
 const minhaFicha=id=>D.fichas.find(f=>f.id===id)
 const paraLevar=()=>D.fichas.filter(f=>!D.minhas.includes(f.id))

 const minha=f=>`<article class="campanha-minha" aria-label="Sua ficha: ${nome(f.n)}">
  <div class="campanha-foto">${foto(f)}${f.rasc?'<em class="campanha-rasc">Rascunho</em>':''}</div>
  <div class="campanha-placa"><h3>${nome(f.n)}</h3><p>${esc0(CONTA.nome)}</p>
   <div class="campanha-acoes">${f.rasc?bt('criacao:'+(f.etapa>1?'meio':'comeco'),'Continuar criação','btn forte'):bt(f.id==='nivaldo'?'abre-ficha':'campanha-outra:'+f.id,'Abrir ficha','btn forte')}${bt('campanha-retirar:'+f.id,'Retirar','lk',`aria-label="Retirar ${nome(f.n)} da campanha"`)}</div></div></article>`
 function vaga(){const tem=D.minhas.length
  if(!paraLevar().length)return `<div class="campanha-vaga sem ${tem?'menor':''}"><p>Nenhuma ficha para levar. Crie uma em Personagens.</p>${bt('tela:personagens','Ir para Personagens','btn')}</div>`
  return bt('campanha-levar',`<i>${ic('adicionar',tem?20:34)}</i><b>Levar ficha</b>${tem?'':'<small>Escolha qual dos seus personagens entra nesta campanha.</small>'}`,`campanha-vaga ${tem?'menor':''}`)}
 const colega=([n,jog,cor])=>`<li class="campanha-colega" style="--cor:${['#b498be','#f4b47c','#9fbde3','#78bfba'][cor]}">
  <div class="campanha-foto">${n?desenho(cor):semImg(56)}</div><div class="campanha-placa"><h3>${nome(n)}</h3><p>${esc0(jog)}</p></div></li>`
 function grupo(){const l=D.colegas,n=l.length
  if(!n)return `<div class="campanha-ninguem"><p>${D.minhas.length?'Só você levou ficha até agora.':'Nenhum personagem ainda.'}</p></div>`
  const col=n<=4?Math.max(3,n):Math.min(5,Math.ceil(n/2))
  return `<ul class="campanha-grade ${n>4?'duas':''}" style="--col:${col}" data-rola="campanha-grupo">${l.map(colega).join('')}</ul>`}

 const volta=()=>bt('tela:campanhas',ic('voltar',16)+' Campanhas','lk campanha-volta')
 const meio=(titulo,texto,botao='',papel='status')=>`<div class="campanha-fora">${volta()}<div class="campanha-meio" role="${papel}"><h1>${titulo}</h1>${texto?`<p>${texto}</p>`:''}${botao}</div></div>`

 TELAS.campanha={area:'campanhas',
  situacoes:[['tudo','Tudo certo'],['semficha','Sem a sua ficha'],['rascunho','Ficha em rascunho'],['grande','Grupo grande'],['ninguem','Ninguém ainda'],['semlevar','Sem ficha para levar'],['abrindo','Abrindo'],['erro','Não abriu'],['fora','Campanha inacessível']],
  poe,
  html(){
   if(D.est==='abrindo')return meio('Abrindo campanha…','')
   if(D.est==='erro')return meio('A campanha não abriu','Sem conexão com o servidor.',bt('campanha-de-novo','Tentar novamente','btn forte'),'alert')
   if(D.est==='fora')return meio('Campanha não encontrada','Ela foi excluída ou você não faz mais parte dela.','','alert')
   const m=D.minhas.map(minhaFicha)
   return `<div class="campanha-raiz">
    <header class="campanha-cab">${volta()}<h1>${esc0(camp.n)}</h1><p class="campanha-mestre">Mestre: <b>${esc0(camp.mestre)}</b></p>${bt('campanha-sair','Sair da campanha','lk campanha-sair')}</header>
    <section class="campanha-suas" aria-label="Suas fichas nesta campanha"><h2>${m.length>1?'Suas fichas':'Sua ficha'}</h2>
     <div class="campanha-pilha ${m.length>1?'varias':''}" data-rola="campanha-suas">${m.map(minha).join('')}${vaga()}</div></section>
    <section class="campanha-grupo" aria-label="Personagens do grupo"><h2>Grupo</h2>${grupo()}</section></div>`}}

 Object.assign(FAZ,{
  'campanha-de-novo'(){poe('tudo')},
  'campanha-levar'(){D.erro=D.escolha='';S.pop={t:'campanha-levar'};return '.pop-campanha-levar .campanha-op'},
  'campanha-escolhe'(id){D.escolha=id;D.erro='';return `[data-do="campanha-escolhe:${id}"]`},
  'campanha-confirma'(){const f=minhaFicha(D.escolha);if(!f)return
   if(f.camp&&f.camp!==AQUI){D.erro=OCUPADA;return '[data-do=campanha-confirma]'}
   D.minhas.push(f.id);S.pop=null;S.recibo='Ficha na campanha';return `[data-do="campanha-retirar:${f.id}"]`},
  'campanha-retirar'(id){D.minhas=D.minhas.filter(x=>x!==id);const f=minhaFicha(id);if(f.camp===AQUI)f.camp='';S.recibo='Ficha retirada';return '[data-do=campanha-levar]'},
  'campanha-outra'(id){S.pop={t:'campanha-outra',n:minhaFicha(id).n}},
  'campanha-sair'(){S.pop={t:'campanha-sair'}},
  'campanha-saiu'(){poe('tudo');S.sit.campanha='tudo';FAZ.tela('campanhas')}})

 const opcao=f=>bt('campanha-escolhe:'+f.id,`<span class="campanha-foto">${foto(f)}</span><span class="campanha-op-txt"><b>${nome(f.n)}</b>${f.rasc?'<em class="campanha-rasc">Rascunho</em>':`<small>${esc0(f.patente)}, nível ${f.nivel}</small>`}</span>`,'campanha-op '+(D.escolha===f.id?'sel':''),`aria-pressed="${D.escolha===f.id}"`)
 pops['campanha-levar']=()=>{const l=paraLevar();return ['Levar ficha',l.length
  ?`<div class="campanha-ops">${l.map(opcao).join('')}</div>${D.erro?`<p class="campanha-erro" role="alert">${D.erro}</p>`:''}<div class="linha">${bt('campanha-confirma','Levar ficha','btn forte',D.escolha?'':'disabled')}${bt('fecha','Cancelar','btn')}</div>`
  :`<p>Nenhuma ficha para levar. Crie uma em Personagens.</p><div class="linha">${bt('tela:personagens','Ir para Personagens','btn')}</div>`]}

 pops['campanha-outra']=p=>['Ficha de exemplo',`<p>No aplicativo, abre a ficha de <b>${esc0(p.n)}</b>. Neste protótipo só a do Nivaldo existe.</p><div class="linha">${bt('abre-ficha','Abrir a do Nivaldo','btn forte')}${bt('fecha','Voltar','btn')}</div>`]
 pops['campanha-sair']=()=>['Sair da campanha',`<p>Sair da campanha <b>${esc0(camp.n)}</b>? Suas fichas deixam a campanha e continuam na sua conta.</p><div class="linha">${bt('campanha-saiu','Sair da campanha','btn forte')}${bt('fecha','Cancelar','btn')}</div>`]
})()
