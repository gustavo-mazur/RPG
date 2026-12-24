// Refaz as fotos de TELAS.md em 1919 × 909. Rode depois de mudar uma tela: node testes/fotos.cjs
const path=require('path')
const L={entrada:'tela=entrada',personagens:'tela=personagens',criacao:'tela=criacao&sit=quase','criacao-atributos':'tela=criacao&sit=pronta',campanhas:'tela=campanhas',convite:'tela=convite',campanha:'tela=campanha',compartilhar:'tela=compartilhar&sit=gerado','avisos-conexao':'tela=avisos&sit=semconexao','avisos-instalar':'tela=avisos&sit=instalar',jogar:'aba=jogar',personagem:'aba=personagem',essencia:'aba=essencia',mochila:'aba=mochila',perfil:'aba=perfil',anotacoes:'aba=anotacoes',mestre:'v=m',leitura:'aba=jogar&ler=1'}
require('./_tela.cjs')('entrada',async({p,w,B,ok})=>{if(w!==1919)return
 for(const [n,q] of Object.entries(L)){await p.goto(B+'?'+q);if(n==='criacao-atributos')await p.locator('.cr-prog button').nth(1).click();await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,'..','fotos',n+'.png')})}})
