// PROTÓTIPO. Anotações e painel do mestre. Anotações já aprovada.
const arco=(i,a,b)=>{const p=(g,r)=>{const t=g*Math.PI/180;return (r*Math.sin(t)).toFixed(2)+' '+(-r*Math.cos(t)).toFixed(2)};const x=(i-1)*60+1.5,y=i*60-1.5;return `M${p(x,b)}A${b} ${b} 0 0 1 ${p(y,b)}L${p(y,a)}A${a} ${a} 0 0 0 ${p(x,a)}Z`}
const ROD=['combate','defesa','criacao','introspeccao','manipulacao','adaptacao']

/* Anotações */
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const areaDe=id=>AREAS.find(a=>a[0]===id)
const listaNotas=()=>CAD.filter(n=>(S.area==='tudo'||n.a===S.area)&&semAcento(n.t+' '+n.x).includes(semAcento(S.qn))).sort((a,b)=>b.f-a.f||b.id-a.id)
const opcoes=v=>AREAS.map(a=>`<option value="${a[0]}" ${a[0]===v?'selected':''}>${esc(a[1])}</option>`).join('')
const MAXNOTA=20000,MAXNOTAS=500
const quando=n=>n.h?`${n.d}, ${n.h}`:n.d, contaTxt=n=>n.x.length>MAXNOTA*.8?`${n.x.length.toLocaleString('pt-BR')} de ${MAXNOTA.toLocaleString('pt-BR')} letras`:''
function caderno(){if(PF.estado==='abrindo')return '<div class="cad-fora"><p role="status">Abrindo anotações…</p></div>'
 if(PF.estado==='falha')return `<div class="cad-fora"><p role="alert">Sem conexão com o servidor.</p>${bt('recarrega','Tentar novamente','btn')}</div>`
 const cheio=CAD.length>=MAXNOTAS,l=listaNotas(),n=CAD.find(x=>x.id===S.nota),conta=id=>CAD.filter(x=>id==='tudo'||x.a===id).length
 return `<div class="cad ${n?'aberta':''}"><nav class="cad-areas" aria-label="Áreas de anotação">${[['tudo','Todas','var(--papel-claro)'],...AREAS].map(a=>bt('area:'+a[0],`<span>${esc(a[1])}</span><b>${conta(a[0])}</b>`,S.area===a[0]?'sel':'',`style="--cor:${a[2]}" aria-pressed="${S.area===a[0]}"`)).join('')}
 ${S.novaArea?`<form data-form="area"><label>Nome da área<input name="nome" maxlength="30" required></label><button class="btn">Criar área</button></form>`:bt('novaarea',ic('adicionar',15)+' Nova área','lk')}<p>Só você vê estas anotações. O mestre não tem acesso.</p></nav>
 <section class="cad-lista" aria-label="Notas"><div class="cad-topo"><label class="busca"><span class="oculto">Buscar nas anotações</span><input type="search" data-qn placeholder="Buscar nas anotações" value="${esc(S.qn)}"></label>${bt('nova',ic('adicionar',15)+' Nota','btn',cheio?'disabled':'')}</div>${cheio?`<p class="cad-cheio">Limite de ${MAXNOTAS} notas por ficha. Exclua uma para criar outra.</p>`:''}
 <div data-rola="notas" class="cad-rola">${l.map(x=>bt('nota:'+x.id,`<b>${esc(x.t||'Sem título')}</b><span class="cad-txt">${esc(x.x)||'Nota vazia'}</span><small><span>${esc(areaDe(x.a)[1])}</span>${x.f?'<span>Fixada</span>':''}<time>${quando(x)}</time></small>`,'cad-item '+(S.nota===x.id?'sel':''),`style="--cor:${areaDe(x.a)[2]}" aria-pressed="${S.nota===x.id}"`)).join('')||`<p class="cad-vazio">${S.qn?'Nenhuma nota com esse texto.':'Esta área está vazia. Crie a primeira nota.'}</p>`}</div></section>
 <section class="cad-folha" aria-label="Nota aberta">${n?`<div class="cad-barra" style="--cor:${areaDe(n.a)[2]}">${bt('nota:',ic('voltar',15)+' Notas','lk cad-volta')}<label>Área<select data-n="a">${opcoes(n.a)}</select></label>${bt('fixar',n.f?'Desafixar':'Fixar no topo','btn')}${S.apagar===n.id?bt('apagar','Confirmar exclusão','btn'):bt('apagar',ic('excluir',15)+' Excluir','btn')}</div>${conflito()}<input class="cad-titulo" maxlength="120" data-n="t" aria-label="Título" placeholder="Título" value="${esc(n.t)}"><textarea data-n="x" maxlength="${MAXNOTA}" aria-label="Texto da nota" placeholder="Escreva aqui">${esc(n.x)}</textarea><footer class="cad-pe"><span class="cad-sit" role="status" data-situacao>${situacao()}</span><span data-conta>${contaTxt(n)}</span><span>Criada em ${quando(n)}</span></footer>`:'<p class="cad-vazio">Escolha uma nota para ler ou editar.</p>'}</section></div>`}
const criar=(a,x)=>{const id=Math.max(0,...CAD.map(n=>n.id))+1;const q=new Date(),z=v=>String(v).padStart(2,'0');CAD.push({id,a,t:'',d:`${z(q.getDate())}/${z(q.getMonth()+1)}`,h:`${z(q.getHours())}:${z(q.getMinutes())}`,x,f:false});return id}

