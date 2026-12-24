/** Traço do selo. Serve ao canvas da textura e ao SVG da alternativa plana. */
export type Traco={
  d:string
  /** 0 pinta por dentro em vez de riscar. */
  largura:number
  /** De 0 a 1, a hierarquia do desenho. */
  tom:number
  /** Posição, giro em graus e escala. */
  em?:[x:number,y:number,giro:number,escala:number]
  /** Ponto do desenho que vai para a posição. Sem ele, é a origem. */
  centro?:[number,number]
}

// A escrita do jogo troca letra por letra. São 13 traços de compasso e régua, e a posição do nó separa cada par.
// Arcos abertos e retas curtas, para não lembrar runa, hebraico nem árabe.
const LETRAS:[string,[number,number],[number,number]][]=[
  ['M18 6.5A8 8 0 1 0 18 17.5M12 12H21',[12,7.5],[12,16.5]],
  ['M4 9A8 8 0 0 0 20 9M4 4H14',[20,4],[12,11]],
  ['M5 20A15 15 0 0 1 20 5M12 20A8 8 0 0 1 20 12',[19,19],[6,6]],
  ['M12 4A8 8 0 1 1 4 12M4 4L12 12',[17,7],[12,16]],
  ['M5 5V20M5 5A15 15 0 0 1 20 20',[11,14],[18,6]],
  ['M3 11A4.5 4.5 0 0 1 12 11A4.5 4.5 0 0 0 21 11M6 20H18',[18,5],[7.5,15]],
  ['M11 4A9 9 0 0 0 11 20M16 4V20',[11,12],[21,12]],
  ['M20 12A8 8 0 1 1 12 4M12 9A3 3 0 1 0 15 12',[19,5],[12,12]],
  ['M4 19L11 5A10 10 0 0 1 20 19',[12,17],[4,8]],
  ['M19 4A11 11 0 0 0 5 14M19 10A10 10 0 0 1 8 20',[12,12],[5,5]],
  ['M6 4V13A6 6 0 0 0 18 13V10',[18,4.5],[12,9]],
  ['M4 19A8 8 0 0 1 20 19M10 6H20',[4,6],[12,18]],
  ['M6 20V11A6 6 0 1 1 12 17',[17,20],[12,11]],
]
export const letras=(texto:string)=>[...texto.normalize('NFD').toLowerCase()].filter(c=>c>='a'&&c<='z')

/** Uma letra centrada em (x, y). `altura` é o corpo da letra. */
export function letra(c:string,x:number,y:number,giro:number,altura:number,tom:number):Traco[]{
  const i=c.charCodeAt(0)-97,[d,a,b]=LETRAS[(i>>1)%13],[nx,ny]=i%2?b:a,escala=altura/18
  const lugar={tom,em:[x,y,giro,escala],centro:[12,12]} satisfies Partial<Traco>
  return [{d,largura:1.9,...lugar},{d:`M${nx-1.9} ${ny}a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0Z`,largura:0,...lugar}]
}
