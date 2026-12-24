# Passagem: protótipos aprovados, falta levar para o site

> **Regra do dono, 23/12/2026: trate estas telas como wireframes.** Siga as ideias, a posição dos componentes e o conteúdo de cada tela. Estilo, arte, componentes e ícones mudam todos: não copie cores, fontes, formas, molduras, cartões nem desenhos daqui. O site terá visual próprio, descrito em [Estilo de arte](../design/estilo-de-arte.md). Onde este arquivo mandar seguir o estilo do protótipo ou usar os ícones dele, vale esta regra. O código daqui também não serve de base: as telas são feitas de novo em `apps/web` e `packages/ui`, em componentes separados.

Escrito em 23/12/2026. Comece pelo [catálogo com fotos](TELAS.md) e pelas [decisões por tela](README.md). As funções estão no [inventário](inventario.md).

## Onde estamos

O dono do projeto quis repensar todo o layout da ficha "A Convergência". Havia espaço em branco demais e um componente só para tudo. O trabalho seguiu tela a tela, em protótipo descartável, e **ele aprovou todas as telas em 23/12/2026**.

Próximo passo, só quando ele pedir: implementar no site. Comece por [O que o site precisa](README.md#o-que-o-site-precisa). Backend e regras estão bons e só mudam onde essa lista diz. O código mais novo está na branch `campanha-e-perfil`, de outro agente; combine com ele antes de mexer nos mesmos arquivos. O que a revisão independente deixou para o site está em [Revisão independente](README.md#revisão-independente).

### O que ele já corrigiu

- **Tudo cabe na tela, sem rolar a página.** A medida é 1919 × 909, inclusive ao editar e no nível 10.
- **Nada de texto solto em bloco único.** Na Essência ele recusou 22 etiquetas iguais e depois uma lista de texto: "tem muita informação e tem que ter, porém tem que estar mais componentizado". Foi aprovado: cada tipo de informação com componente e cor próprios, e vagas vazias tracejadas com "+".
- **Escolher entre muitas opções acontece em um popup**, com a explicação de cada opção. Ele gostou desse formato.
- Sem espaço em branco sobrando e sem esconder coisas atrás de abas internas.
- As telas precisam aguentar a progressão (níveis 1, 5 e 10), mesmo sem regras prontas.
- **Nunca abrir nada no Edge.** Abrir no Chrome: `Start-Process 'C:\Program Files\Google\Chrome\Application\chrome.exe' '<url>'`.
- Responder em português do Brasil, simples e curto. Mostrar a tela, pedir aprovação e só então seguir para a próxima.
- O que falta preencher tem que saltar aos olhos: ele recusou a lista discreta da Criação e aprovou o painel amarelo.
- Não usar a skill frontend-design.

## Como o protótipo funciona

HTML estático, scripts clássicos, estado global `S`, `render()` completo.

- Clique: `data-do="acao:param"` chama `FAZ[acao](param)`. Se a ação devolver um seletor, ele recebe o foco.
- Campos: `data-in="x.y"`, tratados em `acoes.js`; `digita()` em `essencia.js` é um exemplo por tela.
- Popup: `S.pop={t:'nome'}` com `pops.nome=()=>[titulo, html]`. `data-rola` guarda a rolagem entre renders.
- `essencia.js` é o melhor modelo para a tela nova: um arquivo próprio, carregado em `index.html`, com o CSS no fim de `prototipos.css`.
- `niveis.js` troca os dados por nível e guarda cópias em `BASE`. Dado novo que muda por nível entra ali.
- Ícones: só os autorais de `icones.js`. O nome errado em `ic()` quebra a tela; o de confirmar é `confirmado`.
- Texto digitado passa por `esc0()`.
- Identidade: [DESIGN.md](../../../DESIGN.md) e `../design/tokens.css`. Não usar "·" para juntar textos.

## Testes

Em `testes/`, com Playwright, de 10 a 30 s cada. São nove, mais os das telas novas. Rode três por vez: todos juntos sobrecarregam o PC e dão "Timeout" falso. Procure `FALHA`, `ERRO` ou `PAROU`:

```bash
printf '%s\n' mestre moldura completo mochila perfil essencia jogar personagem niveis | xargs -P 3 -I{} bash -c 'node testes/{}.cjs > "$TMP/{}.txt" 2>&1'
grep -HE "FALHA|ERRO|PAROU" "$TMP"/{mestre,moldura,completo,mochila,perfil,essencia,jogar,personagem,niveis}.txt
```

As fotos vão para a pasta temporária, ou para a da variável `FOTOS`. Nas medidas, `y 0` em 1919 quer dizer sem rolagem. Olhar as fotos, não só os números. `jogar.cjs` testa a tecla `4` abrindo a Mochila.

Situação ao passar: todos passam sem falhas. Em telas menores que 1919 as páginas ainda rolam.

As telas novas têm testes próprios, que já se limitam a três navegadores por vez: `node testes/tela-<nome>.cjs`.

## Cuidados

- Os protótipos estão na branch `gustavo-mazur/repensar-layout-componentes`, enviada em 23/12/2026 e ainda fora da `main`. A pasta `.claude/` ficou fora do commit. Só fazer commit ou push se o dono pedir.
- A branch `campanha-e-perfil`, de outro agente, tem as regras mais novas. Ler com `git show campanha-e-perfil:<caminho>`. Não mexer em `C:\Users\Windows 11\Documents\RPG` (os testes só leem o Playwright de lá).
- Não usar `git stash` sem etiqueta: a pilha é compartilhada entre worktrees.
- As skills `threejs-*` foram instaladas para uso futuro. Não usar agora.

## Perguntas abertas para o dono

1. Quantas cartas o Nivaldo pode conhecer? A regra dá 2 e a ficha tem 4. A tela só avisa.
2. Quantos naipes cada personagem domina? O livro diz que depende do Ser, sem dar a conta.
