// PROTÓTIPO. Usos de cada habilidade: nome, PE, Sobrecarga. Mesma lista de abilityOptions em packages/rules/src/actions.ts.
// Os que dependem da ficha são calculados na hora. Sem usos, só o ajuste da mesa.
Object.defineProperties(USOS,Object.getOwnPropertyDescriptors({
 'Artes Marciais':[['Dois golpes sem o menor dado de perícia',0,0]],
 'Acuidade com Armas Brancas':[['Rerrolar um dado de perícia e ficar com o novo resultado',0,0]],
 'Precisão Aumentada':[['Aumentar o menor dado de perícia, gasta a ação de movimento',0,0]],
 'Ataque Poderoso':[['Mais um dado de dano',2,0],['Mais um dado de dano, sem o maior dado de perícia',0,0]],
 'Combate com duas Armas':[['Sem o maior dado de perícia',0,0],['Remover a penalidade',2,0]],
 'Incansável':[['Ação ofensiva adicional',2,0],['Ação com dado extra mantido',2,2]],
 'Primeiro Socorros':[['Curar 2d6 PV de um aliado adjacente',0,0],['Estabilizar aliado',0,0]],
 'Bloqueio Firme':[['Usar a reação',1,0]],'Esquiva Instintiva':[['Usar a reação',1,0]],
 'Guardião':[['Usar reação',0,0],['Interceptar com PE',1,0]],
 get 'Inabalável'(){return [[`Adiar por ${atr('Vig')[2]} rodadas`,0,0],['Adiar mais uma rodada',1,0],['Adiar até o fim do combate e dobrar o efeito',3,0]]},
 'No Limite':[['Escolher a defesa depois do ataque',2,0],['Repetir a defesa depois de falhar',0,2]],
 'Faro de Pistas':[['Aprofundar a investigação',1,0]],
 'Estrategista':[['Analisar o campo',2,0],...[1,2,3].map(n=>[`Análise aprofundada para ${n}`,2,n])],
 get 'Gambiarra'(){return [[`Dispositivo d6, limite ${atr('Cog')[2]}`,0,0]]},
 get 'Reposição'(){return [[`Reparar até ${ASP.find(a=>a[0]==='criacao')[2]} itens, com descanso pior`,0,0]]},
 'Reparo de Emergência':[['Consertar um item',2,0],['Tentar repor cargas',2,0]],
 get 'Modulador'(){const c=+S.uso.cx||0;return [[`Modificação temporária de complexidade ${c}`,1+c,0]]},
 'Forçar Limites':[['Rerrolar um dado mais uma vez na rodada',0,1],['Aumentar um dado em 1 passo mais uma vez',0,1],['Aumentar um dado em 2 passos mais uma vez',0,2]],
 'Análise':[['Teste de Tática para analisar inimigo, ambiente ou objeto',0,0]],
 'Projeto':[['Tentar criar acessório, modificador ou melhoria',0,0]],
 'Camaleão':[['Obter treinamento temporário',1,0],['Aumentar o bônus de treino',3,0]]}))
/* Custo em poucas palavras, para os cartões. */
const custoCurto=n=>{const l=USOS[n]??[],pe=[...new Set(l.map(x=>x[1]))].filter(Boolean);return n==='Modulador'?'1 PE mais a complexidade':n in REACAO?'Reação e 1 PE':!l.length?'Sempre ativa':pe.length?(l.some(x=>!x[1])?'Sem custo, ou ':'')+`${pe.join(' ou ')} PE`:'Sem custo de PE'}
const REACAO={'Esquiva Instintiva':1,'Bloqueio Firme':1}
