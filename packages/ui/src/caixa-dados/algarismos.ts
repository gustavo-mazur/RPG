export type P=[x:number,y:number]

// Desenho próprio da ficha: hastes grossas, cantos cortados a 45° e terminais retos, como letra estampada por máquina.
// Cada algarismo é uma lista de polígonos, o primeiro por fora e os outros vazados, no sentido contrário. O topo é y=0 e a base é y=100.
// O 6 tem gancho reto em cima e o 9 termina em diagonal: um não vira o outro de ponta-cabeça.
const FORMAS:{largura:number,contornos:string[],furos:P[]}[]=[
  {largura:56,contornos:['10,0 46,0 56,10 56,90 46,100 10,100 0,90 0,10','23,18 19,22 19,82 33,82 37,78 37,18'],furos:[[46.5,12],[9.5,88]]},
  {largura:37,contornos:['13,0 37,0 37,92 29,100 17,100 17,25 0,25 0,13'],furos:[[27,11],[27,88]]},
  {largura:56,contornos:['8,0 46,0 56,10 56,47 45,58 26,58 19,65 19,82 56,82 56,100 0,100 0,57 16,41 37,41 37,18 19,18 19,30 0,30 0,8'],furos:[[9.5,20],[47,91]]},
  {largura:56,contornos:['0,0 46,0 56,10 56,41 48,50 56,59 56,90 46,100 8,100 0,92 0,82 37,82 37,59 13,59 13,41 37,41 37,18 0,18'],furos:[[9,9],[46.5,88]]},
  {largura:62,contornos:['22,0 43,0 22,57 34,57 34,33 53,33 53,57 62,57 62,74 53,74 53,100 34,100 34,74 0,74 0,60'],furos:[[43.5,43],[43.5,90]]},
  {largura:56,contornos:['0,0 54,0 54,18 19,18 19,38 46,38 56,48 56,90 46,100 8,100 0,92 0,73 19,73 19,82 37,82 37,56 0,56'],furos:[[45,9],[9.5,85]]},
  {largura:56,contornos:['15,0 52,0 52,18 25,18 19,24 19,39 46,39 56,49 56,90 46,100 10,100 0,90 0,15','19,57 19,82 37,82 37,57'],furos:[[43,9],[9.5,88]]},
  {largura:56,contornos:['0,0 56,0 56,22 31,100 10,100 35,18 19,18 19,30 0,30'],furos:[[9.5,20],[24,88]]},
  {largura:56,contornos:['10,0 46,0 56,10 56,41 48,50 56,59 56,90 46,100 10,100 0,90 0,59 8,50 0,41 0,10','19,18 19,41 37,41 37,18','19,59 19,82 37,82 37,59'],furos:[[46.5,12],[9.5,88]]},
  {largura:56,contornos:['10,0 46,0 56,10 56,66 34,100 11,100 35,62 10,62 0,52 0,10','19,18 19,44 37,44 37,18'],furos:[[46.5,12],[27,91]]},
]
// Astrolábio: pontas de lança, hastes inclinadas e losangos vazados fora do eixo.
const RUNICOS:{largura:number,contornos:string[]}[]=[
  {largura:62,contornos:['36,0 62,22 55,73 23,100 0,77 6,24','33,19 21,32 16,71 25,81 40,65 46,29']},
  {largura:40,contornos:['0,27 36,0 30,78 40,86 8,100 15,80 20,29 2,40']},
  {largura:63,contornos:['1,21 36,0 62,17 59,39 19,80 47,77 63,66 55,94 0,100 4,73 43,32 44,24 34,17 0,37']},
  {largura:60,contornos:['2,7 60,0 54,25 35,45 56,56 52,78 21,100 0,79 22,82 37,70 38,63 12,50 39,19 8,26']},
  {largura:67,contornos:['24,9 43,0 18,56 37,53 41,33 58,19 53,50 67,46 62,63 51,65 47,91 27,100 34,68 0,74 2,58']},
  {largura:61,contornos:['9,8 61,0 51,19 23,22 20,40 39,34 58,52 53,79 20,100 0,80 22,82 38,70 41,57 34,51 2,60']},
  {largura:61,contornos:['56,0 48,17 22,34 19,48 40,36 61,53 55,80 24,100 0,79 7,26','17,65 16,73 26,82 41,71 44,59 37,54']},
  {largura:65,contornos:['0,6 65,0 58,19 29,76 32,87 5,100 23,57 13,59 19,46 29,44 42,18 13,23 4,35']},
  {largura:62,contornos:['34,0 62,16 56,36 41,47 57,63 51,83 21,100 0,79 4,60 19,48 5,33 9,14','33,16 21,24 30,39 43,29 45,22','28,57 17,67 16,74 24,83 39,74 40,68']},
  {largura:61,contornos:['32,0 61,18 55,57 24,96 3,100 34,59 20,64 0,45 5,18','31,17 19,27 17,39 24,47 42,39 44,25']},
]
const VAO=7
/** Barra do 6 e do 9, abaixo da base. */
const BARRA={vao:9,altura:10}

const ler=(formas:{largura:number,contornos:string[],furos?:P[]}[])=>formas.map(f=>({...f,furos:f.furos??[],contornos:f.contornos.map(c=>c.split(' ').map(p=>p.split(',').map(Number) as P))}))
const padrao=ler(FORMAS),runicos=ler(RUNICOS)
const caminho=(contornos:P[][])=>contornos.map(c=>'M'+c.map(p=>p.join(' ')).join('L')+'Z').join('')

/** Desenho de um número centrado na origem, com largura e altura. Cada parte tem o caminho pronto, os polígonos e os furos. */
export function algarismos(n:number,arcano=false){
  const lidos=arcano?runicos:padrao
  const digitos=[...String(n)].map(d=>lidos[+d]),largura=digitos.reduce((s,d)=>s+d.largura+VAO,-VAO)
  const sublinhado=n===6||n===9,altura=100+(sublinhado?BARRA.vao+BARRA.altura:0)
  let x=-largura/2
  const partes=digitos.map(({largura:l,contornos,furos})=>{
    const parte={d:caminho(contornos),contornos,furos,x,y:-altura/2}
    x+=l+VAO
    return parte
  })
  if(sublinhado){
    const y=100+BARRA.vao,contornos:P[][]=arcano?[[[0,y+7],[largura,y],[largura-10,y+10],[6,y+10]]]:[[[2,y],[largura-2,y],[largura-2,y+BARRA.altura],[2,y+BARRA.altura]]]
    partes.push({d:caminho(contornos),contornos,furos:[],x:-largura/2,y:-altura/2})
  }
  return {largura,altura,partes}
}
