// Conferência visual dos ícones, fora do site: `pnpm icones:conferir`.
// Grava em tmp/icones-conferencia uma página com o catálogo e os níveis de PV/PE, e fotografa
// essa página e as galerias de docs. Precisa do Chromium do Playwright.
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from '@playwright/test'
import {catalogo,pe,pv} from '../packages/ui/src/icones/geometria.mjs'

const raiz=new URL('..',import.meta.url)
const saida=new URL('tmp/icones-conferencia/',raiz)
mkdirSync(saida,{recursive:true})

const comAltura=(xml,h,eixo='height')=>xml.replace('<svg ',`<svg style="${eixo==='largura'?'width':'height'}:${h}px" `).replace(/ width="\d+" height="\d+"/,'')
const grupos=Object.groupBy(catalogo(),x=>x.familia)
const niveis=[0,1,10,25,40,50,60,70,75,80,90,100]
const linha=(desenho,variante,h)=>`<div class="linha"><b>${desenho.name} ${variante} · ${h}px</b>${niveis.map(atual=>
  `<figure>${comAltura(desenho({atual,maximo:100,variante}),h)}<figcaption>${atual}</figcaption></figure>`).join('')}</div>`
const html=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Conferência dos ícones</title>
<style>body{margin:16px;background:#fbf9f6;color:#17141a;font:11px Arial}h2{margin:14px 0 4px}
.linha{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin:6px 0}figure{margin:0;text-align:center}
svg{display:block;margin:auto}.escuro{background:#211c26;color:#fbf9f6;padding:8px}</style>
<h2>PV e PE por nível</h2>${linha(pv,32,75)}${linha(pv,32,46)}<div class="escuro">${linha(pv,32,46)}</div>${linha(pv,20,17)}${linha(pe,32,46)}${linha(pe,20,17)}
${Object.entries(grupos).map(([familia,itens])=>`<h2>${familia}</h2><div class="linha">${itens.map(x=>
  `<figure>${x.medidas.slice(0,3).map(m=>comAltura(x.xml,Math.min(m,200),x.eixo)).join('')}<figcaption>${x.id}</figcaption></figure>`).join('')}</div>`).join('')}
</html>`
writeFileSync(new URL('index.html',saida),html)

const navegador=await chromium.launch()
const pagina=await navegador.newPage({viewport:{width:1100,height:900}})
const erros=[]
pagina.on('pageerror',e=>erros.push(e.message))
pagina.on('requestfailed',r=>erros.push('falhou '+r.url()))
const foto=async(url,nome,opcoes={})=>{
  await pagina.goto(url.href)
  await pagina.screenshot({path:fileURLToPath(new URL(nome,saida)),fullPage:true,...opcoes})
}
await foto(new URL('index.html',saida),'catalogo.png')
const galeria=nome=>new URL('docs/ficha-digital/design/'+nome,raiz)
await foto(galeria('componentes.html'),'galeria.png')
await foto(galeria('index.html'),'previa.png')
await pagina.emulateMedia({forcedColors:'active',colorScheme:'dark'})
await foto(galeria('componentes.html'),'galeria-cores-forcadas.png')
await navegador.close()
console.log('Capturas em '+fileURLToPath(saida))
if(erros.length){console.error(erros.join('\n'));process.exitCode=1}
