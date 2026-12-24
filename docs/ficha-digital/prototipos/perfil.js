// PROTÓTIPO. Tela Perfil: inventário T16 e T29. Identificação salva com a ficha; imagem, descrição e história, à parte.
// ?estado=abrindo|falha|offline|conflito mostra as situações de carregamento e salvamento.
const PF={nome:'Nivaldo Epaminondas',jogador:'Duda',patente:'Recruta',esquadrao:'',motivacao:'Tédio',link:true,aviso:'',ocupado:false,copia:'',estado:url.get('estado')||'salvo',img:null,
 desc:'Alto, sempre com o mesmo casaco. Fala pouco e boceja no meio das reuniões. (Texto de exemplo)',
 hist:'Alistou-se porque nada mais prendia sua atenção. Descobriu que se colocar na frente dos outros era a única coisa que o mantinha acordado. (Texto de exemplo)'}
const PF1=structuredClone(PF), MEIO={x:.5,y:.5,zoom:1}
const exemploImg=()=>({src:'data:image/svg+xml,'+encodeURIComponent(desenho(0).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1040"')),w:800,h:1040,crop:{x:.5,y:.1,zoom:1.1},exemplo:true})
PF.img=exemploImg()
const PFN={5:{patente:'Agente',esquadrao:'3º Esquadrão',hist:PF1.hist+'\n\nNa Missão de Desígnio, segurou uma porta por onze minutos. O relatório do tenente tinha uma linha só: "não reclamou".\n\nDepois do elevador, passou a dormir com a luz acesa.'},
 10:{patente:'Veterano',motivacao:'O tédio passou no dia em que a porta não abriu. Agora fica porque alguém precisa voltar com a lista de nomes completa.',hist:PF1.hist+'\n\n'+['Na Missão de Desígnio, segurou uma porta por onze minutos. O relatório do tenente tinha uma linha só: "não reclamou".','Depois do elevador, passou a dormir com a luz acesa.','Foi ao andar que falta três vezes. Na primeira, voltou com um telefone. Na segunda, com o Tomé. Da terceira ele não fala.','A Irene guarda o casaco reserva dele no armário dela. Ninguém pergunta o motivo.','Quando os recrutas novos chegam, ele mostra a sala, a cafeteira e a saída. Nessa ordem.'].join('\n\n')}}
const nivelPf=n=>{const {nome,jogador,patente,esquadrao,motivacao,desc,hist}=PF1;Object.assign(PF,{nome,jogador,patente,esquadrao,motivacao,desc,hist},n>=5?PFN[5]:{},n>=10?PFN[10]:{})}
const nomePf=()=>esc0(PF.nome.trim())||'Sem nome'

/* Recorte quadrado dos cartões: mesma conta de square() em apps/web/app/image.ts. */
const quadrado=({x,y,zoom})=>{const {w,h}=PF.img,lado=Math.min(w,h)/zoom;return {lado,esq:(w-lado)*x,topo:(h-lado)*y}}
const estiloCorte=c=>{const q=quadrado(c);return `width:${PF.img.w/q.lado*100}%;left:${-q.esq/q.lado*100}%;top:${-q.topo/q.lado*100}%`}
const mini=c=>`<span class="pf-mini">${PF.img?`<img data-corte alt="" draggable="false" src="${PF.img.src}" style="${estiloCorte(c)}">`:ic('nav-perfil',34)}</span>`
const cartoesPf=c=>`<div class="pf-cartao">${mini(c)}<span><small>Na lista de fichas</small><b>${nomePf()}</b><span>${esc0(PF.patente)||'Recruta'}, nível ${NIVEL}</span></span></div><div class="pf-cartao camp">${mini(c)}<span><small>Na campanha</small><b>${nomePf()}</b><span>${esc0(PF.jogador)||'Jogador não informado'}</span></span></div>`
const pintaCorte=()=>document.querySelectorAll('.pop [data-corte]').forEach(e=>{e.style.cssText=estiloCorte(S.pop.crop)})
const arquivo=(txt,c)=>`<label class="${c}">${txt}<input type="file" class="oculto" data-arquivo accept="image/jpeg,image/png,image/webp" ${PF.ocupado?'disabled':''}></label>`

function imagemPf(){return `<section class="pf-img" aria-label="Imagem">${PF.img?`<div class="pf-inteira"><img alt="Imagem do personagem" src="${PF.img.src}"></div><div class="pf-acoes">${arquivo('Trocar imagem','btn')}${bt('enquadra','Enquadrar','btn',PF.ocupado?'disabled':'')}${bt('tira-img',S.certo==='img'?'Confirmar':ic('excluir',17),'btn',`aria-label="${S.certo==='img'?'Confirmar remoção da imagem':'Remover imagem'}"`)}</div>`:S.ler?`<div class="pf-semimg">${ic('nav-perfil',84)}Sem imagem</div>`:arquivo(`${ic('adicionar',26)}<b>Escolher imagem</b><span>JPG, PNG ou WebP</span>`,'pf-solta')}
 ${PF.ocupado?'<p role="status">Preparando a imagem…</p>':''}${PF.aviso?`<p class="mo-aviso" role="alert">${PF.aviso}</p>`:''}<div class="pf-previas">${cartoesPf(PF.img?.crop??MEIO)}</div></section>`}
pops.quadro=p=>['Enquadrar nos cartões',`<div class="pf-corte"><div class="pf-quadro" tabindex="0" role="group" aria-label="Enquadramento. Use as setas para mover."><img data-corte alt="" draggable="false" src="${PF.img.src}" style="${estiloCorte(p.crop)}"></div><div class="pf-lado"><p>Arraste a imagem, ou use as setas, para escolher o que aparece.</p><label>Zoom<input type="range" data-zoom min="1" max="4" step="0.1" value="${p.crop.zoom}"></label>${cartoesPf(p.crop)}</div></div><div class="linha mo-entre">${bt('fecha','Cancelar','btn')}${bt('salva-corte','Salvar enquadramento','btn forte')}</div>`]

/* Credencial: nome em cima, uma placa para cada dado. */
const placa=(k,rot,v,x,c='')=>`<label class="pf-placa ${c}"><span>${rot}</span><input data-in="f.${k}" value="${esc0(v)}" maxlength="120" ${x}></label>`
const credencial=()=>`<section class="pf-cred" aria-label="Identificação"><div class="pf-nome"><label><span>Nome</span><input data-in="f.nome" class="${PF.nome.length>44?'n3':PF.nome.length>28?'n2':''}" maxlength="80" placeholder="Nome do personagem" value="${esc0(PF.nome)}"></label><p class="pf-nivel"><b>${NIVEL}</b>Nível</p></div>${PF.nome.trim()?'':'<p class="mo-aviso">Informe o nome do personagem.</p>'}
 <div class="pf-placas">${placa('patente','Patente',PF.patente,'placeholder="Recruta"','c-pat')}${placa('esquadrao','Esquadrão',PF.esquadrao,'placeholder="Sem designação"',PF.esquadrao?'c-esq':'vaga-e')}${placa('jogador','Jogador',PF.jogador,'placeholder="Quem joga"','c-jog')}</div></section>`
const motivacao=()=>`<section class="pf-mot"><label><span class="pf-tit">Motivação</span><textarea data-in="f.motivacao" data-rola="mot" maxlength="1000" class="${PF.motivacao.length>70?'longa':PF.motivacao.length>24?'':'curta'}" placeholder="O que levou seu agente ao ECEE?">${esc0(PF.motivacao)}</textarea></label></section>`

/* Textos longos: digitar não redesenha a tela, para manter cursor, rolagem e desfazer do navegador. */
const SIT={salvo:['salvo','Texto salvo'],salvando:['salvando','Gravando o texto…'],offline:['falhou','Sem conexão: o texto está guardado neste aparelho.']}
const situacao=()=>SIT[PF.estado]?svg(G.salvar({estado:SIT[PF.estado][0]}),15)+`<span>${SIT[PF.estado][1]}</span>`:''
const folhaPf=(k,rot,dica,v)=>`<section class="pf-folha f-${k}"><label><span class="pf-tit">${rot}</span><textarea data-pf="${k}" data-rola="pf-${k}" maxlength="20000" placeholder="${dica}">${esc0(v)}</textarea></label></section>`
const textosPf=()=>`<div class="pf-textos">${folhaPf('desc','Descrição','Aparência, jeito de falar, manias.',PF.desc)}${folhaPf('hist','História','De onde veio e o que o trouxe até aqui.',PF.hist)}</div>`
const conflito=()=>PF.estado==='conflito'?`<div class="pf-conflito" role="alert"><b>Este texto mudou em outro aparelho</b>${bt('copia-texto',ic('copiar',16)+' Copiar meu texto','btn')}${bt('versao-salva','Usar a versão salva','btn')}<span role="status">${PF.copia}</span></div>`:''
const quemVe=()=>`<section class="pf-ve" aria-label="Quem vê este Perfil"><h2>Quem vê</h2><p><b>Mestre da campanha</b>Tudo</p><p><b>Outros jogadores</b>Imagem e nomes</p><p class="${PF.link?'ativo':''}"><b>Link de leitura ${PF.link?'ativo':'desligado'}</b>${PF.link?'Quem tem o link vê tudo':'Ninguém'}</p><p class="pf-sit" role="status" data-situacao>${situacao()}</p></section>`
function perfil(){const fora={abrindo:'<p role="status">Abrindo imagem, descrição e história…</p>',falha:`<p role="alert">Sem conexão com o servidor.</p>${bt('recarrega','Tentar novamente','btn')}`}[PF.estado],espera=`<div class="pf-espera">${fora}</div>`
 return `<div class="pf">${fora?espera:imagemPf()}<div class="pf-dir"><div class="pf-cima">${credencial()}${motivacao()}</div>${conflito()}${fora?espera:textosPf()}${quemVe()}</div></div>`}

const anda=(c,dx,dy)=>{const q=quadrado(c),m=(v,d,livre)=>livre>0?Math.max(0,Math.min(1,v+d*q.lado/livre)):v;c.x=m(c.x,dx,PF.img.w-q.lado);c.y=m(c.y,dy,PF.img.h-q.lado);pintaCorte()}
Object.assign(FAZ,{
 enquadra(){S.pop={t:'quadro',crop:{...PF.img.crop}};return '.pf-quadro'}, 'salva-corte'(){PF.img.crop=S.pop.crop;S.pop=null},
 'tira-img'(){if(S.certo!=='img'){S.certo='img';return}S.certo=null;PF.img=null;PF.aviso='';return '[data-arquivo]'},
 recarrega(){PF.estado='salvo'}, 'versao-salva'(){const n=notaAberta(),v=n&&(S.v==='m'?NM0:CAD0).find(x=>x.id===n.id);if(v)Object.assign(n,{t:v.t,x:v.x});else if(!n){PF.desc=PF1.desc;PF.hist=PF1.hist}PF.copia='';PF.estado='salvo'},
 'copia-texto'(){const diz=t=>{PF.copia=t;const e=$('.pf-conflito [role=status]');if(e)e.textContent=t};Promise.resolve().then(()=>navigator.clipboard.writeText((n=>n?n.t+'\n\n'+n.x:PF.desc+'\n\n'+PF.hist)(notaAberta()))).then(()=>diz('Texto copiado.'),()=>diz('Selecione o texto e copie.'))}})
const digitaPf=(a,b,v)=>{if(a==='f')PF[b]=v}
let relogio
const notaAberta=()=>S.v==='m'?NM.find(n=>n.id===CAMP.nota):S.aba==='anotacoes'?CAD.find(n=>n.id===S.nota):null
// Perfil e Anotações usam a mesma situação de texto.
function gravaTexto(){if(PF.copia){PF.copia='';const e=$('.pf-conflito [role=status]');if(e)e.textContent=''}const n=notaAberta(),c=$('[data-conta]');if(n&&c)c.textContent=contaTxt(n)
 if(['salvo','salvando'].includes(PF.estado)){PF.estado='salvando';mostraSit();clearTimeout(relogio);relogio=setTimeout(()=>{if(PF.estado==='salvando'){PF.estado='salvo';mostraSit()}},800)}}
const mostraSit=()=>{const e=$('[data-situacao]');if(e)e.innerHTML=situacao()}
document.addEventListener('input',e=>{const el=e.target
 if(el.matches('[data-zoom]')){S.pop.crop.zoom=+el.value;pintaCorte()}
 if(el.dataset.pf){PF[el.dataset.pf]=el.value;gravaTexto()}})
/* O app também reduz a imagem antes de enviar (1280 px, 500 KB). O protótipo só abre o arquivo. */
document.addEventListener('change',e=>{if(!e.target.matches('[data-arquivo]'))return;const f=e.target.files[0];if(!f)return
 const src=URL.createObjectURL(f),i=new Image(),fim=(img,aviso)=>{PF.ocupado=false;PF.aviso=aviso;if(img)PF.img=img;render()}
 PF.ocupado=true;PF.aviso='';render();const ruim='Não foi possível abrir esta imagem. Use JPG, PNG ou WebP.'
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)){fim(null,ruim);return}
 i.onload=()=>fim({src,w:i.naturalWidth,h:i.naturalHeight,crop:{...MEIO}},'');i.onerror=()=>fim(null,ruim);i.src=src})
let puxa=null
document.addEventListener('pointerdown',e=>{const q=e.target.closest?.('.pf-quadro');if(q){puxa={x:e.clientX,y:e.clientY,l:q.clientWidth};q.setPointerCapture(e.pointerId)}})
document.addEventListener('pointermove',e=>{if(!puxa||S.pop?.t!=='quadro')return;anda(S.pop.crop,-(e.clientX-puxa.x)/puxa.l,-(e.clientY-puxa.y)/puxa.l);puxa.x=e.clientX;puxa.y=e.clientY})
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,()=>{puxa=null})
document.addEventListener('keydown',e=>{const d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];if(d&&e.target.matches?.('.pf-quadro')){e.preventDefault();anda(S.pop.crop,...d)}})
