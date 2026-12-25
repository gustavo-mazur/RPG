import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {app} from '../packages/ui/src/icones/geometria.mjs'

const dest='apps/web/public'

// Ícones da PWA e do navegador, desenhados pelo mesmo gerador dos componentes.
// O librsvg não lê var(): as cores dos aspectos entram já resolvidas.
const desenho=op=>app(op).replace(/var\(--[\w-]+,(#[\da-fA-F]+)\)/g,'$1')
const png=op=>sharp(Buffer.from(desenho(op))).png().toBuffer()
for(const [arquivo,op] of Object.entries({
  'icon-192.png':{tamanho:192},
  'icon-512.png':{tamanho:512},
  'icon-maskable-512.png':{variante:'maskable'},
  'icon-mono-512.png':{variante:'monocromatico'},
  'apple-touch-icon.png':{variante:'apple-touch'}
})) writeFileSync(dest+'/'+arquivo,await png(op))
writeFileSync(dest+'/favicon.svg',desenho({variante:'favicon'}))
// favicon.ico para quem pede o caminho padrão: um único PNG de 32 px no contêiner ICO.
const imagem=await png({variante:'favicon'})
const cabecalho=Buffer.from([0,0,1,0,1,0, 32,32,0,0,1,0,32,0, 0,0,0,0, 22,0,0,0])
cabecalho.writeUInt32LE(imagem.length,14)
writeFileSync(dest+'/favicon.ico',Buffer.concat([cabecalho,imagem]))
