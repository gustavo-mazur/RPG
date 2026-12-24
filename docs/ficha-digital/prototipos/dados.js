// PROTÓTIPO. Nivaldo vem da captura do dono; itens, notas, colegas e duas manifestações são exemplos inventados.
const ATR=[['For','Força',2],['Des','Destreza',1],['Vig','Vigor',3],['Cog','Cognição',1],['Brio','Brio',2],['Ser','Ser',2]]
const DADO_ATR=[0,0,4,6,8,10], DADO_GRAU=[[],[4,4],[4,6]]
const ASP=[
 ['combate','Combate',1,['Artes Marciais','Acuidade com Armas Brancas','Precisão Aumentada','Ataque Poderoso','Combate com duas Armas','Incansável']],
 ['defesa','Defesa',2,['Primeiro Socorros','Bloqueio Firme','Esquiva Instintiva','Guardião','Inabalável','No Limite']],
 ['criacao','Criação',0,[]],
 ['introspeccao','Introspecção',2,['Afinidade','Domínio Aprimorado','Versatilidade','Eficiência','Combinação','Despertar Simples']],
 ['manipulacao','Manipulação',0,['Análise','Sorrateiro']],
 ['adaptacao','Adaptação',0,[]]]
// nome, atributo, grau, aspecto em que aparece agrupada
const PER=[['Luta','For',2,'combate'],['Pontaria','Des',0,'combate'],['Acrobacia','Des',0,'combate'],['Furtividade','Des',0,'combate'],
 ['Reflexos','Des',1,'defesa'],['Resistência','Vig',2,'defesa'],['Percepção','Brio',1,'defesa'],['Determinação','Brio',1,'defesa'],
 ['Artes','Brio',0,'criacao'],['Engenharia','Cog',0,'criacao'],['Tecnologia','Cog',0,'criacao'],['Prestidigitação','Des',0,'criacao'],['Pilotagem','Des',0,'criacao'],
 ['Conjuração','Ser',1,'introspeccao'],['Misticismo','Ser',1,'introspeccao'],['Religião','Ser',0,'introspeccao'],
 ['Diplomacia','Brio',0,'manipulacao'],['Enganação','Brio',0,'manipulacao'],['Intimidação','For',0,'manipulacao'],['Investigação','Cog',0,'manipulacao'],['Tática','Cog',0,'manipulacao'],
 ['Atletismo','For',1,'adaptacao'],['Integração','Vig',0,'adaptacao'],['Medicina','Cog',0,'adaptacao'],['Sobrevivência','Cog',0,'adaptacao'],['Conhecimento','Cog',0,'adaptacao']]
const HAB=[
 ['Guardião','defesa','Você se coloca na frente de um aliado que sofrerá um ataque para receber o ataque no lugar dele.','Reação, ou 1 PE'],
 ['Artes Marciais','combate','No ataque desarmado, dois golpes contra o mesmo alvo com um único teste, sem o menor dado de perícia.','Sem custo, uma vez por turno'],
 ['Domínio Aprimorado','introspeccao','Ensina 2 efeitos de Essência. Com ela, o recruta conhece 7 efeitos.','Sempre ativa']]
const NAIPE={ataque:['espadas','Ataque'],controle:['copas','Controle'],efeitos:['paus','Efeitos'],utilidade:['ouros','Utilidade']}
const CARTAS=[['superacao','Superação','ataque',1,'Texto da carta escrito pelo jogador.'],['intensificar','Intensificar','ataque',1,'Texto da carta escrito pelo jogador.'],
 ['erosao','Erosão','efeitos',1,'Texto da carta escrito pelo jogador.'],['aceleracao','Aceleração','utilidade',1,'Texto da carta escrito pelo jogador.']]
const MAN=[['absorver','Absorver',2,'Pessoal','Ação padrão','','Puxa para si o que atinge um aliado próximo.','passiva'],
 ['peso','Peso morto',3,'Curto (6 m)','Ação padrão','1d6','O ar em volta do alvo fica pesado e lento.','direta'],
 ['bocejo','Bocejo',1,'Médio (10 m)','Ação completa','','Uma onda de desinteresse passa pela sala.','trajetoria']]
// nome, perícia, dano, alcance, tipo, crítico, atributo
// As armas em uso entram sozinhas, vindas de ITENS (sincroniza, em mochila.js).
const ATQ=[['Desarmado','Luta','Dano a definir com o mestre, Força +2','Toque','','—','For']]
const item=(id,n,tipo,q,esp,prep,x={})=>({id,n,tipo,q,esp,prep,uso:false,prof:'',desc:'',cat:'',cac:false,per:'',atr:'',dano:'',td:'',crit:'',alc:'',def:0,pen:0,penAlvo:'',...x})
const ITENS=[item('machadinha','Machadinha','Arma',1,1,true,{uso:true,prof:'brancas',cat:'Leve',cac:true,per:'Luta',atr:'For',dano:'1d6',td:'Cortante',crit:'20',alc:'Toque',desc:'Cabo curto, presa no cinto.'}),
 item('escudo','Escudo de patrulha','Escudo',1,2,true,{uso:true,prof:'protecao-1',def:3,desc:'Placa oval com a marca do setor raspada.'}),item('kit','Kit de primeiros socorros','Kit',1,1,true,{desc:'Bandagem, tesoura e antisséptico.'}),
 item('corda','Corda, 10 m','Item',1,1,false,{desc:'Aguenta duas pessoas.'}),item('lanterna','Lanterna','Item',1,1,false,{desc:'Pilha pela metade.'}),item('racao','Ração','Item',3,1,false,{desc:'Uma por dia.'})]
// Capacidade, dinheiro, proficiências, implantes e ajustes da mesa.
const MOC={cap:12,din:140,prof:['brancas','protecao-1'],outras:[],imp:[{id:'olho',n:'Olho de vigia',desc:'Enxerga no escuro. Ainda na caixa.',dias:0,ciber:true,inst:false}],aj:[]}
// Caderno do protótipo B. Áreas e "fixar" ainda não existem na API de anotações.
const AREAS=[['sessoes','Sessões','var(--lilas)'],['pessoas','Pessoas','var(--introspeccao)'],['lugares','Lugares','var(--adaptacao)'],['pistas','Pistas','var(--manipulacao)'],['pendencias','Pendências','var(--combate)']]
const CAD=[{id:1,a:'sessoes',t:'Sessão 1',d:'08/12',h:'22:58',f:false,x:'Chegada ao setor 4. Ninguém explicou o uniforme.\n\nSegurei a porta para a Irene passar e levei o golpe no lugar dela.'},
 {id:2,a:'lugares',t:'Setor 4',d:'08/12',h:'23:05',f:false,x:'Corredor comprido, luz fria. O elevador é o único acesso.'},
 {id:3,a:'pessoas',t:'Tomé Quadros',d:'15/12',h:'22:10',f:false,x:'Fala demais quando está nervoso. Conhece alguém no arquivo.'},
 {id:4,a:'pessoas',t:'Irene Salgado',d:'21/12',h:'20:41',f:false,x:'Cobriu minha ronda. Confia em mim mais do que deveria.'},
 {id:5,a:'pendencias',t:'Dívida com a Irene',d:'21/12',h:'21:37',f:true,x:'Devo uma noite de plantão.'},
 {id:6,a:'sessoes',t:'Sessão 3',d:'22/12',h:'22:15',f:true,x:'O elevador do setor 4 parou sozinho em um andar que não existe no painel.\n\nO que vimos lá:\n- Portas sem número\n- Um telefone tocando atrás da parede\n- Pegadas que só iam, nenhuma voltava\n\nTomé quis descer. Eu fui na frente.'},
 {id:7,a:'pistas',t:'O andar que falta',d:'22/12',h:'22:31',f:false,x:'O painel pula do 6 para o 8. A escada também.'},
 {id:8,a:'pendencias',t:'',d:'22/12',h:'22:40',f:false,x:'Perguntar ao mestre sobre o escudo quebrado.'}]
const CAD0=structuredClone(CAD)
// Usos de cada habilidade: nome, PE, Sobrecarga. Sem usos, só o ajuste da mesa, como no app.
const USOS={'Guardião':[['Usar reação',0,0],['Interceptar com PE',1,0]],'Artes Marciais':[['Dois golpes sem o menor dado de perícia',0,0]],'Domínio Aprimorado':[]}
const DESC={Luta:'Ações ofensivas corpo a corpo contra inimigos.',Reflexos:'Esquivar de ataques.',Resistência:'Resistir a impactos e efeitos físicos.',Percepção:'Notar mudanças no ambiente, sons e movimentos.',Conjuração:'Conjurar manifestações de Essência complexas.'}
const ALVOS=['Só descrição','PV máximos','PE máximos','Limite de Sobrecarga','Defesa','Esquiva','Bloqueio','Deslocamento','Dano',...PER.map(p=>p[0])]
