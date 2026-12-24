# Guia das telas novas (leia inteiro)

> **Regra do dono, 23/12/2026: trate estas telas como wireframes.** Siga as ideias, a posição dos componentes e o conteúdo de cada tela. Estilo, arte, componentes e ícones mudam todos: não copie cores, fontes, formas, molduras, cartões nem desenhos daqui. O site terá visual próprio, descrito em [Estilo de arte](../../design/estilo-de-arte.md). Onde este arquivo mandar seguir o estilo do protótipo ou usar os ícones dele, vale esta regra. O código daqui também não serve de base: as telas são feitas de novo em `apps/web` e `packages/ui`, em componentes separados.

Protótipo descartável em HTML estático. O foco é **layout, design e estilo**. Os dados são de exemplo.

## O que o dono já aprovou e corrigiu
- Tudo cabe em **1919 × 909 sem rolar a página**. Lista longa rola dentro do próprio bloco. Em 1440 e 1100 pode rolar na vertical; em 390 vira uma coluna, com alvos de toque de 44 px. Nunca há rolagem lateral.
- **Cada tipo de informação tem componente, forma e cor próprios.** Ele recusou fileiras de etiquetas iguais, listas de texto e um bloco único para tudo.
- Sem espaço em branco sobrando e sem esconder coisas em abas internas. O conteúdo ocupa a largura toda.
- Vaga vazia é tracejada, com "+" e um convite para agir. Escolha entre muitas opções abre um popup que explica cada uma.
- **Não use nenhuma skill de design** (frontend-design, impeccable, ui-ux-pro-max). Siga as telas aprovadas.
- Texto em português do Brasil, frase normal, curto. Não junte informações com "·" nem com travessão, não use CAIXA ALTA em rótulos nem frase decorativa.

## Estilo
Veja antes de desenhar, com Read, as fotos em `C:/Users/Windows 11/AppData/Local/Temp/ref/`: `mestre`, `essencia`, `mochila`, `perfil`, `jogar` (.png). A tela nova tem que parecer do mesmo produto.
- Fundo noite (`--noite`, `--noite-2`, `--noite-3`), topo `--tinta`. Peças em papel (`--papel-claro`, `--papel-lilas`), destaque ameixa (`--ameixa`), lilás (`--lilas`), amarelo só para seleção e alerta (`--sinal`), laranja `--alerta`. Cores de aspecto (`--defesa`, `--introspeccao`, `--criacao`, `--manipulacao`...) são para personagens e tipos. Tokens em `../design/tokens.css` e no começo de `prototipos.css`.
- Títulos na fonte gótica (`var(--fonte-rotulo)`, peso 400), 40 a 50 px no título da tela, 20 a 28 px nos blocos. Texto comum de 13 a 16 px, mínimo 12.
- Cantos retos, recorte `clip-path:var(--recorte)` no botão principal, blocos de cor chapada, sem sombra difusa, sem degradê, sem cantos arredondados (só cartas têm).
- Retratos grandes: `desenho(cor)` com cor de 0 a 3 desenha o encapuzado de exemplo. Barras de PV, PE e Sobrecarga como em `barraG` de `mestre.js`.
- Classes prontas: `.btn`, `.btn.forte`, `.lk`, `.pm` (ícone quadrado), `.linha`, `.dica`, `.oculto`. Ícones só por `ic('nome',tamanho)`, com nome existente em `icones.js` (nome errado quebra a tela).

## Como funciona
Seus arquivos, e só eles: `telas/<nome>.js`, `telas/<nome>.css`, `testes/tela-<nome>.cjs`. **Não edite nenhum outro arquivo**; se a base precisar mudar, diga no relatório final. Outros agentes trabalham ao mesmo tempo nas outras telas.

```js
(()=>{ // tudo dentro da função, para não colidir com nomes globais
 const D={}                                    // estado da tela
 TELAS.nome={area:'campanhas',                 // área marcada no topo: 'personagens' ou 'campanhas'
  semTopo:false,                               // true tira a barra da conta
  situacoes:[['tudo','Tudo certo'],['vazia','Sem nada']], // seletor da barra amarela, a primeira é a normal
  poe(k){},                                    // muda os dados ao trocar a situação; sitT() dá a atual
  html:()=>`...`}
 Object.assign(FAZ,{'nome-abre'(param){}})      // data-do="nome-abre:param", criado com bt(acao,html,classe,atributos)
 DIGITA.nome=(campo,valor)=>{}                 // data-in="nome.campo": redesenha a cada letra, mantém foco e cursor
 ENVIA['nome-form']=(formData,form)=>{}        // <form data-form="nome-form">
 pops['nome-x']=p=>['Título','html']           // abre com S.pop={t:'nome-x'}, fecha com data-do="fecha"
})()
```
- Prefixe com o nome da tela as ações, classes CSS e popups. CSS sempre sob `.tela-<nome>`. O popup nasce embaixo à esquerda: posicione o seu com `.tela-<nome> .pop.pop-<nome>-x{left:50%;transform:translateX(-50%);top:90px;bottom:auto;width:...}`.
- Cada clique refaz a tela inteira. A ação pode devolver um seletor, que recebe o foco. `data-rola="nome-x"` guarda a rolagem do bloco.
- Confirmar em dois cliques: ação começando com `tira-` e `S.certo` (exemplos em `mestre.js`). Nada de `alert` ou `confirm`.
- Todo texto digitado ou de dados passa por `esc0()`. Campos com rótulo; botão só de ícone com `aria-label`; erro com `role="alert"`.
- Navegar: `tela:personagens`, `tela:criacao`, `tela:campanhas`, `tela:convite`, `tela:campanha`, `tela:compartilhar`, `tela:entrada`, `tela:avisos`, `abre-ficha`, `ver:m` (painel do mestre), `le-link` (ficha aberta por link).
- `conta.js` traz `CONTA`, `FICHAS` e `CAMPS`, usados por várias telas. Leia; se precisar alterar em exemplo, copie para o seu estado.
- Endereço: `index.html?tela=<nome>&sit=<situação>`.

## O que cobrir
Todas as funções da tela no `inventario.md` (linhas no seu pedido), com os textos de lá, e os estados de carregando, vazio e erro como situações. O código real fica na branch: `git show campanha-e-perfil:apps/web/app/<arquivo>`. O inventário diz o que existe; o layout é seu. Não invente função nova; se achar que falta alguma, diga no relatório.

## Teste
`testes/tela-<nome>.cjs`:
```js
require('./_tela.cjs')('nome',async({p,w,ok,E,c,foto,mede,sit})=>{
 await mede('normal');await foto('normal')
 await sit('vazia');await mede('vazia');await foto('vazia')
 await c('[data-do="nome-abre:x"]');ok(await p.locator('.pop').isVisible(),'abre popup')
})
```
Rode com `node testes/tela-<nome>.cjs` (até 1 min). Ele abre 1919, 1440, 1100 e 390. Procure `FALHA`, `ERRO` ou `PAROU`. Fotos em `C:/Users/Windows 11/AppData/Local/Temp/fotos/<nome>-<foto>-<largura>.png`: **olhe com Read** as de 1919 e 390 de cada situação e corrija o que estiver feio, vazio, apertado ou cortado, mesmo com o teste verde. Só o seu teste; não rode os outros. Não abra navegador visível.

## Proibido
Commit, push, stash, mexer no código do site ou em `C:\Users\Windows 11\Documents\RPG`, instalar pacotes, criar subagentes, apagar arquivos que não são seus. Temporários só em `C:/Users/Windows 11/AppData/Local/Temp/tela-<nome>/`.

## Relatório final
Em português, até 15 linhas: o que a tela tem, resultado do teste, funções do inventário que ficaram de fora e o que precisa mudar na base.
