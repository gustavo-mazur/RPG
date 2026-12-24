// Redução e recorte no aparelho: a API só aceita JPEG dentro destes limites.
export type Crop = { x: number; y: number; zoom: number } // x e y de 0 a 1; zoom de 1 a 4

const unreadable='Não foi possível abrir esta imagem. Use JPG, PNG ou WebP.'
async function open(source:Blob){
  try{return await createImageBitmap(source)}catch{throw new Error(unreadable)}
}

/** Desenha um trecho da imagem sobre fundo branco e baixa a qualidade até caber. */
async function jpeg(image:ImageBitmap,from:[number,number,number,number],width:number,height:number,limit:number){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const context=canvas.getContext('2d')!
  context.fillStyle='#fff'
  context.fillRect(0,0,width,height)
  context.imageSmoothingQuality='high'
  context.drawImage(image,...from,0,0,width,height)
  for(const quality of [.85,.75,.65,.55,.45]){
    const blob=await new Promise<Blob|null>(done=>canvas.toBlob(done,'image/jpeg',quality))
    if(blob&&blob.size<=limit)return blob
  }
}

/** JPEG com o lado maior até 1280 px (960 se preciso) e até 500 KB. */
export async function reduce(file:File):Promise<Blob>{
  const image=await open(file)
  try{
    for(const side of [1280,960]){
      const scale=Math.min(1,side/Math.max(image.width,image.height))
      const blob=await jpeg(image,[0,0,image.width,image.height],
        Math.max(1,Math.round(image.width*scale)),Math.max(1,Math.round(image.height*scale)),500_000)
      if(blob)return blob
    }
    throw new Error('Não foi possível reduzir esta imagem. Escolha outra.')
  }finally{image.close()}
}

/** O quadrado do enquadramento, em pixels da imagem. */
export function square(width:number,height:number,{x,y,zoom}:Crop){
  const side=Math.min(width,height)/zoom
  return {side,left:(width-side)*x,top:(height-side)*y}
}

/** JPEG 320×320, até 80 KB. */
export async function cropThumb(source:Blob,crop:Crop):Promise<Blob>{
  const image=await open(source)
  try{
    const {side,left,top}=square(image.width,image.height,crop)
    const blob=await jpeg(image,[left,top,side,side],320,320,80_000)
    if(!blob)throw new Error('Não foi possível reduzir esta imagem. Escolha outra.')
    return blob
  }finally{image.close()}
}
