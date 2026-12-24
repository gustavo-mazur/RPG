/* Tela personagens: inventário T07. */
(()=>{
const ETAPAS=['Perfil','Atributos e aspectos','Perícias','Habilidades','Essência e cartas','Equipamentos','Revisão']
// Valores dos aspectos, na ordem de ROD, para a roda em miniatura.
const ASPS={nivaldo:[1,2,0,2,0,0],olga:[3,1,0,1,2,2],plinio:[0,0,2,2,1,0]}
const D={lista:[],erro:'',copias:0}
const base=()=>FICHAS.map(f=>({...f,asp:ASPS[f.id]}))
const MAIS=[['Irene Salgado','Recruta',1,'',1],['Tomé Quadros','Recruta',1,'',2],['Dalva Reis','Soldado',3,'3º Esquadrão',3],['Maria Antônia das Neves Cavalcanti de Albuquerque e Sá','Veterana',7,'Esquadrão de Contenção do Décimo Terceiro Andar',0],['Ivo Pestana','Recruta',1,'',1],['Célia do Arquivo','Soldado',4,'1º Esquadrão',2],['Zeca Fontes','Recruta',2,'',3],['Bento Aragão','Soldado',3,'3º Esquadrão',0],['Nina Valadares','Recruta',1,'',1],['Caio Monteiro','Veterano',6,'1º Esquadrão',2],['Helena Prado','Recruta',2,'',3]]
const muitas=()=>[...base(),...MAIS.map(([n,patente,nivel,esq,cor],i)=>({id:'m'+i,n,patente,nivel,esq,cor,camp:'',asp:[[2,1,0,1,0,1],[0,1,2,2,0,0],[1,0,1,0,2,1]][i%3],v:[9+i%5*3,12+i%5*3,3+i%3,6+i%3,i%4,3,13]})),
 {id:'r3',n:'Joaquim Ferreira dos Anjos Nascimento Sobrinho',rasc:true,etapa:6,cor:3,camp:''},{id:'r4',n:'',rasc:true,etapa:2,cor:0,camp:''},{id:'r5',n:'Ruth',rasc:true,etapa:7,cor:1,camp:''}]
const poe=k=>{D.erro=k==='acao'?'Não foi possível duplicar a ficha. Sem conexão com o servidor.':''
 D.lista=k==='muitas'?muitas():k==='uma'?base().slice(0,1):k==='vazia'?[]:base()}
poe('tudo')
const acha=id=>D.lista.find(f=>f.id===id)
/* O Nivaldo mostra o que está na própria ficha. */
const ficha=f=>f?.id==='nivaldo'?{...f,n:PF.nome,patente:PF.patente||'Recruta',esq:PF.esquadrao||'',v:[S.pv,max.pv(),S.pe,max.pe(),S.so,max.so()]}:f
const nome=f=>f.n.trim()||'Novo personagem'
const falhou=verbo=>sitT()==='acao'&&(D.erro=`Não foi possível ${verbo} a ficha. Sem conexão com o servidor.`,true)

const mini=v=>{const n=Math.max(3,...v),w=68/n;return `<svg class="personagens-roda" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="100" fill="var(--tinta)"/>${ROD.map((id,i)=>Array.from({length:n},(_,r)=>`<path d="${arco(i+1,24+r*w,24+(r+1)*w-3)}" fill="var(--${id})" opacity="${v[i]>r?1:.2}"/>`).join('')).join('')}<circle r="17" fill="var(--papel-claro)"/></svg>`}
const acoes=(f,quem)=>`${bt('personagens-duplica:'+f.id,ic('copiar',16)+' Duplicar','lk',`aria-label="Duplicar ${esc0(quem)}"`)}${bt('personagens-excluir:'+f.id,ic('excluir',16)+' Excluir','lk',`aria-label="Excluir ${esc0(quem)}"`)}`
const cartao=x=>{const f=ficha(x),v=f.v;return `<article class="personagens-cartao">
 ${bt(f.id==='nivaldo'?'abre-ficha':'personagens-abre:'+f.id,`<span class="personagens-foto">${f.id==='nivaldo'?retrato(0):desenho(f.cor)}<span class="personagens-nivel"><small>Nível</small><b>${f.nivel}</b></span>${f.asp?mini(f.asp):''}</span>
 <span class="personagens-dados"><b class="personagens-nome">${esc0(nome(f))}</b><span class="personagens-posto"><span class="personagens-patente"><small>Patente</small>${esc0(f.patente)}</span><span class="personagens-esq ${f.esq?'':'sem'}">${f.esq?`<small>Esquadrão</small>${esc0(f.esq)}`:'Sem esquadrão'}</span></span>
 <span class="personagens-barras">${barraG('pv','PV',v[0],v[1])}${barraG('pe','PE',v[2],v[3])}${barraG('so','Sobrecarga',v[4],v[5])}</span></span>`,'personagens-abrir',`title="Abrir ficha"`)}
 <footer>${acoes(f,nome(f))}</footer></article>`}
const rascunho=f=>{const quem=f.n.trim()||'este rascunho';return `<article class="personagens-rasc">
 <span class="personagens-mini">${f.n?desenho(f.cor):ic('nav-perfil',44)}</span>
 <div class="personagens-rtxt"><h3>${esc0(nome(f))}</h3><p>Etapa ${f.etapa} de 7: <b>${ETAPAS[f.etapa-1]}</b></p><span class="personagens-trilha" aria-hidden="true">${ETAPAS.map((_,i)=>`<s class="${i<f.etapa-1?'feita':i===f.etapa-1?'aqui':''}"></s>`).join('')}</span></div>
 <footer>${bt('criacao:'+(f.etapa>1?'meio':'comeco'),'Continuar criação','btn')}<span class="personagens-rac">${acoes(f,quem)}</span></footer></article>`}
const vaga=()=>bt('criacao:comeco',`<span class="personagens-mais">${ic('adicionar',34)}</span><b>Criar personagem</b><span>Comece um rascunho pelo Perfil. Você pode parar e voltar quando quiser.</span>`,'personagens-vaga')

function corpo(){const k=sitT()
 if(k==='procurando')return `<div class="personagens-espera"><p role="status">Procurando fichas…</p><div aria-hidden="true"><s></s><s></s><s></s><s></s></div></div>`
 if(k==='erro')return `<div class="personagens-meio" role="alert"><h2>A lista não carregou</h2><p>Não foi possível buscar as suas fichas.</p>${bt('personagens-tentar',ic('tentar-novamente',18)+' Tentar novamente','btn forte')}</div>`
 if(!D.lista.length)return `<div class="personagens-meio personagens-vazio">${mini([2,1,0,1,2,1])}<h2>Seu primeiro recruta</h2><p>Crie um personagem para distribuir atributos, escolher habilidades e definir sua Essência. Você pode voltar ao rascunho a qualquer momento.</p>${bt('criacao:comeco',ic('adicionar',18)+' Criar personagem','btn forte')}</div>`
 const jogo=D.lista.filter(f=>!f.rasc),rasc=D.lista.filter(f=>f.rasc),n=jogo.length
 return `<div class="personagens-corpo ${n>3?'cheio':n<2&&!rasc.length?'so':''}" style="--c:${Math.max(1,Math.min(n,3))}">
 <section class="personagens-jogo" aria-label="Em jogo" data-rola="personagens-jogo">${jogo.map(cartao).join('')||'<div class="personagens-nenhum"><h2>Ninguém em jogo</h2><p>Conclua um rascunho para a ficha aparecer aqui.</p></div>'}</section>
 <div class="personagens-lado">${vaga()}${rasc.length?`<section class="personagens-rascunhos"><h2>Rascunhos</h2><div data-rola="personagens-rasc">${rasc.map(rascunho).join('')}</div></section>`:''}</div></div>`}

TELAS.personagens={area:'personagens',
 situacoes:[['tudo','Tudo certo'],['muitas','Muitas fichas'],['uma','Só uma ficha'],['vazia','Sem fichas'],['procurando','Procurando'],['erro','Erro na lista'],['acao','Erro de ação']],
 poe,
 html:()=>{const conta=!['procurando','erro'].includes(sitT())&&D.lista.length,r=D.lista.filter(f=>f.rasc).length
  return `<div class="tela-personagens"><div class="personagens-titulo"><h1>Personagens</h1>${conta?`<p class="personagens-em"><b>${D.lista.length-r}</b> em jogo</p><p class="personagens-nr"><b>${r}</b> ${r===1?'rascunho':'rascunhos'}</p>`:''}
  ${D.erro?`<div class="personagens-erro" role="alert"><p>${D.erro}</p>${bt('personagens-ciente',ic('fechar',16),'pm','aria-label="Fechar o aviso"')}</div>`:''}</div>${corpo()}</div>`}}

Object.assign(FAZ,{
 'personagens-abre'(id){S.pop={t:'personagens-ficha',id}},
 'personagens-tentar'(){poeSit('tudo')},
 'personagens-ciente'(){D.erro=''},
 'personagens-duplica'(id){const f=ficha(acha(id));if(!f||falhou('duplicar'))return
  D.lista.push({...f,id:'copia'+ ++D.copias,camp:''});D.erro='';S.pop={t:'personagens-copia',id};S.recibo='Cópia criada'},
 'personagens-excluir'(id){S.pop={t:'personagens-apaga',id}},
 'personagens-apaga'(id){const f=ficha(acha(id));S.pop=null;if(!f||falhou('excluir'))return
  D.lista=D.lista.filter(x=>x.id!==id);D.erro='';S.recibo=(f.n.trim()||'Rascunho')+' excluído'}})

// A moldura de cada popup fica em base.js; a div de dentro envolve a tela para o CSS alcançar.
const dentro=h=>`<div class="personagens-pop">${h}</div>`
pops['personagens-ficha']=p=>{const f=ficha(acha(p.id));return ['Ficha sem protótipo',dentro(`<p>No aplicativo, este cartão abre a ficha de <b>${esc0(nome(f))}</b>. Neste protótipo só a ficha do Nivaldo existe.</p><div class="linha">${bt('abre-ficha','Abrir a ficha do Nivaldo','btn forte')}${bt('fecha','Voltar','btn')}</div>`)]}
pops['personagens-copia']=p=>{const f=ficha(acha(p.id));return ['Cópia criada',dentro(`<p>A cópia de <b>${esc0(f?nome(f):'ficha')}</b> entrou na lista. No aplicativo, ela abre em seguida.</p><p class="dica">A cópia leva o Perfil e a imagem. Não leva histórico, links, anotações nem campanha.</p><div class="linha">${bt('fecha','Entendi','btn forte')}</div>`)]}
pops['personagens-apaga']=p=>{const f=ficha(acha(p.id)),camp=CAMPS.find(c=>c.id===f.camp);return ['Excluir ficha',dentro(`<p class="personagens-pergunta">Excluir ${esc0(f.n.trim()||'este rascunho')} e todo o seu histórico?</p><p>O Perfil e as anotações vão junto.${camp?` A ficha sai da campanha <b>${esc0(camp.n)}</b>.`:' Se a ficha estiver em uma campanha, ela sai dela.'}</p><div class="linha">${bt('personagens-apaga:'+f.id,ic('excluir',16)+' Excluir','btn forte')}${bt('fecha','Cancelar','btn')}</div>`)]}
})()
