# Amostras da mescla: Relicário com ficha militar

Três dosagens da direção Ordem e Lacre, da [pesquisa](../pesquisa-ficha-militar.md), para o grupo escolher. São descartáveis: não são o código do site. Abra [1](1.html), [2](2.html) ou [3](3.html) no Chrome, em tela cheia. Medida de referência: 1919 × 909. Celular e telas menores ficaram fora.

- `src/lacre.js`: a escrita do jogo e o Lacre. São 13 traços, e a posição do nó separa cada par de letras. O anel escreve o nome da manifestação.
- `src/pecas.js`: retrato, placa de defesa, vaga da insígnia, medidores e cartas.
- `src/tela.js`: a tela comum. `src/app.js` e `src/cena.js`: o canvas 3D.
- `estilo.css`: o que vale para todas primeiro, depois um bloco por dosagem. A posição vem de `../amostras/posicao.css`.
- `pronto.js` é gerado com esbuild 0.28 e three 0.187, que não estão nas dependências do projeto: `esbuild src/app.js --bundle --minify --format=iife --loader:.woff2=dataurl --outfile=pronto.js --legal-comments=eof`.

O retrato, os textos das cartas e a Sobrecarga em 2 são exemplos. Os dados 3D são provisórios: modelagem e física ficam para uma fase própria. Falta conferir os sinais na base da ADL antes de aprovar a escrita.
