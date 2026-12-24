// PROTÓTIPO. Cópia clássica de packages/ui/src/icones/geometria.mjs (branch campanha-e-perfil) para abrir por file://
const G=(()=>{
// A Convergência · Matrizes vetoriais em unidades da respectiva grade.
// Única fonte da geometria: os componentes React (index.tsx) e os arquivos em
// docs/ficha-digital/design/icones (`pnpm icones`) saem daqui. As funções públicas retornam XML
// estático, sem acesso a DOM ou sistema de arquivos.
const cores = Object.freeze({
  papel:'#F2EEEA', claro:'#FBF9F6', lilas:'#EEE9EF', tinta:'#17141A', tarja:'#211C26',
  combate:'#DD9293', defesa:'#9FBDE3', criacao:'#AE91CE', introspeccao:'#F4B47C',
  manipulacao:'#D7D47D', adaptacao:'#78BFBA', sinal:'#FFDC36', alerta:'#F28A25'
})
const cc = 'currentColor'
const n = x => +x.toFixed(2)
const seq = (k,fn) => Array.from({length:k},(_,i)=>fn(i)).join('')
const faixa = (v,min,max) => Math.max(min,Math.min(max,v))
const cor = c => {
  if(c!==cc && !/^#[\da-f]{3,8}$/i.test(c)) throw Error('Cor inválida')
  return c
}
const svg = (w,h,nome,miolo,tam=0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${tam?` width="${tam}" height="${tam}"`:''} fill="currentColor" ${nome?`role="img"><title>${nome}</title>`:'aria-hidden="true">'}${miolo}</svg>`
const grupo = (t,b) => `<g transform="${t}">${b}</g>`
const giro = (a,b,c=12) => grupo(`rotate(${a} ${c} ${c})`,b)
const tinta = (d,f=cc) => `<path d="${d}" fill="${f}" fill-rule="evenodd"/>`
const traco = (d,p=2,c=cc) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${p}" stroke-linejoin="miter" stroke-miterlimit="3"/>`
const chanfro = (x,y,w,h,c) => `M${x+c} ${y}H${x+w-c}l${c} ${c}V${y+h-c}l-${c} ${c}H${x+c}l-${c} -${c}V${y+c}Z`
function estrela(x,y,r,h=r,k=.32){
  const a=n(k*r),b=n(k*h)
  return `M${x} ${n(y-h)}Q${n(x+a)} ${n(y-b)} ${n(x+r)} ${y}Q${n(x+a)} ${n(y+b)} ${x} ${n(y+h)}Q${n(x-a)} ${n(y+b)} ${n(x-r)} ${y}Q${n(x-a)} ${n(y-b)} ${x} ${n(y-h)}Z`
}
const icone = (b,label='') => svg(24,24,label,b)
const angulo = {direita:0,baixo:90,esquerda:180,cima:270}
function seta({direcao='direita',chevron=false}={}){
  const forma=chevron?'M8 4H11L19 12L11 20H8L16 12Z':'M2 13L4 11H17L10 4H13L21 12L13 20H10L17 13Z'
  return icone(giro(angulo[direcao],tinta(forma)))
}
const visto='M2 12L4 10L9 15L19 5H22L9 19Z'
const acoes={
  voltar:seta({direcao:'esquerda'}),
  'seta-direita':seta(),
  'chevron-esquerda':seta({chevron:true,direcao:'esquerda'}),
  'chevron-direita':seta({chevron:true}),
  fechar:icone(tinta('M4 4H7L12 9.5L17 4H20L13.5 11.5L20 19H17L12 13.5L7 19H4L10.5 11.5Z')),
  menu:icone(tinta('M2 7L4 5H22L20 7ZM2 13L4 11H22L20 13ZM2 19L4 17H22L20 19Z')),
  confirmado:icone(tinta(visto)),
  copiar:icone(traco('M7 17H3V6L6 3H16V7M8 11L11 8H21V18L18 21H8Z')),
  compartilhar:icone(traco('M8 11L15 6M8 13L15 18M3 10L5 8H9V14L7 16H3ZM15 5L17 3H21V8L19 10H15ZM15 16H19L21 18V21H17L15 19Z')),
  historico:icone(traco('M3 4V10H9M3.5 10A9 9 0 1 1 5 17M12 6V12L16 15')),
  desfazer:icone(traco('M9 3L3 9L9 15M4 9H15L20 14V19H12')),
  'tentar-novamente':icone(traco('M3 11A9 9 0 0 1 19.8 7.5M21 3V9H15M21 13A9 9 0 0 1 4.2 16.5M3 21V15H9')),
  instalar:icone(traco('M3 14V18L6 21H18L21 18V14M12 2V15M6 9L12 15L18 9')),
  sair:icone(traco('M12 7V3H6L3 6V21H12V17M8 12H21M16 7L21 12L16 17')),
  adicionar:icone(tinta('M3 13L5 11H11V5L13 3V11H21L19 13H13V19L11 21V13Z')),
  diminuir:icone(tinta('M3 13L5 11H21L19 13Z')),
  excluir:icone(traco('M2 6H22M8 6L10 3H14L16 6M5 6L6 19L8 21H16L18 19L19 6M10 10V17M14 10V17')),
  'livro-aberto':icone(traco('M2.75 4H8L12 7L16 4H21.25V18H16L12 20L8 18H2.75ZM12 7V20',1.9))
}
function salvar({estado='salvo'}={}){
  const s={
    salvo:['Alterações salvas',tinta(visto)],
    salvando:['Salvando',tinta(seq(3,i=>`M${4+i*7} 10h4l-2 5h-4Z`))],
    falhou:['Falha ao salvar',traco('M12 3L22 20H2ZM12 9V14M12 16V18')]
  }
  return icone(s[estado][1],s[estado][0])
}

// Os algarismos ocupam a face frontal quando há resultado.
const numeros=[
'M1 1H6V11H1Z','M1 4L4 1V11','M1 2L2 1H6V5L1 9V11H7',
'M0 1H6V5L4 6L6 7V11H0M2 6H4','M5 12V0M1 0V7H7',
'M7 1H1V6H6V11H0','M6 1H3L1 3V11H6V6H1','M0 1H6L2 12',
'M1 1H6V11H1ZM1 6H6','M1 11H4L6 9V1H1V6H6']
const dados={
  4:['M12 3L22 20H2Z','M12 3V14L2 20M12 14L22 20'],
  6:['M3 7L9 3H21V16L15 21H3Z','M3 7H15V21M15 7L21 3'],
  8:['M12 2L22 12L12 22L2 12Z','M2 12H22M12 2L9 12L12 22'],
  10:['M12 2L21 9L19 16L12 22L5 16L3 9Z','M3 9L12 15L21 9M12 2V15L5 16M12 15L19 16'],
  12:['M12 2L21 8L19 18L12 22L5 18L3 8Z','M12 7L17 11L15 16H9L7 11ZM12 7V2M17 11L21 8M7 11L3 8M9 16L5 18M15 16L19 18'],
  20:['M12 2.25L21 7V17L12 21.75L3 17V7Z','M3 7L12 6L21 7M12 6L6 15H18ZM3 17L6 15L12 21.75L18 15L21 17']
}
function dado({faces=20,valor=null,selecionado=false}={}){
  if(!Number.isInteger(faces)||faces<4||faces>20) throw Error('Faces fora de 4–20')
  if(valor!==null&&(!Number.isInteger(valor)||valor<1||valor>faces)) throw Error('Resultado inválido')
  const [borda,rede]=dados[faces]??['M12 2L21 8V16L12 22L3 16V8Z','M3 8L12 16L21 8M12 2V16']
  const num=String(valor)
  const sx=faces===4?.62:num.length===1?.8:faces===10?.63:.71
  const sy=faces===4?.62:faces===10?.69:.8
  const centro=valor===null?traco(rede,faces===20?1.45:1.65):grupo(
    `translate(${n(12-sx*(num.length===1?3.5:8))} ${faces===4?10.8:n(12-sy*6)}) scale(${sx} ${sy})`,
    seq(num.length,i=>grupo(`translate(${i*9} 0)`,traco(numeros[num[i]],2))))
  const cantos=selecionado?tinta(faces===4?'M0 0H6L0 6ZM24 0H18L24 6Z':'M0 0H6L0 6ZM24 24H18L24 18Z'):''
  return icone(traco(borda,1.85)+centro+cantos,`Dado de ${faces} faces${valor===null?'':', resultado '+valor}${selecionado?', selecionado':''}`)
}
const abas={
 'nav-resumo':icone(traco('M8 5L10 3H14L16 5V9L14 11H10L8 9ZM3 21V18L7 14H17L21 18V21Z',1.9)),
 'ico-dados':dado(),
 'nav-combate':icone(traco('M14 4L10 2L3 5V11L4 14M10 20L12 21L18 16L20 11',1.9)+
   tinta('M8 13L18 3L22 2L21 6L11 16Z')+traco('M5 11L13 19M9 15L3 21M2 19L5 22',2.1)),
 'ico-essencia':icone(tinta(estrela(12,12,7,9,.19))+
   traco('M9 3L5 5L2 11L4 16M15 21L19 19L22 13L20 8',2)),
 'nav-mochila':icone(traco('M5 10Q5 6 9 5H15Q19 6 19 10V19L17 21H7L5 19ZM9 5V2H15V5M5 10L9 13H15L19 10M5 13H2V19H5M19 13H22V19H19',1.75)+tinta('M10 12H14V17H10Z')),
 // Busto em um retrato, para não se confundir com o da aba Resumo.
 'nav-perfil':icone(traco('M3 2H19L21 4V22H5L3 20Z',1.9)+tinta('M10 6H14L15.5 7.5V10.5L14 12H10L8.5 10.5V7.5ZM6.5 19.5V17L9 14.5H15L17.5 17V19.5Z')),
 // Caderno com a encadernação à esquerda.
 'nav-anotacoes':icone(traco('M6 3H19L21 5V19L19 21H6ZM3 7H9M3 12H9M3 17H9',1.9)+traco('M12 8H17M12 12H17M12 16H15',1.75))
}

// Lateral do computador: Defesa (escudo meio cheio, sem a espada da aba Combate) e
// Sobrecarga (medidor chanfrado com a zona de excesso e o ponteiro entrando nela).
const lateral={
  'ico-defesa':icone(traco('M12 2L21 5V12L17 18L12 22L7 18L3 12V5Z',1.9)+tinta('M12 5.5L18 7.5V11.5L15 16L12 18.5Z')),
  'ico-sobrecarga':icone(traco('M2 20V11L8 5H16L22 11V20Z',1.9)+tinta('M14.5 5H16L22 11V12.5H19L14.5 8Z')+
    tinta('M8 18L9.5 14L17.5 8L13 18Z'))
}

// Recorte por uma linha d'água, inclusive nas contraformas. Sem IDs de clipPath.
const poligono = pts => pts.length<3?'':'M'+pts.map(([x,y])=>n(x)+' '+n(y)).join('L')+'Z'
// Com `m`, a superfície é inclinada: passa em y no centro da grade 32 e sobe `m` por unidade.
const altura=([x,y],m)=>y+m*(x-16)
function nivel(pts,y,m=0){
  const res=[]
  for(let i=0;i<pts.length;i++){
    const p=pts[(i+pts.length-1)%pts.length], q=pts[i]
    const a=altura(p,m)-y, b=altura(q,m)-y
    if((a>=0)!==(b>=0)) res.push([p[0]+(q[0]-p[0])*a/(a-b),p[1]+(q[1]-p[1])*a/(a-b)])
    if(b>=0) res.push(q)
  }
  return poligono(res)
}
function recurso({tipo='pv',variante=32,maximo=10,atual=maximo,critico=tipo==='pv'&&atual<=0}={}){
  const pv=tipo==='pv', mini=variante===20, s=mini?20:32
  const corpo=pv ? mini?
    [[2,6],[5,3],[8,3],[10,5],[12,3],[15,3],[18,6],[18,10],[10,18],[2,10]]:
    [[3,9],[8,4],[12,4],[16,8],[20,4],[24,4],[29,9],[29,16],[16,29],[3,16]]:
    mini?[[10,2],[17,2],[11,9],[17,9],[5,18],[8,12],[3,12]]:
    [[15,3],[26,3],[18,13],[28,13],[7,29],[12,18],[4,18]]
  const pulso=[[5,12],[10,12],[12,9],[15,17],[18,11],[21,11],[23,9],[26,9],[22,13],[19,13],[15,22],[12,14],[5,14]]
  const carga=[[16,6],[20,6],[13,15],[9,15]]
  // Só o PV grande inclina a superfície: na horizontal ela se confundia com o batimento perto de 75%.
  const m=pv&&!mini?.25:0
  const alturas=corpo.map(p=>altura(p,m)), min=Math.min(...alturas), max=Math.max(...alturas)
  const y=max-(max-min)*faixa(atual/Math.max(maximo,1)||0,0,1)
  const linha=traco(poligono(corpo),mini?1.45:1.9)
  // A paridade do caminho inverte o pulso inteiro ao cruzar a linha d'água.
  const cheio=nivel(corpo,y,m)+(mini?'':pv?poligono(pulso):nivel(carga,y))
  const quebra=mini?'M10 5L8 10H12L10 17':'M16 8L12 16H19L15 24'
  const alerta=pv?traco(quebra,mini?1.6:2.4):traco(mini?'M4 4L16 16':'M4 4L28 28')
  return svg(s,s,`Pontos de ${pv?'Vida':'Esforço'}, ${atual} de ${maximo}${critico?', estado crítico':''}`,linha+(critico?alerta:cheio?tinta(cheio):''))
}
const pv = op => recurso({...op,tipo:'pv'})
const pe = op => recurso({...op,tipo:'pe'})

// Pena larga. Altura de caixa 64, altura de x 47, linha de base 80.
// O primeiro número de cada matriz é o avanço sem o espaço entre letras.
const letras={
 A:[54,'M0 78L6 71L22 23L18 17L33 14L50 71L55 75L43 82L36 59H16L11 75L15 79L3 81ZM19 50H34L27 26Z'],
 B:[50,'M0 21L13 15H36L47 24V39L38 46L49 54V70L35 80H1L6 72V28L16 23H5ZM19 24V43H29L35 37V28L30 24ZM19 51V72H30L36 67V56L30 51Z'],
 C:[48,'M47 23L38 35L31 24Q17 26 17 45Q17 69 33 70L45 60L47 69L33 81Q3 78 3 49Q3 23 30 14L40 19Z'],
 D:[52,'M0 20L14 15H30Q51 24 51 46Q51 70 29 80H1L6 72V29L18 23H6ZM19 24V71H27Q37 65 37 47Q37 30 26 24Z'],
 E:[46,'M1 21L12 15H43L39 31L32 24H19V42H30L37 37V55L30 51H19V71H33L46 62L41 80H1L6 72V51H0L4 42H6V29L17 24H6Z'],
 F:[45,'M0 21L11 15H45L40 32L33 24H19V44H30L38 39V57L30 53H19V70L24 75L10 82L2 75L6 70V53H0L4 44H6V29L17 24H6Z'],
 S:[48,'M45 16L40 33L31 24H21L14 30V37L39 47L46 55V69L32 81H11L2 76L7 61L17 72H28L34 66V59L9 48L2 40V27L17 15H34L40 19Z'],
 U:[53,'M0 21L11 14L18 20V64L26 71L36 65V22L32 18L45 14L52 20L48 25V69L53 74L44 82L36 75L25 82L5 70V26Z'],
 V:[52,'M0 21L11 14L19 20L16 25L28 65L40 25L35 19L46 14L52 22L32 77L21 82L4 26Z'],
 a:[40,'M3 40L15 32H27L36 40V69L40 73L32 82L25 75L15 82L2 75V57L24 49V44L17 40L8 48ZM14 61V70L18 72L24 68V57Z'],
 c:[34,'M33 37L26 48L18 41L13 45V66L21 72L32 65L34 72L21 82L2 73V44L19 32L28 36Z'],
 d:[41,'M14 18L26 12L37 20V70L41 74L32 82L25 75L14 82L2 74V43L16 33L25 37V26ZM14 45V68L19 72L25 68V46L19 42Z'],
 e:[38,'M37 50L14 62V67L22 72L35 64L37 72L21 82L2 72V44L20 32L31 36ZM14 54L25 48L20 40L14 44Z'],
 f:[28,'M1 36H6V24L19 12L31 16L26 26L19 21L17 25V36H29L25 44H17V72L21 76L11 82L3 76L6 72V44H0Z'],
 g:[41,'M39 33L37 43V85L23 98L3 93L9 84L23 90L25 86V73L15 79L2 71V43L16 32L26 37ZM14 45V65L19 69L25 65V46L19 41Z'],
 i:[21,'M3 20L11 12L19 20L11 28ZM0 40L10 32L17 38V68L22 73L12 82L5 75V44Z'],
 l:[21,'M0 20L13 12L17 17V68L22 73L12 82L5 75V24Z'],
 n:[43,'M0 39L9 32L16 39L28 32L39 40V70L43 74L34 82L27 76V46L22 43L16 47V72L20 76L9 82L1 76L4 71V44Z'],
 o:[40,'M2 44L19 32L38 41V70L21 82L2 73ZM14 44V67L22 73L26 70V47L18 41Z'],
 q:[40,'M39 33L37 43V87L41 92L30 98L25 93V74L15 81L2 73V43L16 32L26 37ZM14 45V67L19 71L25 67V46L19 41Z'],
 r:[33,'M0 39L9 32L16 39L26 32L34 37L28 49L22 44L16 48V69L23 74L11 82L1 76L4 71V44Z'],
 s:[36,'M35 34L30 46L22 40L13 43V49L34 58V72L20 82L2 78L7 66L16 74L23 71V65L2 56V42L17 32L29 36Z'],
 t:[28,'M1 35H6V26L18 19V35H29L25 43H18V68L22 71L28 67V75L16 82L6 75V43H0Z'],
 u:[43,'M0 39L10 32L16 38V68L21 72L27 68V40L38 33V69L43 74L34 82L27 75L15 82L4 75V44Z'],
 v:[39,'M0 39L10 32L16 38L13 42L21 68L29 42L26 37L34 32L39 38L25 77L15 82L3 42Z'],
 'ê':[38,'M4 28L16 13H24L36 28H26L20 22L14 28Z'],
 ' ':[19,'']
}
letras['ê'][1]+=letras.e[1]
const nomes={For:'Força',Des:'Destreza',Vig:'Vigor',Cog:'Cognição',Brio:'Brio',Ser:'Ser'}
const titulos=['Ataque','Controle','Efeitos','Utilidade']
// Matriz estreita. O avanço original continua definindo a caixa pública.
// Os dois cortes na cabeça e no pé orientam a pena, inclusive a 23 px.
const texturaLetras={
 A:[45,'M0 78L4 68L17 19L13 13L28 7L42 73L46 77L34 83L29 59H15L10 76L13 80L1 82ZM17 50H28L22 25Z'],
 B:[42,'M0 16L11 8H31L41 17V35L33 43L42 50V70L30 80H0L5 72V23L16 16H8ZM17 17V40H24L29 34V22L24 17ZM17 48V72H25L30 66V54L25 48Z'],
 C:[39,'M39 12L33 29L24 17Q15 21 15 37V56Q15 68 26 71L37 60L39 69L25 82Q2 77 2 55V36Q2 15 23 7L33 12Z'],
 D:[45,'M0 15L12 8H28Q44 17 44 35V54Q44 71 27 80H0L5 72V24L16 16H7ZM17 17V72H23Q31 68 31 55V34Q31 20 22 17Z'],
 E:[39,'M0 15L12 8H38L34 25L28 17H17V39H24L32 33V54L25 48H17V72H26L39 60L35 80H0L5 72V48H0L3 39H5V23L16 16H7Z'],
 F:[38,'M0 15L10 8H39L34 26L27 17H17V40H25L33 34V55L26 49H17V70L22 75L10 83L1 76L5 71V49H0L3 40H5V23L16 16H7Z'],
 S:[39,'M39 9L34 27L26 16H19L13 23V34L37 48V69L24 82L3 78L7 60L16 72H22L26 67V56L2 42V20L17 7L32 12Z'],
 U:[44,'M0 14L10 6L17 13V64L24 71L29 66V17L25 12L36 6L44 13L41 18V69L45 74L37 82L29 75L20 82L4 70V19Z'],
 V:[42,'M0 14L11 6L17 12L14 18L23 63L33 18L29 12L37 6L43 13L27 76L17 83L4 20Z'],
 a:[34,'M2 34L13 25H23L31 32V69L35 74L27 82L20 75L12 82L1 74V53L20 43V36L15 33L8 42ZM12 57V68L16 72L20 67V52Z'],
 c:[30,'M30 30L24 43L17 34L13 39V65L19 72L29 65V74L17 82L2 73V37L17 25L25 30Z'],
 d:[34,'M10 13L20 5L31 14V69L35 74L27 82L20 75L12 82L1 74V37L13 25L20 29V21ZM12 39V66L17 71L20 67V39L15 34Z'],
 e:[32,'M31 46L13 59V66L19 72L31 63V73L17 82L2 72V37L17 25L27 30ZM13 50L21 44L17 34L13 38Z'],
 f:[24,'M0 29H5V16L17 5L27 10L22 21L16 15V29H25L22 37H16V70L20 75L10 82L1 76L5 71V37H0Z'],
 g:[34,'M33 25L31 36V87L20 98L2 94L8 84L18 90L20 87V72L12 79L1 71V36L13 25L21 30ZM12 38V64L17 69L20 65V38L15 34Z'],
 i:[18,'M1 14L9 6L17 14L9 22ZM0 33L9 25L15 31V69L19 74L10 82L4 75V38Z'],
 l:[18,'M0 13L11 5L15 10V69L19 74L10 82L4 75V18Z'],
 n:[36,'M0 33L8 25L15 32L24 25L33 32V69L37 74L28 82L22 76V39L18 36L15 40V71L18 76L9 82L1 76L4 71V38Z'],
 o:[34,'M2 36L16 25L32 34V71L18 82L2 73ZM13 37V67L19 73L21 70V40L15 34Z'],
 q:[34,'M33 25L31 36V87L35 92L25 98L20 93V74L12 81L1 73V36L13 25L21 30ZM12 38V66L17 71L20 67V38L15 34Z'],
 r:[28,'M0 33L8 25L15 32L22 25L29 31L24 43L19 37L15 42V69L21 74L10 82L1 76L4 71V38Z'],
 s:[31,'M30 26L26 41L19 33L12 37V45L30 56V72L18 82L1 78L5 63L13 74L19 70V62L1 51V36L14 25L25 29Z'],
 t:[23,'M0 28H5V18L16 11V28H24L21 36H16V67L20 71L24 67V76L14 82L5 75V36H0Z'],
 u:[36,'M0 33L9 25L15 31V67L19 71L22 67V32L33 25V69L37 74L29 82L22 75L13 82L4 75V38Z']
}
function rotulo(palavra){
  const largura=Array.from(palavra,ch=>letras[ch][0]+4).reduce((a,b)=>a+b,0)
  const matriz=palavra.includes(' ')?letras:texturaLetras
  const lista=Array.from(palavra,ch=>matriz[ch]??letras[ch])
  const espaco=matriz===letras?4:3
  let x=n((largura-lista.reduce((s,[w])=>s+w+espaco,0)+espaco)/2)
  const letrasSVG=lista.map(([w,d])=>{
    const p=d?grupo(`translate(${x} 0)`,tinta(d)):''
    x+=w+espaco
    return p
  }).join('')
  return svg(largura,100,nomes[palavra]||palavra,letrasSVG)
}

// Um mesmo punção de 24 unidades nas quinas e no centro dos ases.
const naipes={
  espadas:'M12 1C10 5 2 8 2 13C2 18 7 20 11 16L10 20L7 22H17L14 20L13 16C17 20 22 18 22 13C22 8 14 5 12 1Z',
  copas:'M12 22C10 18 2 14 2 8C2 2 9 1 12 6C15 1 22 2 22 8C22 14 14 18 12 22Z',
  paus:'M8 10C4 6 8 2 12 2C16 2 20 6 16 10C23 8 25 18 18 19Q15 19 13 16L14 20L17 22H7L10 20L11 16Q9 19 6 19C-1 18 1 8 8 10Z',
  ouros:'M12 1Q16 8 21 12Q16 16 12 23Q8 16 3 12Q8 8 12 1Z'
}
const inicial=s=>s[0].toUpperCase()+s.slice(1)
function simbolo(naipe){
  return icone(tinta(naipes[naipe]),inicial(naipe))
}
// Dois cantos comuns. O campo de cada ás é uma matriz independente.
function campo(naipe,cheia,p){
  const dupla=b=>b+grupo('rotate(180 50 75)',b)
  const fio=d=>traco(d,p)
  const selo=d=>cheia?tinta(d):traco(d,2.65)
  if(naipe==='espadas'){
    // O corte atravessa a pá em duas peças, de baixo para cima.
    const pa='M49 40Q45 51 29 64Q20 72 24 84L66 59Q55 51 49 40ZM72 65L29 92Q37 98 47 88L43 100L34 107H65L56 100L53 87C67 102 86 84 72 65Z'
    const gume='M11 102L81 54L90 53L84 60Z'
    return dupla(tinta('M30 13H86L70 29L74 20H42ZM88 29V46L70 56L81 43Z')+
      fio('M31 25H62L53 34M88 65L81 74L87 73L81 85'))+
      selo(pa)+tinta(gume)
  }
  if(naipe==='copas'){
    const aro=r=>`M${50-r} 75a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 -${2*r} 0Z`
    const elo=dupla(fio('M30 13H39M61 13H75Q88 13 88 26V47M33 19H38M62 19H71Q82 19 82 30V39')+
      traco('M43 23V19A7 7 0 0 1 57 19V25A7 7 0 0 1 43 25Z',3)+
      traco('M50 24V40',4)+tinta('M41 37H59L62 43H38Z'))
    return elo+fio(aro(35)+aro(30))+dupla(tinta('M10 68H19L24 73V77L19 82H10Z'))+
      grupo('translate(23.6 48.6) scale(2.2)',cheia?tinta(naipes.copas+'M10.5 11A2 2 0 1 1 13.5 11L14.5 15H9.5Z'):traco(naipes.copas,1.25))
  }
  if(naipe==='paus'){
    // Três frentes de onda. A abertura lateral poupa os dois índices.
    const ondas=traco('M34 53Q50 35 66 53M23 76Q23 92 40 99M77 76Q77 92 60 99',3)+
      fio('M30 46Q50 23 70 46M16 73Q16 98 38 106M84 73Q84 95 61 106')
    const raios=fio('M50 29V19M39 30L34 21M61 30L66 21M16 57L26 63M74 63L84 57M39 114L34 126M61 114L66 126M50 114V131')
    const gotas=dupla(tinta('M47 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM74 33a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z')+
      fio('M72 13Q88 13 88 29M78 19Q82 19 82 23'))
    return ondas+raios+gotas+
      grupo('translate(26 51) scale(2)',cheia?tinta(naipes.paus):traco(naipes.paus,1.4))
  }
  const placa=chanfro(17,42,66,66,19)
  const gema='M50 47L74 75L50 103L26 75Z'
  const trilhos=dupla(fio('M31 13H57V21L49 29V42M31 21H39V29M65 43V31L76 20M85 32V43M12 55H25')+
    tinta(chanfro(34,26,10,10,2)+chanfro(73,14,10,10,2)+chanfro(81,25,8,8,1)+
      'M12 60H19V67H12ZM12 72H19V79H12ZM12 84H19V91H12Z'))
  return trilhos+(cheia?tinta(placa+gema):fio(placa+gema))+
    (cheia?tinta('M50 54L67 75L50 96L33 75ZM50 62L40 75H50Z'):fio('M50 54L67 75L50 96L33 75ZM50 54V96M33 75H67'))
}
function carta({naipe='espadas',indice='A',conhecida=true,cor:c=cc,tamanho=85}={}){
  if(!Object.hasOwn(naipes,naipe)||!['A',...'23456789','10'].includes(String(indice))) throw Error('Carta inválida')
  const d=naipes[naipe], fina=tamanho<80?2.4:2
  const valor=indice==='A'?grupo('translate(12 11) scale(.28)',tinta(letras.A[1])):
    grupo(`translate(${+indice===10?12:16} 16) scale(1.2 1.5)`,seq(String(indice).length,i=>grupo(`translate(${i*7} 0)`,traco(numeros[String(indice)[i]],1.8))))
  const canto=valor+grupo('translate(11 35) scale(.68)',tinta(d))
  const grande=campo(naipe,conhecida,fina)
  return svg(100,150,inicial(naipe),`<g color="${cor(c)}">`+traco(chanfro(5.5,5.5,89,139,10),3)+canto+grupo('rotate(180 50 75)',canto)+grande+'</g>')
}

const aspectos=['defesa','criacao','introspeccao','manipulacao','adaptacao','combate']
const circulo=(r,c)=>`<circle cx="100" cy="100" r="${r}" fill="${c}"/>`
const polar=(a,r)=>n(100+r*Math.sin(a*Math.PI/180))+' '+n(100-r*Math.cos(a*Math.PI/180))
function arco(r,R,g=1){
  return `M${polar(g,R)}A${R} ${R} 0 0 1 ${polar(60-g,R)}L${polar(60-g,r)}A${r} ${r} 0 0 0 ${polar(g,r)}Z`
}
function disco({limite=2,valores=Array(6).fill(limite),simplificada=false,mono=false,marca=false}={}){
  const fundo=cores.tarja, centro=simplificada?39:27, borda=marca?96:88
  const total=simplificada?1:limite, passo=(borda-centro)/total
  const setores=seq(6,i=>{
    const nome=aspectos[i], c=mono?cc:`var(--${nome},${cores[nome]})`
    const div=seq(total,j=>{
      const r=n(centro+passo*j),R=n(centro+passo*(j+1)-(simplificada?0:2))
      const parte=arco(r,R,simplificada?3:1.1)
      const cheio=simplificada?valores[i]>0:valores[i]>j
      return cheio?tinta(parte,c):traco(parte,1.65,c)
    })
    const aro=marca||simplificada?'':tinta(arco(91,95,3),c)
    const marcaCentro=marca||simplificada?'':tinta('M100 3L104 7L100 11L96 7Z',cores.claro)
    return giro(i*60,div+aro+marcaCentro,100)
  })
  return (mono?'':circulo(98,fundo))+setores+tinta(estrela(100,100,centro-4,centro-4,.21),mono?cc:cores.claro)
}
function roda({tamanho=126,simplificada=tamanho<48,...op}={}){
  const info=op.valores?', '+aspectos.map((a,i)=>a+' '+op.valores[i]).join(', '):''
  return svg(200,200,'Roda de aspectos'+info,disco({...op,simplificada}))
}
function app({variante='principal',tamanho=variante==='apple-touch'?180:variante==='favicon'?32:512,
  margem=variante==='maskable'?56:variante==='favicon'?0:24,simplificada=tamanho<48,...op}={}){
  const mono=variante==='monocromatico'
  const k=Math.floor((512-2*margem)/2)/100
  const base=mono?'':tinta('M0 0H512V512H0Z',cores.tarja)
  return svg(512,512,'A Convergência RPG',base+grupo(`translate(256 256) scale(${k}) translate(-100 -100)`,disco({...op,simplificada,mono,marca:true})),tamanho)
}

function pericia({grau=0}={}){
  const forma=estrela(10,11,7.5,8.5,.31)
  const meio='M10 2.5V19.5Q7.67 13.63 2.5 11Q7.67 8.37 10 2.5Z'
  return svg(20,22,'Perícia, grau '+grau,traco(forma,1.7)+(grau?tinta(grau===1?meio:forma):''))
}
function sobrecarga({limite=10,atual=6,excedido=atual>limite}={}){
  const q=faixa(Math.round(limite)||1,1,20)
  const trilha=seq(q,i=>{
    const x=n(17+197*i/q), w=n(197/q-3)
    const d=`M${x} 5h${w}l-10 19h-${w}Z`
    const amarelo='var(--sinal,#FFDC36)', laranja='var(--alerta,#F28A25)'
    const cor=i===0?amarelo:i===q-1?laranja:`color-mix(in srgb, ${laranja} ${n(i*100/(q-1))}%, ${amarelo})`
    const ativo=i<atual||excedido
    return (ativo?tinta(d,cor):'')+traco(d,1.5)+(ativo?traco(`M${x} 6l-9 17`,2.6):'')
  })
  const aviso=excedido?traco('M220 4H233L223 25H210ZM225 8L221 16M220 18L219 21',2.4):''
  return svg(236,29,`Sobrecarga, ${atual} de ${limite}${excedido?', limite excedido':''}`,traco('M14 1H218L204 28H1.5Z',1.7)+trilha+aviso)
}
function checkbox({marcado=false,desabilitado=false}={}){
  const caixa=desabilitado?'M3 9V6L6 3H10M14 3H18L21 6V9M21 15V18L18 21H14M10 21H6L3 18V15':chanfro(3,3,18,18,4)
  return icone(traco(caixa,desabilitado?2.6:2)+(marcado?grupo('translate(3.6 3.6) scale(.7)',tinta(visto)):''))
}
const detalhes=({aberto=false}={})=>icone(giro(aberto?90:0,tinta('M6 3L18 12L6 21V15L10 12L6 9Z')))
const selos={
 'selo-habilidades':icone(traco('M3 5L12 2L21 5V15L12 22L3 15Z',1.7)+tinta(estrela(12,11,6.5,7,.22)),'Habilidades'),
 'selo-habilidades-gerais':icone(traco('M3 11V7L7 3H17L21 7V11M3 13V17L7 21H17L21 17V13',1.8)+tinta(estrela(12,12,7,7,.24)),'Habilidades gerais'),
 'selo-habilidades-esquadrao':icone(tinta(estrela(12,7,5,6)+estrela(6,13,4,5)+estrela(18,13,4,5))+traco('M3 18L12 22L21 18',1.8),'Habilidades de esquadrão')
}
function textura(){
  const luz='#3F3447', sombra='#140F19'
  const chapa=tinta('M0 0H468V43H0Z',cores.tarja)+tinta('M0 4H468V7H0ZM0 37H468V41H0Z',sombra)
  const sulcos=traco('M0 8H119L132 21H235L249 7H337L366 36H450L452 34H468M0 34H167L173 28H255L266 17H318L337 36H356M468 8H431L422 17H390',1,luz)
  const friso=traco('M0 21H98L114 37H233M468 21H458L451 28H381L357 4H285',3,sombra)
  const dentes=seq(8,i=>tinta(`M${286+6*i} 23h4l9 9h-4Z`,luz))
  const pinos=seq(3,i=>grupo(`translate(${[102,272,437][i]} 22)`,tinta(chanfro(-6,-6,12,12,3),sombra)+traco('M-3 3L3 -3',2,luz)))
  return svg(468,43,'',chapa+sulcos+friso+dentes+pinos)
}

// Catálogo. Medidas em altura, exceto cartas e faixas, que a prancha identifica.
function catalogo(){
  const lista=[]
  let familia
  const add=(id,xml,medidas,ampliado,eixo='altura')=>lista.push({familia,id,xml,medidas,ampliado,eixo})
  familia='Ações'
  const tamanhos=[[18],[18],[18],[18,24],[24],[24],[16],[16],[17],[19],[16],[16],[16],[17],[17,18],[17],[16],[17,24]]
  Object.entries(acoes).forEach(([id,x],i)=>add('ico-'+id,x,[15,...tamanhos[i]],60))
  for(const estado of ['salvo','salvando','falhou'])add('salvar'+(estado==='salvo'?'':'--'+estado),salvar({estado}),[15,16],60)
  add('char-visto',acoes.confirmado,[13,15,17],60)
  familia='Navegação'
  for(const [id,x] of Object.entries(abas))add(id,x,id==='ico-dados'?[16,18,19]:[16,19],60)
  for(const faces of Object.keys(dados).map(Number)){
    add('ico-dados--d'+faces,dado({faces}),[16,19],60)
    add('ico-dados--d'+faces+'-selecionado',dado({faces,selecionado:true,valor:faces}),[16,19,32],60)
  }
  familia='Lateral'
  for(const [id,x] of Object.entries(lateral))add(id,x,[19,22],60)
  familia='Recursos'
  for(const tipo of ['pv','pe']){
    const id='recurso-'+tipo
    for(const [s,atual] of [['',10],['--meio',5],[tipo==='pv'?'--critico':'--vazio',0]]){
      add(id+s,recurso({tipo,atual}),[46,75],112)
      add(id+'--20'+s,recurso({tipo,atual,variante:20}),[17,20],60)
    }
  }
  for(const atual of [0,6,12])add('trilha-sobrecarga'+(atual===0?'--vazia':atual>10?'--excedida':''),sobrecarga({atual}),[19,29],37)
  familia='Atributos e naipes'
  for(const t of [...Object.keys(nomes),...titulos])add('rotulo-'+t.toLowerCase(),rotulo(t),nomes[t]?[23,30]:[23,25],65)
  familia='Cartas'
  for(const naipe of Object.keys(naipes)){
    add('naipe-'+naipe,carta({naipe}),[70,85],142,'largura')
    add('naipe-'+naipe+'--contorno',carta({naipe,conhecida:false,tamanho:70}),[70,85],142,'largura')
    add('simbolo-'+naipe,simbolo(naipe),[12,24],60)
  }
  familia='Selos e controles'
  for(const [id,x] of Object.entries(selos))add(id,x,[20,id==='selo-habilidades'?32:24],64)
  for(const grau of [0,1,2])add('marcador-pericia'+(grau?'--grau-'+grau:''),pericia({grau}),[19,20],56,'largura')
  for(const aberto of [false,true])add('nativo-details-marcador'+(aberto?'--aberto':''),detalhes({aberto}),[12,16],52)
  add('nativo-select-seta',icone(tinta('M2 6H8L12 10L16 6H22L12 17Z')),[12,16],52)
  for(const marcado of [false,true])for(const desabilitado of [false,true])
    add('nativo-checkbox'+(marcado?'--marcado':'')+(desabilitado?'--desabilitado':''),checkbox({marcado,desabilitado}),[16,19],60)
  familia='Marca e aplicação'
  add('marca-emblema-roda',roda(),[74,88,126,154,230],290)
  add('marca-emblema-roda--pontos',roda({valores:[2,1,0,1,2,1]}),[74,126],242)
  for(const variante of ['principal','maskable','monocromatico','apple-touch'])
    add('pwa-icone-app'+(variante==='principal'?'':'--'+variante),app({variante}),variante==='apple-touch'?[90,180]:[48,92,192,512],560)
  add('pwa-favicon-ico',app({variante:'favicon'}),[16,32],96)
  familia='Trilho'
  add('textura-trilho-metal',textura(),[10,18,52],86)
  return lista
}

return {salvar,acoes,abas,lateral,selos,recurso,rotulo,simbolo,carta,dado,pericia,sobrecarga}})()
