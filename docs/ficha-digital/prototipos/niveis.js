// PROTÓTIPO. O mesmo personagem nos níveis 1, 5 e 10, para ver a tela crescer. Tudo acima do nível 1 é inventado.
DADO_GRAU.splice(0,DADO_GRAU.length,[],[4,4],[4,6],[6,6],[6,8],[8,8],[8,10],[10,10],[10,12])
const txt='Texto da carta escrito pelo jogador.'
const MAIS={
 5:{man:[['couraca','Couraça',3,'Pessoal','Ação padrão','','A pele endurece até o próximo turno.','passiva'],['puxao','Puxão',2,'Curto (6 m)','Ação padrão','1d4','Arrasta o alvo para perto.','direta']],
  cartas:[['alongar','Alongar','utilidade',2,txt],['prender','Prender','controle',2,txt]],
  hab:[['Ataque Poderoso','combate','Aumenta o dano do ataque em um dado do mesmo tipo.','2 PE'],['Primeiro Socorros','defesa','Com uma ação padrão, cura 2d6 PV de um aliado adjacente.','Ação padrão'],['Esquiva Instintiva','defesa','Paga por ataque recebido: soma a média dos dois dados na esquiva e mantém um dado a mais na defesa ativa.','Reação e 1 PE'],['Afinidade','introspeccao','Ensina uma carta de modificação de um naipe conhecido.','Sempre ativa']],
  itens:[item('pistola','Pistola','Arma',1,1,true,{uso:true,prof:'fogo',cat:'Leve',per:'Pontaria',atr:'Des',dano:'2d6',td:'Balístico',crit:'20',alc:'Médio'}),item('colete','Colete leve','Armadura',1,2,true,{uso:true,prof:'protecao-1',def:2,pen:1,penAlvo:'Furtividade',desc:'Cabe por baixo do casaco.'}),item('municao','Munição','Item',2,'0,5',false)],
  moc:{cap:14,din:385,prof:['ciberneticos'],outras:['Rádio de patrulha'],aj:[{id:'aj1',alvo:'Deslocamento',val:1,motivo:'Treino com o Tomé'}]},
  per:{Luta:3,Resistência:3,Reflexos:2,Conjuração:2,Medicina:1,Sobrevivência:1}},
 10:{man:[['desabar','Desabar',6,'Médio (10 m)','Ação completa','3d6','O peso de um andar inteiro cai sobre a área.','trajetoria'],['devolver','Devolver',4,'Curto (6 m)','Ação livre','2d6','Solta de volta o que foi absorvido.','direta'],['casulo','Casulo',5,'Toque','Ação completa','','Fecha um aliado em uma casca de essência.','passiva'],['silencio','Silêncio de corredor',2,'Médio (10 m)','Ação padrão','','Nenhum som sai da área.','passiva'],['ancora','Âncora',3,'Curto (6 m)','Ação padrão','','O alvo não consegue sair do lugar.','direta']],
  cartas:[['partir','Partir','ataque',3,txt],['distorcer','Distorcer','controle',2,txt]],
  hab:[['Inabalável','defesa','Atrasa o começo de efeitos físicos negativos.','1 ou 3 PE'],['Precisão Aumentada','combate','Gasta o movimento e aumenta em um passo o menor dado de perícia. Só com arma de fogo ou de disparo.','Ação de movimento'],['No Limite','defesa','Escolhe entre defesa ativa e passiva depois de ver o ataque.','2 PE'],['Bloqueio Firme','defesa','Paga por ataque recebido: soma a média dos dois dados no bloqueio e mantém um dado a mais na defesa ativa.','Reação e 1 PE'],['Despertar Simples','introspeccao','Reduz em 2 o custo da manifestação vinculada e de cada carta, e soma 3 de Sobrecarga.','+3 Sobrecarga','desabar']],
  itens:[item('faca','Faca de serviço','Arma',1,'0,5',true,{uso:true,prof:'brancas',cat:'Leve',cac:true,per:'Luta',atr:'For',dano:'1d4',td:'Perfurante',crit:'19',alc:'Toque'}),item('placas','Colete de placas','Armadura',1,4,false,{prof:'protecao-2',def:4,pen:2,penAlvo:'Deslocamento',desc:'Pesado demais para corredor.'}),item('sedativo','Sedativo','Kit',2,'0,5',true),item('radio','Rádio','Item',1,1,true),item('chaves','Chaves do setor 4','Item',1,0,false),item('gerador','Gerador portátil','Item',1,'',false,{desc:'Ninguém mediu ainda.'}),item('marcador','Marcador de Essência','Item',1,1,false,{prof:'essencia'})],
  moc:{cap:16,din:1240.5,prof:['fogo'],outras:['Primeira língua do andar'],aj:[{id:'aj2',alvo:'Defesa',val:1,motivo:'Bênção do elevador'}]},
  per:{Luta:4,Resistência:4,Reflexos:3,Conjuração:3,Percepção:2,Medicina:1,Sobrevivência:1,Furtividade:1}}}
const BASE={man:structuredClone(MAN),cartas:structuredClone(CARTAS),hab:[...HAB],asp:ASP.map(a=>a[2]),itens:structuredClone(ITENS),moc:structuredClone(MOC),per:PER.map(p=>p[2])}
function nivelMoc(n){const l=[BASE.moc,...(n>=5?[MAIS[5].moc]:[]),...(n>=10?[MAIS[10].moc]:[])],u=l.at(-1);Object.assign(MOC,structuredClone({cap:u.cap,din:u.din,prof:l.flatMap(x=>x.prof),outras:l.flatMap(x=>x.outras),aj:l.flatMap(x=>x.aj),imp:BASE.moc.imp}))
 if(n>=5)Object.assign(MOC.imp[0],{inst:true,dias:n>=10?60:4,desc:'Enxerga no escuro.'});if(n>=10)MOC.imp.push({id:'pulso',n:'Pulso reforçado',desc:'Segura o recuo.',dias:12,ciber:true,inst:true});S.it=ITENS[0]?.id;S.din={v:'',m:'',saida:true}}
let NIVEL=1
const temHab=n=>HAB.some(h=>h[0]===n)
function nivel(n){NIVEL=n
 for(const [k,l] of [['man',MAN],['cartas',CARTAS],['hab',HAB],['itens',ITENS]])l.splice(0,l.length,...structuredClone([...BASE[k],...(n>=5?MAIS[5][k]:[]),...(n>=10?MAIS[10][k]:[])]))
 ASP.forEach((a,i)=>a[2]=({5:[3,3,2,3,1,1],10:[4,5,3,5,3,3]}[n]??BASE.asp)[i]);nivelMoc(n);nivelPf(n);ESS.naipes=n>1?Object.keys(NAIPE):['ataque','efeitos','utilidade'];S.desp=false;S.ed=null;S.hab='Guardião';S.asp='defesa'
 PER.forEach((p,i)=>p[2]=MAIS[n]?.per[p[0]]??BASE.per[i])
 Object.assign(S,{pv:max.pv(),pe:max.pe()-(n===1),so:0,man:'absorver',mao:[],tes:{},acao:{t:'man'},pop:null,volta:[],recibo:''});completa()}
