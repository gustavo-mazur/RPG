# Estilo de arte da ficha: Dossiê vivo

**Fonte da verdade:** [página de componentes da Tela A](componentes-tela-a/index.html), aprovada pelo dono em 24/12/2026. Todas as páginas do site seguem este estilo. Este texto explica como as imagens são feitas, para criar peças novas sem fugir delas. Se o texto e as imagens discordarem, valem as imagens, salvo nos [erros conhecidos](#erros-das-imagens-que-não-se-copiam).

[Cuidados por componente](componentes-tela-a/README.md) · [Animação](guia-animejs.md) · [Caixa de dados](caixa-dados/index.html) · [Posição e conteúdo das telas](../prototipos/HANDOFF.md)

**Como ler:** medidas marcadas com ≈ foram tiradas das imagens, que têm 1536 × 1024. O valor exato para o código está nos tokens, em `packages/ui/src/dossie/tokens.css`. O que for sugestão para páginas futuras está marcado como **Proposta**.

## 1. O estilo em um parágrafo

Ilustração de equipamento, desenhada como quadrinho técnico. Cada parte da tela é um **objeto físico** do ECEE: placa, gaveta, etiqueta, fusível, lacre, bilhete. Tem contorno preto grosso, cor chapada e espessura visível. O volume vem de faixas de cor com borda dura, nunca de sombra borrada. O suporte é claro e frio, o chassi é petróleo quase preto, o metal é cinza-azulado. A cor viva é pouca e sempre significa algo. A magia aparece como traço violeta, simples e calmo, dentro dessa máquina.

**Teste rápido:** a peça parece algo que dá para pegar, abrir ou apertar? Se parece um retângulo de site com borda, está errada.

## 2. As sete regras

1. **Contorno preto em tudo.** Grosso e contínuo por fora, fino por dentro.
2. **Volume desenhado.** Espessura escura embaixo, fio claro em cima, faixas chapadas no metal. Sem sombra difusa, brilho, vidro, textura ou degradê suave.
3. **Canto recortado a 45°.** Nenhum canto de peça grande é arredondado.
4. **Folha clara presa em chassi escuro.** Algo de metal prende, articula ou trava.
5. **Cada função tem sua silhueta e seu mecanismo.** Todas usam os mesmos materiais.
6. **O estado é um movimento da peça.** A cor só confirma. Escolhido fica escuro.
7. **Cor é significado.** Violeta é magia, amarelo é alerta, vermelho é vida e ataque, azul é esforço e reação.

## 3. Anatomia de uma peça

De trás para a frente. É a ordem de desenho:

| Camada | O que é | Medida nas imagens |
| --- | --- | --- |
| 1. Espessura | A mesma silhueta, deslocada para baixo, quase preta. Faz a peça ter peso | ≈ 12 a 20 px só embaixo. Nas laterais, ≈ 3 a 6 px |
| 2. Contorno externo | Linha quase preta em toda a volta | ≈ 2 a 3 px |
| 3. Chassi | Faixa petróleo entre o contorno e a folha. Em peça pequena some e fica só o contorno | ≈ 7 a 12 px |
| 4. Fio de luz | Linha clara no alto da folha e no alto do chassi, logo depois do contorno | ≈ 2 px |
| 5. Folha | Superfície clara e lisa, onde fica o texto | O resto |
| 6. Fio interno | Linha fina que repete o contorno por dentro e **para** perto de parafusos, títulos e metais | ≈ 1 px, afastada ≈ 10 px da borda |
| 7. Conteúdo | Ícone, divisória, título, texto | |
| 8. Metal | Dobradiça, trava, argola, parafuso. Fica por cima da borda e a interrompe | |

**Como montar sem errar:**

- A luz vem de cima. Toda peça tem a face de cima mais clara e a de baixo mais escura.
- O metal **atravessa** a borda da peça. Presilha solta no meio da folha parece adesivo.
- O fio interno interrompido é um detalhe forte do estilo. Uma linha fechada e perfeita em volta de tudo parece tabela.
- Peça encaixada em outra, como soquete de dado ou trilho, inverte a luz: borda escura em cima e fio claro embaixo.
- Peça clara sobre peça clara não precisa de chassi. Um contorno e a espessura bastam.

### Traços

| Traço | Uso |
| --- | --- |
| Grosso | Silhueta externa e borda de metal |
| Médio | Divisória vertical depois do ícone, linhas entre blocos |
| Fino | Fio interno, risco de campo, marcação de escala |
| Tracejado | Vaga vazia, linha de corte, costura da fita. Nunca é enfeite |
| Pontilhado de furos | Papel que se destaca |

Todos são retos, com ponta reta e cor cheia. Os traços curvos ficam para a [magia](#8-a-parte-arcana).

### Cantos

- **Corte simples:** 45°, de ≈ 10 px em botão a ≈ 40 px em placa grande. Os quatro cantos são iguais.
- **Corte com degrau:** entra, anda reto e volta. Usado em moldura de foto, aba de título e base do painel.
- **Mordida lateral:** pequeno recuo no meio da lateral, onde entra uma trava.
- **Redondo:** só em argola, parafuso, furo, botão giratório e selo.

## 4. Cores

Valores dos tokens. As folhas geradas variam um pouco entre si; use sempre o token.

| Papel | Token | Hex | Onde |
| --- | --- | --- | --- |
| Mesa | `--dv-mesa` | `#CDDCD0` | Fundo da página. Verde-acinzentado e frio |
| Folha | `--dv-folha` | `#EDEBDE` | Superfície das peças |
| Folha, luz e sombra | `--dv-folha-luz`, `--dv-folha-sombra` | `#FDFCF5`, `#CFCDBD` | Fio de cima e faixa de baixo |
| Tinta | `--dv-tinta` | `#05171A` | Contornos e texto. É um petróleo quase preto, e não preto puro |
| Tinta fraca | `--dv-tinta-fraca` | `#3B565C` | Texto secundário |
| Chassi | `--dv-chassi`, `-face`, `-aresta`, `-fundo` | `#07262A`, `#0F363B`, `#3F6568`, `#021316` | Peça escura e seus planos |
| Metal | `--dv-metal`, `-luz`, `-sombra` | `#B9C6C8`, `#E6ECEC`, `#869A9D` | Três tons, com borda entre eles |
| Trilho | `--dv-trilho`, `-luz`, `-sombra` | `#95ACAB`, `#CBD6D3`, `#638082` | Metal mais escuro, de barras e guias |

| Significado | Sobre folha | Sobre chassi | Só pode aparecer em |
| --- | --- | --- | --- |
| Vida e ataque | `#A83218` | `#FF7A5C` | PV, ataques |
| Esforço e reação | `#1F4DAB` | `#8FB4FF` | PE, reações |
| Magia | `#5E2282` | `#D9A6F0` | Essência, manifestação, selo, escrita ritual |
| Alerta | `#FFB84D` de fundo, `#8F4504` no texto | `#FFB84D` | Sobrecarga, pendência, condição, falta de recurso |
| Naipes | Cores atuais de cada naipe | Não usar | Cartas |

**Exceção: os dados 3D.** O conjunto padrão, Circuito, usa amarelo vivo e circuitos pretos gravados. Esse amarelo é exclusivo dos dados e fica em `packages/ui/src/caixa-dados/cores.ts`. O [Astrolábio Arcano](caixa-dados/index.html?conjunto=astrolabio&dados=4:4,6:3,8:7,10:10,12:12,20:20&tamanho=1) simula resina azul-violeta, gema rosa lapidada e aros de prata. Os chanfros recebem fios trançados e os vértices levam pequenas estrelas, exclusivas deste conjunto. Os aros e as faces ficam livres de inscrições decorativas. Os algarismos rúnicos têm hastes assimétricas e pontas oblíquas, com uma marca sob o 6 e o 9. Um halo azul destaca o número vencedor. [Prévia ampliada dos seis dados](caixa-dados/astrolabio.png). Use `<CaixaDeDados conjunto="astrolabio" />` para ativá-lo. Os dois conjuntos usam os mesmos seis sólidos, resultados e movimentos.

**Proporção.** Nas folhas, a peça é quase toda clara. A cor de significado ocupa, em geral, menos de 5% da imagem; só PV cheio, Sobrecarga e etiqueta de condição passam disso. Uma tela com cor em todo canto está fora do estilo.

**Contraste medido** pela fórmula da WCAG, truncado:

| Par | Valor | Pode |
| --- | --- | --- |
| Tinta sobre folha, mesa, metal, alerta | 15,33 / 12,88 / 10,46 / 10,67 | Tudo |
| Folha sobre chassi | 13,29 | Tudo |
| Tinta fraca sobre folha, mesa | 6,56 / 5,51 | Texto comum |
| Tinta fraca sobre metal | 4,48 | Só texto grande. No metal, usar Tinta |
| Vermelho, azul, violeta sobre folha | 5,59 / 6,47 / 8,65 | Texto comum |
| Vermelho, azul, violeta escuros sobre chassi | 2,37 / 2,05 / 1,53 | **Nada.** Trocar pela versão clara |
| Versões claras sobre chassi | 6,20 / 7,68 / 8,07 | Texto comum |
| Verde de Paus sobre folha | 4,41 | Naipe e número grande. O "PE" pequeno vai em Tinta |

## 5. Letras

| Papel | Fonte | Como aparece |
| --- | --- | --- |
| Nome, título, número, ação | Alumni Sans, peso 750 ou mais | Condensada, pesada e alta. O número é o maior elemento da peça |
| Texto | Atkinson Hyperlegible Next | Frases, descrições, efeitos |
| Rótulo de campo | B612 Mono | Pequeno, em cima do valor: "Alcance", "Tempo", "Patente" |
| Marca | Big Shoulders Stencil | Só em "ECEE" e em carimbo |

- **Hierarquia do medidor:** sigla média, número enorme, "de 17" pequeno. O olho acha o valor antes de ler.
- **Caixa das letras:** frase normal em tudo. Maiúsculas só no título das cartas, em "ECEE" e no carimbo. As imagens misturam os dois jeitos; esta é a regra para o site.
- **Algarismos tabulares** em todo valor que muda, para a peça não tremer.
- Mínimo de 12 px no rótulo e 14 px no texto corrido.
- Divisória vertical entre o ícone e o nome é marca do estilo. Repita em toda peça horizontal.

## 6. Metal e fixação

O metal é o que dá o "3D". Cada peça de metal tem **três a cinco faixas chapadas**, com borda nítida: fio quase branco no alto, tom médio largo, faixa escura embaixo e contorno preto em volta. Em cilindro, como fusível e pino da dobradiça, as faixas correm ao longo do eixo.

| Peça | Desenho | Serve para |
| --- | --- | --- |
| Parafuso | Círculo com contorno, meia-lua de luz e fenda inclinada | Fixar placa. Dois ou quatro, nos cantos |
| Furo | Círculo preto, com fio claro embaixo quando a folha é grossa | Folha arquivada, bilhete, carta usada |
| Dobradiça | Pino cilíndrico com duas garras e aba com "ECEE" | Placa que levanta |
| Argola | Meia-lua de metal com furo que mostra o fundo | Etiqueta que balança |
| Trava lateral | Retângulo com dois parafusos, meio para fora | Caixa de medidor, gaveta, botão principal |
| Presilha | Barra larga no topo | Crachá, ficha de conjuração |
| Trilho | Barra longa com cursor | Painel, busca, etapas |
| Contato | Três retângulos claros em fila | Marca de encaixe. No máximo um por peça |
| Ilhós com cordão | Anel metálico e corda trançada | Condição presa a alguém |

**Dose:** um tipo de fixação por peça, dois no máximo, e até quatro parafusos. O metal explica como a peça funciona. Se ela não abre, não prende e não desliza, o metal sobra.

## 7. Silhuetas e mecanismos

Cada função tem um objeto só dela. Não use a silhueta de uma função em outra.

| Função | Objeto | Repouso | Mouse em cima ou foco | Escolhido | Depois de usar |
| --- | --- | --- | --- | --- | --- |
| Navegar | Aba de arquivo | Escura, atrás da folha | Sobe | Clara, vira parte da folha | |
| Pessoa | Crachá com presilha | Foto, nome, campos | | | |
| Defesa | Placa de blindagem | Número grande | | | |
| Atributo | Plaqueta com clipe | Sinal, sigla, valor | Levanta e mostra o dado | | Rolete troca o número |
| Recurso | Caixa com travas laterais | Barra, fusíveis ou fita | | | Barra trinca, fusível queima, fita rasga |
| Manifestação | Bilhete com canhoto | Selo, nome, campos | Canhoto se destaca | Escuro, canhoto travado | Canhoto arrancado |
| Ataque | Placa octogonal com dobradiça | Silhueta vermelha | Levanta | Escura | Plaquinha com o resultado |
| Reação | Etiqueta em pé com argola | Silhueta azul | Balança | Escura | Plaquinha com o resultado |
| Rodada | Contador de roletes | Dois algarismos | | | O rolete gira |
| Condição | Etiqueta amarela com cordão | Nome, efeito, prazo | | | O cordão arrebenta |
| Habilidade | Folha com botão deslizante | Marca do aspecto, texto | O botão sai do trilho | | Furo na folha |
| Perícia | Gaveta de fichário | Faixa clara | Abre e mostra os dados | Escura, dados grandes | Resultado em placa clara |
| Carta | Carta espessa | Naipe e fundo do naipe | Levanta | Furo com fita violeta | Vira de costas |
| Conjurar | Ficha com cursor lateral | Etapas | | | Carimbo |
| Rolar dados | Caixa oval com selo | Selo aceso | | Selo recua | Dados parados |
| Agrupar | Painel com trilho e aba de título | Folha vazia | | | |
| Vaga | Contorno tracejado, no formato exato do que cabe ali | "+" e convite | Traço fica cheio | | |

### Botões

O principal é uma caixa de metal com fundo escuro e alça. O secundário é uma plaqueta clara com dois parafusos. O pequeno é a mesma plaqueta sem alça. Mais e menos são teclas quadradas de metal.

| Estado | O que muda |
| --- | --- |
| Normal | Espessura inteira |
| Mouse em cima | Sobe 2 px e o cursor de baixo desliza |
| Pressionado | Desce e a espessura some |
| Foco | Contorno extra, grosso, com um vão claro. Visível em qualquer fundo |
| Desligado | Perde contraste e espessura. O motivo aparece escrito por perto |

No toque não existe mouse em cima. Tudo o que ele revela também aparece ao escolher.

### Movimento

- Peça pesada: rápida no começo, assenta no fim, sem quicar. De 120 a 250 ms em geral.
- Só etiqueta com argola ou cordão balança.
- O que se abre mostra o que estava **atrás**, já desenhado.
- Nada se mexe em repouso. A informação aparece antes da animação.
- Com movimento reduzido, vai direto ao estado final.

## 8. A parte arcana

A magia é o contrário da máquina: curva, aberta e calma.

- **Traço:** curvo, de espessura única, com pontas redondas, um vão e nós. Nó vazado é passagem, nó cheio é peso ou fim.
- **Selo:** um anel partido em tantos arcos quanto o custo em PE, e dentro **um sinal de um a três traços**. Sem nada flutuando.
- **O sinal é da Essência do personagem**, e por isso é dado, não desenho fixo da tela.
- **Escrita do jogo:** sinais pequenos em faixa circular, com sentido (nome do personagem ou da manifestação). Texto normal sempre por perto.
- **Selo completo** só na caixa de dados. Nas outras peças, a versão simples.
- **Cor:** violeta escuro na folha, violeta claro no escuro. Sem brilho em volta.
- **Atributos** usam a mesma família, com desenhos bem diferentes entre si.

**Travas:** nada de runas nórdicas, raio, estrela de pontas, cruz dentro de círculo, forma de Y ou tridente, olho no selo, letra parecida com hebraico, símbolo de religião viva ou de grupo de ódio. O olho existe só como ícone de Introspecção e sinal de Ser.

### Cartas

A estrutura é igual em todas: índice com PE e naipe, título, naipe grande, texto. O **fundo muda pelo naipe** e conta o que ele representa. O traçado do naipe não muda e nada passa por cima dele.

| Naipe | Representa | Fundo |
| --- | --- | --- |
| Espadas | Ataque | Círculo cortado na diagonal, com marcas de lâmina |
| Copas | Controle | Fios esticados entre quatro âncoras |
| Paus | Efeitos | Ramos que terminam em ondas de tamanhos diferentes |
| Ouros | Utilidade | Mostrador com escala e ajuste deslizante |

## 9. Ícones, foto e ilustração

- **Ícone:** silhueta cheia, uma cor, com **um** corte interno. Formas grandes, cantos retos. Lê-se em 16 px. Grade única de 24.
- **Dados:** contornos bem diferentes para d4, d6, d8, d10, d12 e d20, com as arestas em corte.
- **Foto:** é a que o jogador escolher, sem filtro nem desenho por cima. A moldura em degrau dá o estilo. Sem foto, janela escura com o convite.
- **Objetos e lugares:** mesma técnica das peças, com contorno preto, três tons por material e fundo liso.
- Ícone nunca substitui o nome.

## 10. Como montar uma tela

- **A mesa é o fundo e as peças ficam sobre ela.** Áreas grandes usam o painel com trilho e aba.
- **Um tipo de peça por assunto.** Peças iguais ficam em fila ou grade, com o mesmo tamanho.
- **Uma peça escura por grupo.** Ela é a escolhida. Se tudo é escuro, nada está escolhido.
- **Três níveis:** um número ou nome grande, um bloco médio, detalhes pequenos.
- **Respiro:** ≈ 8 a 16 px entre peças irmãs e 24 px entre grupos. A espessura de baixo conta no espaço.
- **Cabe em 1919 × 909 sem rolar a página.** Lista longa rola dentro da própria peça.
- **Sem vazio sobrando:** as peças crescem para ocupar a área. Só estica o meio; cantos, parafusos e traços ficam do mesmo tamanho.
- Em peça pequena, tire detalhe nesta ordem: contato, fio interno, parafusos, chassi. **O contorno e a espessura nunca saem.**

## 11. Criar um componente novo

1. **Escreva a função** em uma frase. "Mostra quanto o personagem carrega."
2. **Procure na [tabela de silhuetas](#7-silhuetas-e-mecanismos).** Se já existe a função, use a peça.
3. **Escolha um objeto real** de quartel, arquivo, laboratório ou oficina que faça isso.
4. **Descubra o gesto dele:** abrir, encaixar, girar, rasgar, carimbar, deslizar. Esse é o estado de mouse em cima e de escolhido.
5. **Desenhe a silhueta em preto.** Ela precisa ser diferente das outras só pelo contorno.
6. **Aplique as camadas** da [anatomia](#3-anatomia-de-uma-peça), de trás para a frente.
7. **Ponha a cor de significado** em um lugar só, se houver significado.
8. **Desenhe todos os estados:** normal, mouse em cima, foco, pressionado, escolhido, usado, desligado, vazio.
9. **Teste** com texto longo, valor alto (nível 10), 390 px de largura e toque.
10. **Compare** lado a lado com três peças aprovadas. Se parecer mais simples ou de outro desenhista, refaça.

### Pedido para gerar a imagem no GPT

Anexe `00-tela-a.webp` e duas folhas parecidas com a peça. Troque o que está entre colchetes:

```text
Specimen sheet for ONE user interface component, to be rebuilt in SVG and CSS.
It must look drawn by the same artist as the attached approved images.

COMPONENT: [function in one sentence]. It is a physical object: [object],
and its mechanism is [gesture].
STATES, each drawn separately with a tiny caption: [list].
TEXT, in Brazilian Portuguese, exactly: [texts].

STYLE: technical comic illustration of equipment. Bold continuous near-black ink
outline #05171A, thin inner line that breaks near screws and titles. Hard-edged 3D:
dark thickness visible below, a light line on the top edge, metal in 3 to 5 flat bands.
45-degree notched corners. Porcelain sheet #EDEBDE on a petroleum chassis #07262A, metal
#B9C6C8, plain background #CDDCD0. Front view, flat fills, crisp edges.
Selected state is dark petroleum with light text.
Colour only by meaning: red #A83218 life and attack, blue #1F4DAB effort and reaction,
amber #FFB84D warning, violet #5E2282 or #D9A6F0 magic.
Heavy condensed grotesque for names and numbers, humanist sans for text, small
monospace for field labels, stencil only for ECEE.

DO NOT: soft shadows, gradients, glow, glass, texture, scratches, rounded cards,
neon, barcodes, invented codes, hazard stripes, runes, stars, crosses, lightning,
skulls, eagles. At most two kinds of metal part and four screws.
```

Confira texto, números, contas e sinais na imagem: o gerador erra.

## 12. Peças especiais das próximas páginas

As peças têm imagem em [Peças especiais das outras páginas](componentes-paginas/README.md), separadas por tela e com os cuidados de cada uma. **Aguardam aprovação do dono**; só codifique as aprovadas. Peça que já existe em `packages/ui/src/dossie`, como PV, PE e Sobrecarga, é reaproveitada e nunca redesenhada. A posição e o conteúdo vêm dos [wireframes](../prototipos/TELAS.md).

Os seis aspectos têm cor própria hoje. Aqui a cor já tem outro significado, então os aspectos precisam se distinguir pela **forma** primeiro. Falta o dono decidir se a cor deles continua.

## 13. O que tira a peça do estilo

| Sintoma | Correção |
| --- | --- |
| Parece site comum | Faltam espessura, contorno grosso ou mecanismo |
| Parece jogo de ficção científica genérico | Sobra metal ou recorte. Tire até ficar uma ideia só |
| Sombra cinza borrada | Trocar por faixa escura de borda dura |
| Tudo com a mesma moldura | Voltar à tabela de silhuetas |
| Parafuso em todo canto | No máximo quatro, e só se fixarem algo |
| Cor para enfeitar | Tirar. Destaque é tamanho, contraste e posição |
| Texto técnico inventado, código de barras, faixa de perigo | Tirar. Só dado real |
| Papel velho, mancha, sujeira | Tirar. O material é novo e limpo |
| Selo cheio de linhas | Voltar para anel e sinal de poucos traços |

## Erros das imagens que não se copiam

- Conjuração com uma carta a mais: o certo é DT 13 e PE 5 para 2.
- No mouse em cima da manifestação, o sinal do selo foi trocado. Ele não muda.
- O verso da carta parece um sorriso. Usar o sinal da Essência.
- Na folha de estados, algumas perícias têm dados errados. O número e o tipo vêm da regra.
- Vermelho e azul escuros sobre fundo escuro, em ataques e reações. Usar as versões claras.
- Na Tela A inteira, os selos, os medidores, as perícias, os ataques e as reações são de uma versão anterior. Valem as folhas próprias.
- Os botões redondos de mais e menos da folha 17 perdem para as teclas quadradas dos medidores.

## O que ainda não foi conferido

- As medidas vêm de imagens geradas, que variam alguns pixels entre peças. Servem de proporção.
- O contraste vale para cor chapada. Conferir de novo cada peça pronta.
- A comparação dos sinais com a base de símbolos de ódio da ADL continua pendente.
- As peças da seção 12 ainda não têm aprovação.
