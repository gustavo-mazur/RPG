import {cpSync,readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'

const src='docs/ficha-digital/design'
const dest='apps/web/public'
for(const dir of ['assets','rotulos','fontes']) cpSync(src+'/'+dir,dest+'/design/'+dir,{recursive:true})
const css=['tokens','componentes'].map(name=>readFileSync(src+'/'+name+'.css','utf8')
  .split('/* Galeria de demonstração')[0].replaceAll('url("','url("/design/')).join('\n')
writeFileSync('apps/web/app/design.css',css)

for(const size of [192,512]){
  const side=Math.round(size*.86)
  const wheel=await sharp(src+'/assets/roda.png').resize(side,side).png().toBuffer()
  await sharp({create:{width:size,height:size,channels:3,background:'#211c26'}})
    .composite([{input:wheel,gravity:'centre'}]).png().toFile(dest+'/icon-'+size+'.png')
}
