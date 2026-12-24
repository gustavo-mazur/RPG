# Amostras de estilo da tela Jogar

Três direções da [pesquisa de estilo](../pesquisa-estilo.md), para o dono escolher uma. São descartáveis: não são o código do site. Abra [A](a.html), [B](b.html) ou [C](c.html) no Chrome, em tela cheia. Medida de referência: 1919 × 909. Celular ficou fora.

- `posicao.css` guarda só a posição, que segue o wireframe. `a.css`, `b.css` e `c.css` guardam o estilo.
- `src/escrita.js` tem a escrita ritual própria, os glifos, o círculo e os ícones. Os naipes são os atuais do projeto.
- `src/tela.js` é a tela comum, `src/cena.js` é o canvas 3D, e `src/a.js`, `b.js` e `c.js` são as peças de cada direção.
- `pronto/` é gerado com esbuild 0.28 e three 0.187: `esbuild src/a.js src/b.js src/c.js --bundle --minify --format=iife --outdir=pronto --legal-comments=eof`. Nenhum dos dois está nas dependências do projeto.

O retrato e os textos das cartas são exemplos. Os botões do topo, Usar, Nova rodada e a busca não funcionam aqui.
