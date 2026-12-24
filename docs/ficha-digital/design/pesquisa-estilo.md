# Pesquisa de estilo da ficha digital

[Passagem dos protótipos](../prototipos/HANDOFF.md) · [Identidade antiga](../../../DESIGN.md) · [Livro completo](../../../livro-completo.md)

Escrito em 23/12/2026, para o dono escolher a direção visual antes de qualquer componente ser feito.

**Como ler:** afirmação com link foi conferida na página ligada. O que vem marcado como **Proposta** é opinião ou sugestão minha. **Medido** é teste que fiz nesta pesquisa. O que não consegui confirmar está [no fim](#o-que-não-foi-confirmado).

## Recomendação

Seguir a direção **A, Relicário de alta tensão**: a ficha é uma bancada de contenção, feita de porcelana elétrica, esmalte e vidro, onde a Essência fica presa e pode ser usada.

- **Por que ela:** cada área vira um aparelho diferente, com personalidade própria, e todos usam a mesma escrita. É a direção em que o 3D tem função e a leitura continua fácil.
- **Símbolos:** um alfabeto autoral, desenhado para o jogo. Nada de runas nórdicas prontas.
- **Three.js:** um único canvas, com três usos: o núcleo da manifestação escolhida, o círculo de conjuração e os dados do teste. Todo o resto em HTML, SVG e CSS.
- **Primeiro passo:** desenhar oito glifos e testar em 16, 20 e 24 px. Se eles não funcionarem, a direção muda antes de custar caro.

## O que o jogo já oferece

As telas atuais são wireframes. Posição e conteúdo ficam. Estilo, arte, componentes e ícones são novos. Estes são os motivos que saem do próprio livro:

| Motivo | O que o livro diz | Uso visual (Proposta) |
| --- | --- | --- |
| Essência | É a expressão da existência da pessoa, e não "simplesmente uma fonte de energia" ([p. 36](../../../livro-completo.md#p-36)) | Cada personagem tem um selo só dele. A Essência nunca é um brilho genérico |
| Manifestação facetada | Técnica praticada, com estrutura já desenvolvida ([p. 38](../../../livro-completo.md#p-38)) | Facetas: uma peça lapidada, construída, com partes que se contam |
| Cinco formas | Emanação, Fortificação, Conjuração, Manipulação e Transformação ([p. 40](../../../livro-completo.md#p-40)) | Cinco construções geométricas, base do alfabeto |
| 17 efeitos, em quatro grupos | De Dano a Interrupção ([p. 42 a 45](../../../livro-completo.md#p-42)) | 17 sinais que se encaixam na forma |
| Seis aspectos | Competências institucionais, desenvolvidas com treinamento ([p. 8](../../../livro-completo.md#p-8)) | Seis marcas de instituição, sóbrias, sem magia |
| Sobrecarga | O preço de ultrapassar os próprios limites ([p. 22](../../../livro-completo.md#p-22)). Pode passar do máximo ([p. 25](../../../livro-completo.md#p-25)) | Um aparelho que aguenta, trinca e continua marcando |
| Implantes | Cibernéticos ([p. 33](../../../livro-completo.md#p-33)). Cada um reduz a Sobrecarga máxima em 2 ([p. 23](../../../livro-completo.md#p-23)) | Peça técnica que ocupa lugar no aparelho de Sobrecarga |
| Dez esquadrões de contenção | Cada um com função própria. A patente dá acesso a arquivos confidenciais ([p. 2](../../../livro-completo.md#p-2)) | Contenção, lacre e registro |
| Quatro naipes | Espadas é Ataque, copas é Controle, paus é Efeitos, ouros é Utilidade ([notas de leitura](../../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)) | Silhueta conhecida, desenho novo |

**O que falta no livro.** Ele não descreve cidade, época, arquitetura, cores, uniformes nem ameaças. Não cita runas, sigilos ou círculos. Não lista os nomes nem os símbolos dos dez esquadrões, e não explica a sigla ECEE nas páginas consultadas. Runas e símbolos arcanos entram aqui por pedido do dono, e não como fato do cenário.

## Referências e o que cada uma resolve

| Referência | O que a fonte mostra | O que aproveitar (Proposta) |
| --- | --- | --- |
| **League of Legends, Hextech** | A interface foi pensada como uma ferramenta Hextech. A linguagem foi reduzida a três formas (quadrado, círculo e losango), e a magia fica "entre a água e a fumaça", sempre indo para uma direção ([artigo da Riot, cópia arquivada](https://web.archive.org/web/20181127045923/https://nexus.leagueoflegends.com/en-us/2016/12/the-visual-language-of-hextech/)) | É a referência mais próxima do problema. Poucas formas, e magia só onde guia o olho. Evitar ouro com azul, que já é a cara deles |
| **Arcane** | Piltover usa geometria, simetria e beleza mecânica. Zaun é o "espelho escuro", com ornamento assimétrico de peças reaproveitadas ([entrevista de Arnaud-Loris Baudry ao 80.lv](https://80.lv/articles/riot-games-on-designing-arcane-s-piltover-zaun/)) | Simetria para a instituição, assimetria para a Essência |
| **Control** | A equipe joga com o contraste entre a ordem de um prédio de governo e o caos. Melhor luz permitiu deixar paredes vazias ([Stuart Macdonald, na Game Developer](https://gamedeveloper.com/design/how-remedy-harnessed-the-ethereal-beauty-of-brutalism-to-shape-i-control-i-)) | O estranho só aparece se a base for calma |
| **Shadowrun** | Para o criador, a magia é um contraponto à desumanização do cyberpunk. Quem coloca tecnologia no corpo perde ligação com a magia ([Jordan Weisman, na Shacknews](https://shacknews.com/article/73456/breaking-the-ice-talking-with-shadowrun-creator-jordan-weisman)) | Os dois lados precisam de materiais diferentes, e não da mesma luz neon |
| **Magic, Kamigawa: Neon Dynasty** | Tradição e modernidade foram ligadas a tipos de carta: encantamentos e artefatos ([documento de design](https://magic.wizards.com/en/news/making-magic/kamigawa-neon-dynasty-vision-design-handoff-part-1-2022-02-07)). Samurais e ninjas têm molduras próprias, uma arredondada e outra de bordas duras, feitas para ficar bem lado a lado ([artigo sobre as molduras](https://magic.wizards.com/en/news/feature/kamigawa-neon-dynastys-booster-fun-lights-it-2022-01-27)) | Prova de que molduras distintas convivem, se nascem juntas |
| **Citizen Sleeper** | Os dados do dia são rolados no começo do dia. Relógios criam temor, mistério e expectativa ([entrevista do autor](https://www.gamedeveloper.com/business/how-citizen-sleeper-was-inspired-by-tabletop-rpgs-and-gig-work)) | Dado e medidor podem ser os protagonistas da tela |
| **Cultist Simulator** | Quem vê cartas na mesa espera pegá-las e movê-las ([Game Developer](https://www.gamedeveloper.com/design/why-the-i-cultist-simulator-i-devs-built-their-lovecraftian-game-on-a-house-of-cards)). Se os jogadores não entendessem os ícones dos Aspectos, haveria um problema ([Lottie Bevan, na MCV](https://mcvuk.com/development-news/when-we-made-cultist-simulator/)) | A carta precisa parecer pegável. Glifo sempre acompanhado do nome |
| **MÖRK BORG** | O artista vê a arte como ajuda de navegação e pede que ela seja barulhenta e cheia de fúria ([Johan Nohr, no Comics Beat](https://www.comicsbeat.com/exclusive-johan-nohr-on-the-art-of-mork-borg)) | A arte ajuda a achar a área. O grito fica fora dos números |
| **Cyberpunk 2077** | A tecnologia da interface foi feita do zero, para milhares de telas pela cidade ([GDC Vault](https://gdcvault.com/play/1034160/User-Interface-in-Cyberpunk-2077)) | Serve como alerta de custo. Não encontrei fonte da equipe sobre o visual que eu pudesse abrir |

## Símbolos

### O que existe e de onde vem

- **Runas.** A pesquisa da Universidade de Copenhague separa três períodos: cerca de 150 a 650, 725 a 1075 e 1100 a 1400 ([fonte](https://nors.ku.dk/english/research/runes/)). Segundo o Museu Nacional da Dinamarca, elas se basearam nos alfabetos do Mediterrâneo ([fonte](https://en.natmus.dk/historical-knowledge/historical-themes/runes/)). São letras de uma escrita real, e não um pacote de sinais mágicos.
- **Unicode.** As runas ocupam U+16A0 a U+16FF ([tabela](https://www.unicode.org/charts/PDF/U16A0.pdf)). Os símbolos de alquimia ocupam U+1F700 a U+1F77F, com ar, fogo, terra, água, enxofre, mercúrio e sal ([tabela](https://www.unicode.org/charts/PDF/U1F700.pdf)). **Medido:** nenhuma das 17 fontes que testei traz runas. Usar o caractere deixaria o desenho por conta do aparelho.
- **Sigilos e círculos.** Os discos de cera de John Dee são gravados com nomes, símbolos e sinais. O maior apoiava uma pedra de vidência, e os menores sustentavam a mesa ([Google Arts & Culture](https://artsandculture.google.com/asset/dr-dee-s-magic/jgH1be-D72po1Q?hl=en)). O círculo era um **suporte de equipamento**, o que combina com a direção A.
- **O equivalente técnico (Proposta).** Selo e circuito têm a mesma gramática: linha contínua, nó, camada, sentido de leitura e borda que separa dentro de fora. Dá para juntar os dois na construção, sem colar uma runa sobre uma placa.

### Runas apropriadas por grupos de ódio

| Sinal | Situação verificada |
| --- | --- |
| Sowilo ᛋ, a "Sig" | Dobrada, foi o emblema da SS. A versão dupla é proibida na Alemanha ([Renânia-Palatinado, p. 20](https://mdi.rlp.de/fileadmin/03/Themen/Verfassungsschutz/Dokumente/Broschuere_Symbole_und_Kennzeichen_im_Rechtsextremismus.pdf)) |
| Algiz ᛉ, "vida" e, invertida, "morte" | Ainda usada por extremistas, inclusive para marcar datas de nascimento e morte (mesma brochura, p. 20 e 21) |
| Othala ᛟ, a "Odal" | Ainda usada por extremistas (mesma brochura, p. 20). No nazismo, foi símbolo de "sangue e solo" ([ScienceNordic, a partir do livro de Lisbeth Imer](https://www.sciencenordic.com/denmark-forskerzonen-history/how-the-nazis-abused-the-history-of-runes/1459227)) |
| Tiwaz ᛏ, a "Tyr" | Símbolo de guerra, popular na Juventude Hitlerista (ScienceNordic) |
| Wolfsangel | Derivada de runas e listada entre os símbolos extremistas (brochura, p. 21) |
| Sol Negro | Roda que pode ser lida como doze runas Sig ou como suástica de doze braços. É marca de identidade neonazista (brochura, p. 26) |
| Cruz de braços iguais em círculo | Usada como emblema supremacista ([Centro Wiesenthal](https://learn.wiesenthal.org/runes-and-insignia/)) |

O Centro Wiesenthal também lembra que runas não são extremistas por si. O sentido vem do estilo, da combinação e do uso ([fonte](https://learn.wiesenthal.org/runes-and-insignia/)).

### Recomendação: alfabeto autoral (Proposta)

Não usar o Futhark. Criar uma escrita do jogo com significado de regra. Isso evita o problema acima, não trata uma escrita histórica como enfeite e dá ao RPG algo que é só dele.

**Como funciona.** Cada forma de manifestação é um corpo. Cada efeito é um sinal que encaixa nele. Assim, o glifo de uma manifestação **diz o que ela faz**.

| Forma | Construção |
| --- | --- |
| Emanação | Linha que sai do corpo e termina em nó aberto |
| Fortificação | Contorno duplo, fechado |
| Conjuração | Peça solta, separada do corpo por um vão |
| Manipulação | Linha que atravessa e muda de direção |
| Transformação | Corpo partido, com a metade deslocada |

**Travas para não cair em símbolo de ódio nem em clichê:**

1. Nada de raio anguloso repetido lado a lado. Isso atinge o ícone atual de PE: dois raios juntos lembram o emblema da SS. PE deve deixar de ser raio.
2. Nada de haste vertical com dois braços simétricos no topo ou na base.
3. Nada de losango com pernas, seta reta para cima isolada, ou Z com barra no meio.
4. Círculo de conjuração sem doze raios quebrados e sem cruz de braços iguais dentro.
5. Conferir cada glifo girado, espelhado e repetido, contra a tabela acima e a brochura.
6. Glifo nunca aparece sozinho como única informação. O nome vem junto.

## Fugir do clichê (Proposta)

| Clichê | Troca |
| --- | --- |
| Ciano e magenta sobre preto | Uma base com cor própria. Luz só na Essência do personagem |
| Glitch em tudo | Defeito visual só quando algo falha de verdade: Sobrecarga acima do limite ou conjuração interrompida |
| Texto técnico falso e códigos sem sentido | Todo sinal na tela corresponde a uma regra |
| Moldura chanfrada em todo cartão | Uma silhueta por tipo de peça |
| Círculo mágico girando no fundo | O círculo só aparece na conjuração, e suas partes são a conta do custo |
| Dourado com azul, estilo Hextech | Porcelana, esmalte e metal opaco |
| Pergaminho e letra gótica em tudo | Fonte com personalidade só em nomes e títulos |

## Fontes conferidas

Todas têm licença OFL, conferida no repositório do Google Fonts. **Medido:** li o arquivo de cada uma e procurei as letras acentuadas do português, maiúsculas e minúsculas, ª, º, aspas, travessões e sinais de mais e menos. Nenhuma dessas falta.

| Fonte | Uso | Observação medida |
| --- | --- | --- |
| [Alumni Sans](https://github.com/google/fonts/tree/main/ofl/alumnisans) | Títulos e números de A | Estreita e variável. Tem algarismos tabulares, que precisam ser ligados |
| [Atkinson Hyperlegible Next](https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext) | Texto de A | Tem algarismos tabulares. Falta a seta →, que vira ícone |
| [Texturina](https://github.com/google/fonts/tree/main/ofl/texturina) | Títulos de B | Sem algarismos tabulares. Falta a seta. Não usar em números |
| [Saira](https://github.com/google/fonts/tree/main/ofl/saira) | Texto e números de B | Largura variável. Tem algarismos tabulares |
| [Big Shoulders](https://github.com/google/fonts/tree/main/ofl/bigshoulders) | Títulos de C | Sem algarismos tabulares. Só em destaque |
| [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed) | Texto curto e números de C | Tem algarismos tabulares. Falta a seta |
| [Sometype Mono](https://github.com/google/fonts/tree/main/ofl/sometypemono) | Etiquetas de C | Largura fixa |

Ligar números tabulares com `font-variant-numeric: tabular-nums`. Sem isso, "17" e "20" mudam de largura e o painel treme quando o valor muda.

## As três direções

Os contrastes foram **medidos** pela fórmula da WCAG e truncados em duas casas. O mínimo é 4,5:1 para texto comum e 3:1 para texto grande, sem arredondar ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). Para ícones e bordas que informam, 3:1 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). Tudo nas três direções é **Proposta**, salvo onde há link.

### A. Relicário de alta tensão (recomendada)

**Ideia.** Isolador de porcelana e relicário fazem o mesmo trabalho: seguram algo perigoso sem encostar nele. A ficha é uma bancada de aparelhos desse tipo. A instituição é fria, branca e simétrica. A Essência é a única coisa viva, colorida e assimétrica.

**Paleta**

| Cor | Hex | Uso |
| --- | --- | --- |
| Câmara | `#12262B` | Fundo, petróleo escuro |
| Painel | `#1C363C` | Áreas |
| Peça | `#284850` | Elemento elevado |
| Porcelana | `#EDEBE1` | Texto, botão principal, corpo das peças |
| Névoa | `#B5C7C4` | Texto secundário |
| Linha | `#7E9A99` | Gravação e contorno |
| Esmalte vermelho | `#FF7A5C` | PV |
| Esmalte azul | `#8FB4FF` | PE |
| Sódio | `#FFB84D` | Sobrecarga e pendência |
| Essência | `#D9A6F0` | Exemplo. Muda por personagem |

| Par | Contraste |
| --- | --- |
| Porcelana sobre Câmara, Painel, Peça | 13,13 / 10,69 / 8,23 |
| Névoa sobre Câmara, Painel, Peça | 8,91 / 7,26 / 5,59 |
| Câmara sobre Porcelana (botão e carta) | 13,13 |
| PV sobre Painel, Peça | 4,98 / 3,83 (na Peça, só ícone ou número grande) |
| PE sobre Painel, Peça | 6,17 / 4,75 |
| Sobrecarga sobre Painel, Peça | 7,43 / 5,72 |
| Essência de exemplo sobre Painel | 6,49 |
| Linha sobre Painel, Peça | 4,24 / 3,26 (só gráfico) |

Sobre porcelana, as cores claras não servem para texto. Usar `#A83218` (5,60), `#2A4FA8` (6,31) e `#7A4A00` (6,25).

A cor da Essência é escolhida de uma lista já testada, e não livre, para nunca quebrar o contraste.

- **Fontes:** Alumni Sans em títulos e números, Atkinson Hyperlegible Next no texto.
- **Símbolos:** o alfabeto autoral, gravado na porcelana. Linha cheia é técnica. Linha com vão é arcana.
- **Materiais:** porcelana lisa, esmalte com borda levemente irregular, vidro grosso, metal escuro sem brilho. Sem latão e sem ferrugem.
- **Movimento:** peso e encaixe. Peças travam, giram um passo, abrem. A Essência se move devagar e sempre na direção da próxima ação.

**Ícones e ilustração**

| Item | Regra |
| --- | --- |
| Construção | Um corpo de porcelana (massa cheia) com um corte. O corte é o sinal arcano |
| Grade | 24 px, com versão própria em 16 px. Margem de 2 px na de 24 e de 1 px na de 16 |
| Traço | 2 px em 24, 1,5 px em 16. Pontas retas, cantos de 1 px |
| Técnico com arcano | A silhueta é objeto técnico: fusível, isolador, manômetro. O vão interno é glifo |
| Em 16 a 24 px | Em 16, só silhueta e um corte. Em 20, entra o segundo detalhe. Em 24, o glifo completo |
| Ilustração | Peças em vista frontal ou isométrica, três tons chapados e uma gravação. Sem degradê de néon |

**A Jogar, área por área**

- **Topo:** régua de porcelana com as seis abas. A ativa fica encaixada mais fundo.
- **Personagem:** retrato atrás de um vidro grosso, com o selo da Essência gravado na borda. Defesa é um isolador de perfil. Atributos são seis placas esmaltadas.
- **Manifestações:** câmaras. A escolhida abre e mostra o núcleo em 3D. As outras mostram o glifo gravado.
- **Ataques e reações:** chaves pesadas de painel. Ataque e defesa têm silhuetas diferentes.
- **Rodada e condições:** contador mecânico e lacres pendurados, cada um com o prazo escrito.
- **Habilidades:** fichas de procedimento, com o texto inteiro e a marca do aspecto.
- **Perícias:** quadro de ligação. Cada linha tem os encaixes dos dados daquela perícia.
- **Cartas:** placas esmaltadas claras, com o naipe em relevo.
- **Conjuração:** o círculo. Seus segmentos são o custo em PE. Sucesso fecha o anel, falha apaga, interrupção corta metade.

**Riscos.** Pode ficar frio ou parecer painel industrial. Se as peças tiverem brilho demais, vira imitação de objeto real. Pede disciplina: a Essência é a única luz.

### B. Vitral de silício

**Ideia.** No vitral, tiras de chumbo seguram os vidros e fazem parte do desenho ([V&A](https://www.vam.ac.uk/articles/stained-glass-an-introduction)). Em um chip, as trilhas fazem as duas coisas. A tela é um vitral claro em que o chumbo também é circuito.

**Paleta**

| Cor | Hex | Uso |
| --- | --- | --- |
| Leite | `#DCE5E7` | Fundo |
| Lâmina | `#F3F7F7` | Painel de leitura |
| Chumbo | `#1B2033` | Texto e trilhas |
| Grafite | `#4A5268` | Texto secundário |
| Rubi | `#9E1F3C` | PV, Ataque |
| Cobalto | `#1F4C9C` | PE, Controle |
| Garrafa | `#1C6650` | Efeitos |
| Âmbar | `#E3A32B` | Sobrecarga, Utilidade |
| Violeta | `#5B3A8E` | Essência |

| Par | Contraste |
| --- | --- |
| Chumbo sobre Leite, Lâmina, Âmbar | 12,60 / 14,95 / 7,33 |
| Grafite sobre Leite, Lâmina | 6,08 / 7,21 |
| Lâmina sobre Rubi, Cobalto, Garrafa, Violeta | 7,16 / 7,56 / 6,34 / 7,97 |
| Âmbar sobre Leite, Lâmina | 1,71 / 2,03 (reprovado: âmbar só como fundo, com contorno de chumbo) |

- **Fontes:** Texturina em títulos, Saira em texto e números.
- **Símbolos:** o glifo é o caminho do chumbo. Onde há nó de solda, há um efeito.
- **Materiais:** vidro colorido chapado, chumbo, silício com cor que muda com o ângulo.
- **Movimento:** a luz atravessa. Nada se desloca, os vidros acendem e apagam.
- **Ícones e ilustração:** mosaico de duas a quatro peças separadas por chumbo de 2 px, em grade de 24. Em 16 px, no máximo duas peças e contorno de 1,5 px. A ilustração é grande, em vitral, com figura e circuito no mesmo traço.
- **Three.js:** um vitral ao fundo do personagem com cor que muda com o ângulo. O three.js tem esse recurso pronto, a iridescência ([documentação](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)).

**A Jogar, área por área**

- **Personagem:** janela alta, com o retrato no centro e os recursos em vidros que apagam de cima para baixo. Defesa é o arco da janela.
- **Manifestações:** três rosáceas, cada uma montada com seus efeitos.
- **Ataques, rodada e condições:** vidros pequenos de cor única. Condição é um vidro trincado.
- **Habilidades:** lâminas claras de leitura, com uma borda na cor do aspecto.
- **Perícias:** linhas com dados em vidro lapidado.
- **Cartas:** cada naipe é um vitral completo.
- **Conjuração:** a rosácea escolhida acende em anéis. Falha apaga, interrupção deixa metade acesa.

**Riscos.** Muitas cores fortes competem com os números. Tela clara cansa em mesa com pouca luz. Pode parecer igreja antes de parecer cyberpunk. É a mais trabalhosa em ilustração.

### C. Risco de rua

**Ideia.** A magia é escrita urbana. A pixação paulista se inspirou em logos de metal dos anos 1980, com letra gótica e formas históricas como as runas ([François Chastanet, na Eye](https://eyemagazine.com/feature/article/pichao-extract)). É um caminho brasileiro, de verdade, entre runa e cidade. A ficha é um muro com cartazes, adesivos e riscos.

**Paleta**

| Cor | Hex | Uso |
| --- | --- | --- |
| Concreto | `#47484D` | Fundo |
| Cimento | `#5A5B61` | Área |
| Papel | `#E6E7E3` | Cartaz neutro |
| Amarelo | `#F2C832` | Cartaz de ação |
| Rosa | `#F29AB0` | Cartaz de PV |
| Azul | `#9CC9E3` | Cartaz de PE |
| Nanquim | `#151417` | Tinta |

| Par | Contraste |
| --- | --- |
| Nanquim sobre Papel, Amarelo, Rosa, Azul | 14,77 / 11,43 / 8,76 / 10,37 |
| Papel sobre Concreto, Cimento | 7,34 / 5,44 |
| Amarelo sobre Concreto, Cimento | 5,68 / 4,21 (no Cimento, só texto grande) |
| Nanquim sobre Concreto | 2,01 (reprovado: tinta preta só sobre cartaz) |

- **Fontes:** Big Shoulders em títulos, Barlow Condensed em texto curto e números, Sometype Mono em etiquetas.
- **Símbolos:** letras altas, estreitas, de haste única, feitas para a coluna da tela.
- **Materiais:** cartaz lambe-lambe, impressão de duas cores fora de registro, adesivo, fita, rolo de tinta.
- **Movimento:** colar, rasgar, carimbar. Rápido e seco, quase sem transição.
- **Ícones e ilustração:** gesto de rolo com espessura única de 3 px em 24 e 2 px em 16, sem contorno. Em 16 px, até três traços. A ilustração é de alto contraste, uma tinta e um cartaz.
- **Three.js:** quase nenhum. Só os dados. Forçar 3D aqui enfraquece a ideia.

**A Jogar, área por área**

- **Personagem:** cartaz grande do retrato, com PV, PE e Sobrecarga em tiras coladas. A tira de Sobrecarga rasga ao passar do limite. Defesa é um adesivo.
- **Manifestações:** três cartazes de cor, com o risco da Essência por cima.
- **Ataques, rodada e condições:** adesivos e carimbos.
- **Habilidades:** folhetos com título grande.
- **Perícias:** lista impressa, com dados carimbados.
- **Cartas:** baralho impresso em duas cores.
- **Conjuração:** o risco se completa no muro, traço a traço.

**Riscos.** A pixação tem sentido social: jovens que ocupam uma cidade da qual se sentem excluídos ([Alexandre Barbosa Pereira, na Pesquisa FAPESP](https://revistapesquisa.fapesp.br/en/between-transgression-and-art/)). Copiar esse traço sem quem o pratica seria apropriação, então o certo seria convidar e creditar um artista. O livro também não situa o jogo no Brasil. O visual sujo pode atrapalhar a leitura e combina pouco com 3D.

### Comparação

| | A. Relicário | B. Vitral | C. Risco |
| --- | --- | --- | --- |
| Base | Escura, petróleo | Clara, leitosa | Média, concreto com papel |
| Magia é | Contida em aparelho | Luz que atravessa | Escrita no muro |
| Uso natural de 3D | Alto | Médio | Baixo |
| Leitura em jogo | A mais segura | Boa, com cor controlada | Boa nos cartazes, frágil no muro |
| Trabalho de arte | Médio | Alto | Médio, com artista convidado |
| Ligação com o livro | Contenção, estrutura, limite | Facetas | Fraca |

**Por que A.** Ela nasce de três ideias que estão no livro: contenção, técnica estruturada e limite. Dá um aparelho diferente a cada área sem perder unidade. Os números ficam sobre superfícies lisas. E o 3D mostra algo do jogo, em vez de decorar.

## Personalidade de cada parte da Jogar, na direção A

Tudo **Proposta**. "DOM" é HTML com CSS. Valores, nomes e botões são sempre DOM, para funcionarem com teclado, leitor de tela e zoom.

| Parte | Personalidade | Ícone e arte | Feito em |
| --- | --- | --- | --- |
| Retrato | Vigia. Alguém atrás do vidro | Imagem do jogador, moldura de vidro, selo da Essência gerado por código. Sem imagem: o selo grande | DOM e SVG. Brilho do vidro em CSS |
| Defesa | Teimosa | Isolador de perfil, com saias. Sem escudo e sem cruz. Número no corpo | SVG com número em DOM |
| Atributos | Placas de fábrica | Seis glifos novos, um por atributo, com sigla e valor. O dado aparece como contorno do sólido | DOM e SVG |
| PV | Corpo. Esmalte que lasca | Cápsula de porcelana com esmalte vermelho. Em 0, a cápsula parte ao meio | SVG e CSS. Barra contínua com marcas |
| PE | Fôlego | Fusível de vidro com fio azul inteiro ou apagado. Sem raio | SVG e CSS |
| Sobrecarga | Ameaça | Manômetro com um segmento por ponto. Implante ocupa segmentos com uma tampa. O excesso trinca o vidro e o número continua visível | SVG e CSS |
| Manifestações | Cerimônia. A peça mais nobre | Glifo composto de forma e efeitos. A escolhida ganha um núcleo lapidado na cor da Essência | DOM e SVG. **Núcleo em 3D** só na escolhida |
| Ataques | Bruta e direta | Silhueta da arma em massa cheia, com um corte | DOM e SVG |
| Reações | Seca, defensiva | Esquiva: corpo deslocado. Bloqueio: placa que recebe a linha | DOM e SVG |
| Rodada e condições | Relógio e lacre | Contador de rodas. Cada condição é um lacre com forma própria, nome e prazo | DOM e SVG |
| Habilidades | Instrução de serviço | Marca do aspecto: seis formas diferentes, legíveis sem cor | DOM e SVG |
| Perícias | Quadro técnico, denso | Marca de grau e encaixes com os sólidos. d4, d6, d8, d10, d12 e d20 com silhuetas distintas | DOM e SVG |
| Dados em teste | Jogo, peso, sorte | Porcelana com números gravados. O d20 é maior e na cor da Essência. O resultado também sai em texto | **3D** na faixa de baixo. SVG como alternativa |
| Cartas | Coleção. Dá vontade de pegar | Espadas é lâmina, copas é cálice com trava, paus é trevo de três nós, ouros é losango com entalhe. A silhueta tradicional continua legível | DOM e SVG. Inclinação em CSS |
| Conjuração | Tensão e desfecho | Círculo com um segmento por PE. Três finais com formas diferentes, e não só cores | **3D** no círculo. DOM em custo, DT e botões |

Dois cuidados:

- PV cresce com o nível. Com Vigor 3, são 17 no nível 1 e 71 no nível 10, pelas fórmulas da [p. 17](../../../livro-completo.md#p-17). Um segmento por ponto não cabe, por isso a barra contínua.
- Na faixa de baixo, os dados entram no lugar das cartas durante o teste, como já foi [decidido nos protótipos](../prototipos/README.md#jogar). O espaço em 3D dos dados pode usar essa mesma vaga.

## Como produzir a arte e quanto custa cada caminho

Avaliação minha (**Proposta**). Não estimo horas, porque depende de quem vai desenhar.

| Caminho | Onde usar | Custo de criação | Custo no aparelho | Principal risco |
| --- | --- | --- | --- | --- |
| SVG autoral | Ícones, naipes, aspectos, dados pequenos, armas, molduras | Médio. Cada peça é desenhada e revisada à mão, em dois tamanhos | Muito baixo | Perder unidade com o tempo |
| Geração por código | Selo da Essência, glifo das manifestações, segmentos do círculo e do manômetro | Alto no começo, quase zero depois. Atende qualquer personagem | Muito baixo, porque sai em SVG | Combinação feia ou parecida com símbolo proibido. Exige conferir todas |
| CSS | Vidro, esmalte, encaixe, movimento | Baixo | Baixo, se animar só `transform` e `opacity` | Excesso de sombra e desfoque |
| Shader | Vida da Essência no núcleo e no círculo | Alto. Exige quem saiba e teste em vários celulares | Médio a alto, conforme a área em pixels | Bonito no PC e lento no celular |
| Modelo 3D | Dados e núcleo | Médio. São sólidos simples, que o código pode gerar sem baixar arquivo | Médio, por causa da biblioteca | Pesar a tela por pouco ganho |
| Ilustração pintada | Capa, entrada, estados vazios | O mais alto por peça | Médio, pelo peso da imagem | Destoar dos ícones |

**Quantidade para a Jogar:** 5 formas, 17 efeitos, 6 aspectos, 6 atributos, 4 naipes, 6 dados, 3 recursos e Defesa. São 48 sinais, fora armas, condições e ícones comuns da interface.

**Regra de tamanho.** O guia do Primer manda desenhar sempre duas versões, 16 e 24 px, com traço de 1,5 px, e alinhar a borda externa aos pixels ([Primer](https://primer.style/octicons/design-guidelines)). Concordo com as duas versões. Reduzir um ícone de 24 para 16 borra os cortes. O Material Symbols também trata peso e tamanho óptico como ajustes separados, e sugere traço mais leve em símbolo claro sobre fundo escuro ([Google](https://developers.google.com/fonts/docs/material_symbols)).

**Teste de aprovação de ícone (Proposta):** mostrar em 16 px, sem cor e sem nome, ao lado dos outros sete mais parecidos. Se duas pessoas da mesa confundirem, redesenhar.

## Three.js

### Compatibilidade

| Item | Situação em 23/12/2026 |
| --- | --- |
| React 19 | React Three Fiber 9 é a versão que casa com React 19 ([documentação](https://r3f.docs.pmnd.rs/getting-started/introduction)) |
| Limite do React | A versão 9.8.2 aceita React de 19 até antes do 19.4 ([npm](https://registry.npmjs.org/@react-three/fiber/latest)). O projeto usa `^19.3.1`, que deixaria entrar o 19.4. **Travar antes de atualizar** |
| three 0.188 | É a versão mais nova ([npm](https://registry.npmjs.org/three/latest)). A biblioteca de efeitos `postprocessing` 6.39.6 só aceita versões anteriores à 0.188 ([npm](https://registry.npmjs.org/postprocessing/latest)). Se algum dia houver efeitos, usar three 0.187 |
| Next 16 | A documentação permite carregar um componente só no navegador, com `ssr: false`, desde que dentro de um Client Component ([Next](https://nextjs.org/docs/app/guides/lazy-loading)). O projeto usa `--webpack`, opção ainda aceita ([Next 16](https://nextjs.org/docs/app/guides/upgrading/version-16)) |

Não montei o conjunto dentro do app. A compatibilidade acima vem das versões declaradas e de um pacote de teste fora do repositório.

### WebGL ou WebGPU

Usar **WebGL 2**. O `WebGPURenderer` volta sozinho para WebGL 2 quando preciso, mas o próprio manual o chama de experimental. Ele também não aceita `ShaderMaterial` nem `EffectComposer` ([manual](https://threejs.org/manual/pages/webgpurenderer.html)). O WebGPU ainda não funciona em alguns dos navegadores mais usados ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)). Três peças pequenas não precisam dele.

### Um canvas, e não vários

O navegador limita os contextos WebGL a cerca de 8, e ao criar mais um o mais antigo é perdido. Contextos diferentes não dividem modelos nem texturas. O manual recomenda um canvas só, desenhando cada cena no lugar do seu elemento ([manual](https://threejs.org/manual/pages/multiple-scenes.html)). O componente `View`, do Drei, faz isso com recorte ([Drei](https://raw.githubusercontent.com/pmndrs/drei/master/docs/portals/view.mdx)).

### Limites

| Item | Número | Origem |
| --- | --- | --- |
| Chamadas de desenho | Máximo de 1.000, ideal de poucas centenas | [React Three Fiber](https://r3f.docs.pmnd.rs/advanced/scaling-performance) |
| Memória de textura | 4 a 6 MB por textura de 1024 × 1024 | [three.js](https://threejs.org/manual/pages/cleanup.html) |
| Só a parte usada do three | 133 KB comprimidos | Medido |
| three com React Three Fiber, montagem mínima | 188 KB comprimidos | Medido |
| three com o componente `Canvas` | 250 KB comprimidos | Medido |
| O mesmo, com `View` | 253 KB comprimidos | Medido |
| O mesmo, com brilho (bloom) e sem `View` | 294 KB comprimidos | Medido |
| Pixels em 1919 × 909 | 1,7 milhão. Com densidade 2, 7 milhões | Cálculo |

Medido com esbuild e gzip, three 0.187, sem contar o React. O pacote final do Next pode variar.

**Orçamento da Jogar (Proposta, a validar em celular real):**

- Até 60 chamadas de desenho e 50 mil triângulos com tudo visível.
- Densidade de pixels até 1,5 no computador e 1,25 no celular. O padrão do React Three Fiber vai até 2 ([documentação](https://r3f.docs.pmnd.rs/api/canvas)).
- Até 16 MB de texturas. De preferência nenhuma, com cor e gravação feitas em código.
- Nenhum pós-processamento e nenhuma transmissão de vidro real.
- 60 quadros por segundo no computador e 30 no celular, só enquanto algo se move.

**Por que sem pós-processamento.** Ele desenha a cena em um buffer e aplica passadas antes de ir à tela ([manual](https://threejs.org/manual/pages/how-to-use-post-processing.html)). O brilho pode ser um halo pintado, sem custo de tela inteira. O material com vidro real custa mais por pixel que os outros materiais ([documentação](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)).

### Regras de funcionamento

1. **Carregamento tardio.** A tela aparece completa em SVG. O 3D chega depois e substitui o desenho no mesmo lugar, sem mover nada.
2. **Parado quando nada muda.** Usar `frameloop="demand"`, que só desenha quando pedido ([documentação](https://r3f.docs.pmnd.rs/advanced/scaling-performance)). Desenhar sem parar gasta bateria à toa ([manual](https://threejs.org/manual/pages/rendering-on-demand.html)).
3. **Fora de uso.** Pausar ao trocar de aba da ficha, ao abrir popup por cima e com a página oculta. A maioria dos navegadores já corta a animação em abas ocultas ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)), mas isso não cobre as outras duas situações.
4. **Contexto perdido.** Acontece, por exemplo, por falta de memória de vídeo ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)). Para recuperar, a página precisa cancelar o evento, e os recursos antigos deixam de valer ([especificação](https://registry.khronos.org/webgl/specs/latest/1.0/)). **Medido:** o three 0.187 já cancela o evento. **Proposta:** mostrar o SVG na hora e, na segunda perda, desligar o 3D até recarregar.
5. **Sem WebGL.** O `Canvas` aceita um conteúdo alternativo, e a documentação pede também um limite de erro para falhas de GPU ([documentação](https://r3f.docs.pmnd.rs/api/canvas)). A alternativa é o mesmo SVG.
6. **Escolha da pessoa.** Uma opção "Efeitos 3D: ligados, reduzidos, desligados", guardada no aparelho.
7. **Celular.** Começar só com SVG. Ligar o 3D dos dados depois de medir. Na PWA, o `sw.js` atual guarda `/_next/static/`, então o código do 3D entra no cache. Modelos em outra pasta não entrariam.
8. **Dados honestos.** O resultado é decidido antes. A animação só leva o dado até a face certa, pode ser pulada e nunca atrasa o número.

## Legibilidade e acessibilidade

| Tema | Regra da W3C | Aplicação (Proposta) |
| --- | --- | --- |
| Cor | Cor não pode ser o único meio de informar ([1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)) | Naipe, aspecto e desfecho têm forma e nome |
| Foco | Área de pelo menos um contorno de 2 px, com mudança de 3:1 ([2.4.13, nível AAA](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)) | Em A, contorno de porcelana de 3 px com um vão escuro. Sobre porcelana, contorno em Câmara |
| Alvo | 24 × 24 px no mínimo, com exceções ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) | 32 px no computador e 44 px no celular |
| Movimento automático | Se durar mais de cinco segundos ao lado de outro conteúdo, precisa poder parar ([2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)) | Nenhuma animação contínua em repouso |
| Movimento por ação | Deve poder ser desligado, salvo se essencial ([2.3.3, nível AAA](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)) | Com `prefers-reduced-motion`, dados e círculo vão direto ao estado final |
| Flashes | No máximo três por segundo, ou abaixo dos limites de brilho e vermelho ([2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)) | Zero piscadas. Trinca de Sobrecarga e falha de conjuração são uma mudança única, nunca um clarão vermelho |

O 3D não obedece ao CSS. O código precisa ler a preferência com `matchMedia` e ouvir a mudança ([web.dev](https://web.dev/articles/prefers-reduced-motion)).

Mais três regras (**Proposta**):

- Texto nunca fica sobre 3D, textura ou retrato sem um fundo liso.
- O número manda: PV, PE, Sobrecarga e Defesa devem ser lidos a um metro da tela.
- O canvas é decorativo para o leitor de tela. O resultado do dado e da conjuração sai em texto.

## O que muda em relação ao DESIGN.md

O estilo e os ícones antigos saem. Isso já está decidido. Sugiro que continuem as regras que não são de estilo: valor atual antes do máximo, excesso de Sobrecarga visível, controle nativo com rótulo, foco sempre visível e uma única fonte para a geometria dos ícones.

O `DESIGN.md` deve ser reescrito depois da escolha, para não haver duas identidades valendo ao mesmo tempo.

## Decisões que só o dono pode tomar

**Já decidido em 23/12/2026:** nada de runas nórdicas, e sim uma escrita própria com símbolos ritualísticos (item 2). Os quatro naipes ficam como estão hoje (item 4). O grupo escolheu a direção A nas [amostras da tela Jogar](amostras/README.md) (item 1). O criador do sistema pediu para mesclar a A com uma ficha militar cyberpunk de esquadrão de contenção e explorar mais a arte arcana. Os dados em 3D foram aprovados.

1. **Direção:** A, B ou C? Minha recomendação é A.
2. **Alfabeto:** aprova uma escrita autoral, sem runas nórdicas? Ela existe dentro do mundo do jogo ou só na interface?
3. **Cores dos aspectos:** o significado atual continua? Hoje são Combate vermelho, Defesa azul, Adaptação turquesa, Criação violeta, Manipulação amarela e Introspecção laranja. Em A, os tons mudariam um pouco, mas a família ficaria.
4. **Naipes:** os quatro continuam com o significado atual e com a silhueta tradicional reconhecível? As cores deles podem mudar?
5. **Outros significados:** há mais algum a manter, como PV vermelho ou Sobrecarga do amarelo ao laranja?
6. **Cor da Essência:** o jogador escolhe em uma lista testada, ou ela vem do conceito?
7. **Cenário:** existe cidade, época ou lugar definido? O que é proibido mostrar? A direção C depende disso.
8. **Arte:** quem desenha? Só código e SVG, ou também um ilustrador?
9. **Celular:** 3D também nele, ou só SVG na primeira versão? Qual aparelho é o mais fraco do grupo?
10. **Som:** fica fora por enquanto? Não pesquisei.

**Ordem sugerida depois da escolha:** oito glifos em três tamanhos, depois uma manifestação, uma carta e os três recursos lado a lado, sem 3D. Aprovado isso, um teste do núcleo em 3D no PC e no celular mais fraco. Só então a tela inteira.

## O que não foi confirmado

- **ADL.** O site recusou o acesso. Por isso a tabela usa outras fontes. Vale uma conferência manual na [base de símbolos da ADL](https://www.adl.org/resources/hate-symbols/search) antes de aprovar o alfabeto.
- **Lei brasileira.** Não pesquisei a situação legal desses símbolos no Brasil. A proibição citada é da Alemanha.
- **Cyberpunk 2077 e Persona 5.** As páginas sobre o visual das interfaces não abriram. Por isso Persona 5 ficou fora e Cyberpunk 2077 aparece só pelo resumo da GDC.
- **Museu Britânico.** Não abri a ficha original do disco de John Dee. A descrição vem do Google Arts & Culture.
- **Desempenho real.** Nada foi testado em celular nem dentro do app. O orçamento é ponto de partida.
- **Contraste na tela pronta.** Os números valem para cores chapadas. Vidro, textura e transparência exigem medir de novo.
- **Leitura das fontes no tamanho real.** Conferi licença, letras e algarismos. Não montei amostras visuais.
- **Originalidade do alfabeto.** Só dá para verificar com os desenhos prontos.
