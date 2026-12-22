// Grava, a partir do gerador, os SVGs usados pelas galerias de docs e o CSS dos marcadores nativos.
// Rodar depois de mexer em packages/ui/src/icones/geometria.mjs: `pnpm icones`.
import {mkdirSync,rmSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {catalogo,checkbox,cores,detalhes,recurso,sobrecarga} from '../packages/ui/src/icones/geometria.mjs'

const design=new URL('../docs/ficha-digital/design/',import.meta.url)
const usados=/^(rotulo-|naipe-|selo-|recurso-p[ve]$|marcador-pericia|marca-emblema-roda$|textura-trilho-metal$)/

export function arquivos(){
  const lista=catalogo().filter(({id})=>usados.test(id)).map(({id,xml})=>[id+'.svg',xml+'\n'])
  // PV do exemplo das galerias (12 de 17).
  lista.push(['exemplo-pv.svg',recurso({atual:12,maximo:17})+'\n'])
  // Sobrecarga das galerias: 2 de 5 e 4 de 3.
  lista.push(['trilha-sobrecarga.svg',sobrecarga({atual:2,limite:5})+'\n'],['trilha-sobrecarga--excedida.svg',sobrecarga({atual:4,limite:3})+'\n'])
  return Object.fromEntries(lista)
}

// Desenho como imagem de CSS: cor fixa (não há currentColor em url()) e tamanho próprio.
const url=(xml,cor,w,h=w)=>`url("data:image/svg+xml,${encodeURIComponent(
  xml.replaceAll('currentColor',cor).replace('<svg ',`<svg width="${w}" height="${h}" `))}")`
const desabilitada='#5b525f'
const ameixa='#5e3869'
// Seta do select: o mesmo desenho de nativo-select-seta.
const seta=catalogo().find(x=>x.id==='nativo-select-seta').xml

export function folha(){
  const variaveis={
    'caixa':url(checkbox(),cores.tinta,19),
    'caixa-marcada':url(checkbox({marcado:true}),ameixa,19),
    'caixa-desabilitada':url(checkbox({desabilitado:true}),desabilitada,19),
    'caixa-marcada-desabilitada':url(checkbox({marcado:true,desabilitado:true}),desabilitada,19),
    'seta-select':url(seta,cores.tinta,12),
    'seta-select-desabilitada':url(seta,desabilitada,12),
    'details-fechado':url(detalhes(),ameixa,12),
    'details-aberto':url(detalhes({aberto:true}),cores.tinta,12)
  }
  return '/* Gerado por scripts/icones.mjs. Não editar à mão. */\n:root {\n'+
    Object.entries(variaveis).map(([k,v])=>`  --ico-${k}: ${v};`).join('\n')+'\n}\n'
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const pasta=new URL('icones/',design)
  rmSync(pasta,{recursive:true,force:true})
  mkdirSync(pasta,{recursive:true})
  for(const [nome,conteudo] of Object.entries(arquivos()))writeFileSync(new URL(nome,pasta),conteudo)
  writeFileSync(new URL('icones.css',design),folha())
  console.log(Object.keys(arquivos()).length+' SVGs e icones.css em '+fileURLToPath(design))
}
