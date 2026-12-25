# Identidade visual da ficha de A Convergência RPG

> **Identidade antiga.** As telas que a usavam saíram do site em 25/12/2026, e este documento fica como histórico. Os arquivos `desktop.css` e `layout.ts`, citados abaixo, não existem mais no código. O site segue o [estilo de arte Dossiê vivo](docs/ficha-digital/design/estilo-de-arte.md), aprovado pelo dono em 24/12/2026.

[Prévia de jogo](docs/ficha-digital/design/index.html) · [Galeria editável](docs/ficha-digital/design/componentes.html) · [Ficha de papel](Inserir%20um%20t%C3%ADtulo_20261218_114223_0000.pdf) · [Plano](docs/ficha-digital/plano.md)

Abra os HTMLs no navegador. Funcionam com arquivos locais. A prévia alterna entre Ficha, Combate e Essência e mostra como consultar fórmulas. Os valores de Luna Farias são exemplos fixos. A galeria permite digitar em campos de demonstração. Nada é salvo.

![Ficha, Combate e Essência em três telas de 390 pixels](docs/ficha-digital/design/previa.png)

## Direção visual aprovada

Aplicar a identidade da ficha na entrada, na seleção de personagens, na criação guiada e no modo de jogo. A prévia HTML é uma referência visual com valores fixos. Os controles abaixo fazem parte do plano do aplicativo.

- **Distribuição de atributos** — exibir botões de diminuir e aumentar, valor atual e saldo disponível. Mostrar imediatamente quais cálculos mudaram.
- **Roda de aspectos** — o toque seleciona um dos seis setores e abre a descrição, os controles de pontos e as habilidades disponíveis. O preenchimento de cada setor acompanha o valor investido. Oferecer a mesma interação pelos rótulos textuais, com o valor e o nome do aspecto.

A identidade vem das duas páginas originais. Preserve o papel claro, as tarjas escuras com cortes diagonais, a impressão lilás, os contornos finos e a combinação entre títulos góticos e valores de leitura rápida. Os ícones e desenhos são autorais (ver [Ícones](#ícones)); use os naipes, desenhos e cores com o mesmo significado em todas as telas, inclusive na criação de personagem.

No celular, a ordem de leitura da cena prevalece sobre a posição dos campos na folha A4. Na ficha de jogo, PV, PE e Sobrecarga vêm primeiro. Na criação, aproxime o saldo de pontos dos campos afetados pela escolha.

## Cores e tipografia

Os valores são aproximações digitais da impressão. A referência executável é [tokens.css](docs/ficha-digital/design/tokens.css).

| Função | Variáveis CSS | Aplicação |
| --- | --- | --- |
| Papel | `--papel` #F2EEEA, `--papel-claro` #FBF9F6, `--papel-lilas` #EEE9EF | Fundo, campos e grupos |
| Tinta | `--tinta` #17141A, `--tarja` #211C26 | Texto, molduras e cabeçalhos |
| Identidade | `--lilas` #B498BE, `--ameixa` #5E3869 | Listras, links, seleção e foco |
| Sobrecarga | `--sinal` #FFDC36, `--alerta` #F28A25 | Trilha, segmentos e faixa de atenção |
| Pendência crítica | `--erro` #8E2433 | Indicar o excesso ou problema junto de uma frase explicativa |

- **Siglas e títulos de naipe** — os seis nomes abreviados de atributo e os quatro títulos de naipe são letras autorais em vetor, com texto alternativo (`Rotulo`).
- **Títulos variáveis** — Pirata One em peso regular, carregada localmente por `--fonte-rotulo`. A substituição provisória da Zentras foi aprovada. Se a família completa for disponibilizada, rever a largura dos títulos na roda e em telas estreitas. [Origem da fonte](https://github.com/google/fonts/tree/main/ofl/pirataone) e [licença](docs/ficha-digital/design/fontes/OFL.txt).
- **Leitura e números** — Arial ou equivalente sem serifa. Nas tarjas, aplicar negrito. Em campos, usar 16 px ou mais, com algarismos tabulares. Manter fórmulas e descrições em texto selecionável.

## Padrões de composição

Carregue [tokens.css](docs/ficha-digital/design/tokens.css) e depois [componentes.css](docs/ficha-digital/design/componentes.css). [previa.css](docs/ficha-digital/design/previa.css) organiza a demonstração de jogo. A galeria traz exemplos de marcação de cada grupo.

| Elemento | Origem e uso |
| --- | --- |
| `.painel`, `.tarja`, `.miolo` | Cabeçalho recortado e conteúdo fluido. Use listras lilás nos grupos básicos, textura escura nos detalhes e listras de advertência na Sobrecarga. |
| `.campo`, `.caixa` | Campo pautado para nomes e textos. Caixa chanfrada para números. A edição usa controles nativos com rótulo. |
| `.recursos`, `.medidor` | Coração (PV) e raio (PE) autorais, cheios conforme atual e máximo. Com 0 PV o coração parte. O saldo atual vem antes do máximo. |
| `.sobrecarga`, trilha | Um segmento por ponto do limite, do amarelo (`--sinal`) ao laranja (`--alerta`). Sempre imprimir atual e limite. Ao ultrapassar, a trilha fica cheia e o excedente permanece legível em texto. |
| `.atributos`, `.aspectos` | Siglas autorais desenhadas em vetor. Na ficha, a roda é desenhada em código (`AspectWheel.tsx`): cada setor tem um anel por ponto possível no nível 1, todos iguais, e cada ponto preenche um anel inteiro. Combate vermelho e Defesa azul em cima. Adaptação turquesa e Criação violeta ao centro. Manipulação amarela e Introspecção laranja embaixo. Cada aspecto também tem nome e número. |
| `.pericia` | Nome, hexágonos dos dados e grau. O marcador antes do nome fica em contorno, meio ou cheio conforme o grau 0, 1 ou 2. Os dados exibidos na linha representam o treinamento. A composição de um teste inclui também o d20 e o atributo quando aplicável. |
| `.manifestacao`, `.pautas` | Campos sublinhados e listas da página 2. Dimensionar a altura segundo a descrição e as escolhas. |
| `.carta` | Espadas para Ataque, copas para Controle, paus para Efeitos e ouros para Utilidade. Usar o ás autoral e o título do naipe: cheio quando o naipe é conhecido, em contorno quando não é. |
| `.estatisticas`, `.lista` | Adaptações para defesa, armas, inventário e técnicas. Mostrar o nome do campo junto ao valor. |

## Comportamento no celular

- Espaçamentos de 4, 8, 12, 16 e 24 px. Margem lateral de 12 px na prévia. Alvos interativos de referência com 44 px de altura.
- Uma coluna na tela estreita. Na prévia, duas colunas a partir de 740 px. Evitar redução proporcional da folha. Em painéis muito estreitos, quebrar a grade de seis atributos em duas linhas.
- Distinguir seleção, foco e alerta por texto ou contorno além da cor. Usar controle nativo para campos e deixar instruções próximas dos erros.
- Um campo pendente mostra o dado que falta. Um ajuste manual identifica a origem e o motivo. Exibir o excesso de Sobrecarga sem apagar o valor real.
- Conferir a distribuição dos controles com jogadores no primeiro teste em tela estreita.

## Comportamento no computador

A partir de 1024 px de largura a ficha usa outro arranjo, com as mesmas regras, componentes e tokens. Até 1023 px, inclusive com zoom que reduz a largura útil, vale o arranjo do celular. A tela de entrada é a mesma nos dois.

| Largura | Arranjo |
| --- | --- |
| 1024 a 1279 px | Lateral fixa e conteúdo. A Mesa abre por cima, pelo botão da lateral ou ao iniciar uma ação, e fecha com Esc. |
| 1280 px ou mais | Lateral, conteúdo e Mesa lado a lado. **Fechar Mesa** a esconde e o conteúdo ocupa o espaço. |
| 1700 px ou mais | O conteúdo ganha uma terceira coluna onde couber. |

- **Lateral** · nome, PV, PE, Sobrecarga com − e +, Defesa e as sete seções: Resumo, Testes, Combate, Essência, Mochila, Perfil e Anotações. Na criação, as sete etapas com o que falta em cada uma.
- **Mesa** · rolagem, conjuração e uso de habilidade, rodada, condições, últimas ações com Desfazer e, abaixo delas, anotação rápida com as 3 notas mais recentes e **Ver todas**. Uma ação não confirmada continua ali ao trocar de seção ou redimensionar a janela.
- **Fechar Mesa** · a partir de 1280 px a escolha fica no aparelho, e o botão da lateral reabre a Mesa. Fechada, ela aparece só enquanto há uma ação, Compartilhar ou Histórico, sem mudar a escolha.
- **Edição** · um painel por vez, no próprio lugar. Com um rascunho aberto, os botões de recurso, rolagem e rodada ficam desabilitados, com o motivo escrito na lateral.
- **Atalhos** · 1 a 7 trocam de seção (1 a 6 na leitura, que não tem Anotações), `/` busca perícia e Esc fecha. Não disparam em campo de texto, com diálogo aberto ou com modificador pressionado. A caixa "Atalhos de teclado" desliga e a escolha fica no aparelho.
- **Leitura pelo mestre** · mesmo arranjo, no link e na campanha, com o Perfil, sem controles que alterem a ficha, sem histórico e sem anotações.
- **Mouse** · realce ao passar o ponteiro apenas onde existe ponteiro fino, foco sempre visível e sem animação com `prefers-reduced-motion`.

O CSS fica em `desktop.css`, separado do CSS do celular. A escolha entre os arranjos é feita em código (`layout.ts`), com um só em tela por vez. Os dois arranjos usam os mesmos ícones.

## Perfil, Anotações e campanha

- **Abas no celular** · as sete seções da ficha ficam na mesma navegação, com ícone e nome.
- **Imagem** · o Perfil mostra a imagem inteira. Os cartões da lista e da campanha usam um recorte quadrado, ajustado por arraste e zoom.
- **Campanhas** · a conta alterna entre Personagens e Campanhas. O painel do mestre usa um cartão por personagem, com o convite, os jogadores e as anotações do mestre abaixo.
- **Textos longos** · Perfil e anotações salvam sozinhos e escrevem a situação do salvamento junto do campo.

## Ícones

Todos os ícones e elementos gráficos são autorais. Nada vem de biblioteca de ícones nem de recortes do PDF. A geometria existe num só lugar, [geometria.mjs](packages/ui/src/icones/geometria.mjs); não redesenhe nem copie caminhos para outro arquivo.

| Onde | Como usar |
| --- | --- |
| Aplicativo | Componentes de [packages/ui/src/icones](packages/ui/src/icones/index.tsx): SVG inline em `currentColor`. São decorativos por padrão; passe `titulo` quando o desenho for o único portador da informação. Botão só com ícone continua nomeado pelo `aria-label`. |
| Galerias e CSS | `pnpm icones` grava [docs/ficha-digital/design/icones](docs/ficha-digital/design/icones/) e `icones.css`. Os testes falham se divergirem do gerador. |
| PWA e navegador | `pnpm assets` desenha os PNG, o favicon e o apple-touch-icon. |
| Conferência | `pnpm icones:conferir` fotografa o catálogo e as galerias em `tmp/icones-conferencia`. |

- **Tamanho** — PV e PE usam a grade 20 até 24 px. A roda perde os anéis abaixo de 48 px.
- **Lateral** — `ico-defesa` (escudo meio cheio) e `ico-sobrecarga` (medidor com zona de excesso). O escudo com espada fica só na aba Combate.
- **Trilha** — um desenho por tela, `TrilhaSobrecarga`, com um segmento por ponto do limite.
- **Carta** — cheia ou em contorno segundo "Naipe conhecido".
- **Perícia** — o marcador acompanha o grau.
- **d20 obrigatório** — com os dados na mesa, aparece mantido como os escolhidos, não é clicável e diz "sempre mantido".
- **PV** — na grade 32 a superfície do preenchimento é inclinada, para não se confundir com o batimento.
- **Controles** — [controles.css](docs/ficha-digital/design/controles.css) troca o desenho da caixa de marcação, da seta do select e do marcador de details sem substituir o controle nativo. Em cores forçadas valem os desenhos do navegador.

## Origem dos componentes

Campos, caixas, molduras, e as grades foram reconstruídos em HTML e CSS. A navegação, os ícones e os exemplos de estado são propostas para o meio digital. O PDF permanece intacto.
