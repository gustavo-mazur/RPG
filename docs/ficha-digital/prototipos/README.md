# Protótipos de layout da ficha

> **Regra do dono, 23/12/2026: trate estas telas como wireframes.** Siga as ideias, a posição dos componentes e o conteúdo de cada tela. Estilo, arte, componentes e ícones mudam todos: não copie cores, fontes, formas, molduras, cartões nem desenhos daqui. O site terá visual próprio, descrito em [Estilo de arte](../design/estilo-de-arte.md). Onde este arquivo mandar seguir o estilo do protótipo ou usar os ícones dele, vale esta regra. O código daqui também não serve de base: as telas são feitas de novo em `apps/web` e `packages/ui`, em componentes separados.

[Abrir](index.html) · [Catálogo com fotos](TELAS.md) · [Passagem para o próximo agente](HANDOFF.md) · [Design system](../../../DESIGN.md) · [Plano](../plano.md)

**Descartável.** Dados de exemplo, nada é salvo. Abra uma aba direto com `?aba=jogar`, `personagem`, `essencia`, `mochila`, `perfil` ou `anotacoes`. O painel do mestre fica em `?v=m`. As telas fora da ficha ficam em `?tela=nome` (`personagens`, `criacao`, `campanhas`, `convite`, `campanha`, `compartilhar`, `entrada`, `avisos`), com `&sit=` para cada situação. A leitura por link é `?ler=link`.

## Decisão

Em 23/12/2026 o dono do projeto escolheu a proposta B, Mão de cartas. As propostas A e C foram apagadas a pedido dele. O redesenho segue tela a tela pelo [inventário](inventario.md), e o código do site só muda no fim.

**Todas as telas foram aprovadas pelo dono em 23/12/2026.** O catálogo [TELAS.md](TELAS.md) mostra cada uma, com endereço, arquivo e situações. A próxima fase é levar o layout para o site; a lista do que isso exige está em [O que o site precisa](#o-que-o-site-precisa).

### Jogar

- Manifestações, ataques, reações, condições, habilidades, testes, atributos, recursos e cartas na mesma tela. Atributos em 2 × 3 embaixo da foto.
- A faixa de baixo mostra as cartas. Ao testar, atacar ou usar uma habilidade, ela troca para os dados ou para os usos, e as cartas voltam ao confirmar ou cancelar.
- Uma rolagem deixada sem confirmar continua disponível em "Retomar".
- **Muda em relação ao app:** o histórico diz a arma usada, Desfazer volta várias ações e as condições mostram o efeito ao lado da perícia. O Desfazer do app volta só a última, então isso exige conferir a API.
- **Habilidades na rolagem:** Ataque Poderoso, Acuidade, Precisão Aumentada, dois golpes, Esquiva Instintiva e Bloqueio Firme (reação e 1 PE) e os dados a mais de Lábia, Infiltração, Sabotagem, Primeiro Socorros e Sorrateiro. Só aparecem para quem tem a habilidade.
- **Conjuração:** Despertar Simples, Versatilidade, Combinação e Eficiência, com a conta de `castCost`. Repetir carta com Combinação não tem botão no app; aqui tem.
- **Usos:** `usos.js` tem a mesma lista de `abilityOptions`, da branch `campanha-e-perfil`.
- Avisa arma sem proficiência. O terreno desfavorável conta rodadas e Aclimatação.

### Em todas as abas

Conferência de 23/12/2026 contra o inventário. O que faltava entrou em `moldura.js`:

- Patente, nível e esquadrão embaixo do nome.
- Botão de pendências no topo, com "Corrigir em" para cada aba. Reúne personagem, cartas, efeitos, manifestações, proficiências e itens.
- Situação do salvamento, sem conexão, conflito com cópia local e ficha que não abriu. No conflito a ficha fica só para leitura; na fila, dá para editar, mas não confirmar outra ação.
- Botão "?" com os atalhos e a opção de desligar, guardada no aparelho.
- A lista na barra amarela, ou `?situacao=pendente`, `falha`, `texto`, `local`, `abrindo`, `erro` e `textos`, mostra cada situação.

### Personagem

- Tela dividida, a pedido do dono: a roda de um lado, as habilidades treinadas do outro, em cartões com o texto inteiro.
- A roda comanda a tela. Colada nela, uma lista mostra o que o aspecto escolhido oferece. As perícias dele acendem embaixo.
- Habilidade aprendida fica clara, disponível tem contorno, bloqueada fica tracejada e diz quantos pontos faltam. Isso troca o filtro e a lista de 36 itens do app.
- **Um só modo de edição** para atributos, aspectos, habilidades e perícias, com prévia, pendências, Salvar e Cancelar. Sair com edição aberta pede para salvar ou cancelar.
- **Exige backend:** a API grava um painel por vez (`section` em `apps/api/src/characters.ts`). Salvar tudo junto precisa de uma seção conjunta, com um único registro no histórico.
- As perícias se encaixam sozinhas nas vagas de Combate, Defesa, aspectos e livres. O app pede para escolher a vaga.
- Editar só funciona no nível 1, porque a progressão ainda não tem regras.
- Textos e níveis em `catalogo.js` vêm da branch `campanha-e-perfil` (`2e7e053`). A `main` ainda usa nomes antigos, como Atualidade Marcial.
- Conceito e efeitos da Essência ficam para a tela Essência. Nome, patente e motivação, para o Perfil.

### Essência

- Aba própria, com três áreas na mesma tela: identidade da Essência, bancada de manifestações e baralho.
- A identidade tem três peças: cartão com conceito, descrição, forma e efeito primários; fichas de forma; fichas de efeito, com uma vaga tracejada para cada efeito que ainda cabe. Foram recusadas, por confusas, as versões com as 22 opções no painel e com tudo em lista de texto. A escolha fica no popup de "Editar", já aprovado, com o texto do livro em cada opção.
- A bancada mostra a conta do custo em PE enquanto a pessoa monta: efeitos, tempo e alcance, com piso de 1. É a mesma conta de `castCost`.
- O baralho mostra as cartas como na mão do Jogar. "Na mão" decide quais aparecem lá.
- Cada mudança salva sozinha, como no app. Excluir pede um segundo clique.
- A escolha de efeitos diz se repetir é grátis, custa PE ou não vale.
- **Limites que só avisam:** cartas conhecidas (Introspecção + Afinidade) e na mão (2 × Introspecção). O Nivaldo tem 4 conhecidas para um limite de 2, e o dono ainda não decidiu.
- **Lacuna:** o livro diz que o Ser define quantos naipes o agente conhece, sem dar a conta. A tela não limita os naipes.
- Conceito, forma e efeito primários, efeitos conhecidos e naipes dominados do Nivaldo são exemplos.

### Mochila

- Cada informação tem sua peça: carga em quadros, corpo com arma, armadura e escudo em uso, itens em cartões (Preparados e Carregados), bancada do item, dinheiro, implantes, proficiências e ajustes da mesa.
- A bancada mostra só os campos do tipo escolhido. Lugar vazio do corpo abre um popup com as peças que cabem ali.
- **Os itens são a fonte.** Arma em uso vira ataque no Jogar, com o atributo já somado ao dano corpo a corpo. Armadura e escudo entram na Defesa, com a penalidade no alvo escolhido. Implante instalado baixa o limite de Sobrecarga.
- Itens salvam sozinhos. O dinheiro pede "Confirmar saldo de N", entra no histórico e aceita Desfazer.
- **Ajustes da mesa ficam aqui,** como na etapa 6 do app. No app em jogo eles estão na aba Combate; o dono aprovou a Mochila com eles. Sem motivo, não somam.
- Carga acima do limite e falta de proficiência só avisam. A regra "Escolha 2" proficiências fica para a criação guiada.
- Frases que explicam cada proficiência são exemplos, exceto as de Proteção 1 e 2. Itens, implantes e ajustes dos níveis 5 e 10 também são.

### Perfil

- Imagem inteira à esquerda, com a prévia de como ela sai na lista de fichas e na campanha. "Enquadrar" abre um popup com arraste, zoom e setas do teclado, que o app não tem.
- Credencial com nome, patente, esquadrão, jogador e nível. Esquadrão vazio fica tracejado. Motivação em peça própria.
- Descrição e história lado a lado. Salvam sozinhas e mostram a situação embaixo. Texto longo rola dentro da folha.
- "Quem vê" reúne o que o app espalha em avisos: mestre vê tudo, outros jogadores veem imagem e nomes, e o link ativo mostra tudo.
- `&estado=abrindo`, `falha`, `offline` ou `conflito` mostra essas situações.
- Trocar a imagem ou o nome muda também o painel do personagem em todas as abas.
- O protótipo não reduz a imagem; o app reduz antes de enviar.
- Patentes acima de Recruta, "3º Esquadrão" e o nome do jogador são exemplos. O livro cita 10 esquadrões sem listar os nomes.

### Painel do mestre

- `mestre.js`. À esquerda, um cartão por personagem com PV, PE, Sobrecarga, Defesa e condições; embaixo, convite e jogadores. À direita, as anotações do mestre, com busca, filtro e ligação a um personagem.
- Quem está com 0 PV ou acima da Sobrecarga ganha destaque. Rascunho aparece como "Em criação".
- O cartão abre a ficha só para leitura: as mesmas telas, sem Anotações, Histórico, rolagens nem edição.
- Trocar convite, remover jogador e excluir nota pedem um segundo clique. Excluir a campanha abre um popup.
- A barra amarela mostra grupo grande, campanha nova, falhas e campanha removida. Só a ficha do Nivaldo abre; os colegas são exemplos.

### Telas fora da ficha

Base em `conta.js`; cada tela tem `telas/<nome>.js`, `telas/<nome>.css` e `testes/tela-<nome>.cjs`. Estilo e regras em [telas/GUIA.md](telas/GUIA.md).

- **Entrada:** capa de tela cheia e formulário em uma folha de papel. Os quatro modos trocam no mesmo lugar, com um erro por vez.
- **Personagens:** fichas em jogo em retratos grandes, que deitam com mais de 3. Rascunhos em coluna própria, tracejados, com a etapa. Excluir avisa que Perfil e anotações vão junto.
- **Criação:** o personagem toma forma à esquerda e nada bloqueia avançar. O painel **Falta preencher** é amarelo, com a quantidade em número grande, a pedido do dono: na Revisão cada pendência é um cartão que leva à etapa; com mais de 6, um cartão por etapa; sem pendências, fica verde. Avisos que não impedem concluir ficam separados. No celular ele vem antes da etapa.
- **Campanhas:** a peça do mestre é de papel, com o grupo em fila; a do jogador é escura, com o próprio personagem grande. Sem campanha, criar e entrar ocupam a tela.
- **Convite:** uma convocação com o código, e dois blocos do que o mestre vê e não vê.
- **Campanha do jogador:** a própria ficha à esquerda, os colegas só com imagem, personagem e jogador. Levar ficha abre uma escolha com retratos.
- **Compartilhar:** endereço em destaque com aviso para copiar na hora, links ativos e prévia da leitura. A ficha tem um botão para chegar aqui.
- **Avisos:** sem conexão, instalar o aplicativo, já instalado e erro de página.

### O que o site precisa

| Onde | O que falta no app de hoje |
| --- | --- |
| Campanhas | A lista devolve só nome e papel. Faltam nome do mestre, contagem, retratos e nomes do grupo |
| Personagens | A etapa do rascunho não é salva; o app sempre reabre na 1 |
| Personagem | Salvar atributos, aspectos, habilidades e perícias juntos pede uma seção conjunta na API |
| Anotações do jogador | Área e nota fixada são campos novos |
| Jogar | Desfazer várias ações; a API volta só a última |
| Perfil | Enquadrar a imagem |
| Níveis 5 e 10 | O app só aceita nível 1 |

**Muda o comportamento, sem dado novo:** revogar link, trocar convite, remover jogador e excluir nota pedem um segundo clique na própria tela, em vez da janela do navegador; o convite avisa antes que você é o mestre; existe uma tela "Já instalado".

**Simplificado no protótipo, a completar no site:** na Criação, envio e enquadramento da imagem e escolha manual da vaga de perícia; só a ficha do Nivaldo abre; nada é salvo.

**Textos escritos para o protótipo,** ainda por revisar: ganhos e passos de Instalar, "Já instalado", títulos de erro como "As campanhas não abriram" e a validade de 30 minutos no link de recuperação.

### Revisão independente

Em 23/12/2026 um agente sem contexto conferiu as 411 linhas do inventário contra o protótipo: 372 presentes, 27 parciais, 5 ausentes e 7 sem interface. Nenhuma tela inteira faltava. Os defeitos foram corrigidos e `testes/tela-revisao.cjs` guarda os principais: esquiva e bloqueio melhorados separados do valor base, regras escondidas no celular, saída da ficha sem conexão, rascunho do Anotar, condições e implantes abertos na leitura, convite que volta depois de entrar e atalhos que abriam a tela errada.

Ficou de fora, a resolver no site:

- Desfazer sem a pergunta "Desfazer X?". Ele também desfaz edições feitas depois da ação; o app recusa.
- Conjuração deixada "em espera" ao trocar de manifestação.
- Erros ao sair da conta, ao criar ou excluir nota do mestre e ao reduzir a imagem; "Sessão expirada. Entre novamente."; "O mestre não leva fichas para a própria campanha."; motivo do botão desligado no limite de 500 notas.
- Ficha reaberta, legado (F33-01 e F33-02).
- Envio da imagem na Criação.

### Regra para todas as telas

Tudo cabe sem rolar a página em 1919 × 909, inclusive ao editar. Texto longo rola dentro do próprio bloco.

### Crescimento da ficha

A barra amarela troca entre os níveis 1, 5 e 10 (`&nivel=5`). Os números seguem as regras; nomes acima do nível 1 são exemplos.

| O que cresce | Regra | Como a tela responde |
| --- | --- | --- |
| Manifestações | Sem limite | Cartões grandes com poucas. Com mais de 5 em monitor largo, ou 3 nos demais, cartões compactos em linhas, com a descrição da escolhida na faixa |
| Cartas | Conhecidas: Introspecção mais habilidades. Transportadas: 2 × Introspecção | A mão se sobrepõe até caber, com custo e naipe sempre à vista. Passar o mouse ergue a carta |
| Habilidades | 3 no início, mais 1 por nível | Com 5 ou mais, viram botões compactos. As sempre ativas ficam em um grupo próprio |
| Perícias | 3 pontos a cada 2 níveis, até o grau 8 | Duas colunas |

**Pendências para implementar:** o app só aceita `level: 1`, grau de perícia 1 ou 2 e aspecto até 3 (`packages/schemas/src/index.ts`). O livro também não diz o máximo de um aspecto depois do nível 1. Com máximo 3, os pontos passam a sobrar no nível 8 (19 pontos para 18 espaços). O exemplo de nível 10 supõe Introspecção maior que 3 para ter 8 cartas.

### Anotações

- Data e hora de cada nota, situação do texto, conflito, limite de 20.000 letras e de 500 notas. "Anotar" mostra as 3 últimas.
- Caderno com áreas, busca, nota fixada e edição ao lado da lista. "Anotar" grava de qualquer aba.
- **Exige backend:** a API guarda título, texto e data. Área e nota fixada são campos novos, a combinar com a branch `campanha-e-perfil`.

## O que as referências mostram

| Referência | O que aproveitar |
| --- | --- |
| [RPGpédia, ficha de Ordem 2](https://rpgpedia.com/) | Três colunas fixas: recursos, perícias e habilidades. Cada habilidade é um bloco próprio. |
| [D&D Beyond](https://www.dndbeyond.com/changelog/256-character-sheet-revamp) | Atributos em faixa no topo, molduras diferentes por função e abas só na área que muda. A equipe registrou quase 70% do uso em telas de computador. Nos comentários há queixa de listas curtas demais, com muita rolagem. |
| [Roll20, D&D 2024](https://blog.roll20.net/posts/introducing-the-new-roll20-dungeons-dragons-character-sheet) | Perícias sempre visíveis à esquerda e ações no centro. O modo compacto virou o padrão depois das opiniões dos usuários. |
| [Tidy 5e, no Foundry](https://foundryvtt.com/packages/tidy5e-sheet) | Retrato e identidade em um topo forte. Magias em linhas, com custo, tempo e alcance alinhados. |
| [CRUX, no Foundry](https://foundryvtt.com/packages/crux) | Retrato grande com os números em volta e favoritos à mão durante o combate. |

A área logada desses sites não foi aberta. A leitura vem das páginas públicas e das imagens que elas publicam.

## O que vem da branch `campanha-e-perfil`

O inventário leu o commit `b222b03`. Depois dele entraram as anotações do mestre (`3aa25ab`), que o inventário ainda lista como planejadas. Essa branch altera os mesmos arquivos de tela que o novo layout vai trocar. Implementar depois que ela entrar na `main`.

## Dados inventados

Machadinha, escudo, mochila, notas, condição, colegas, Peso morto, Bocejo, resolução das manifestações, graus das perícias e o modificador de Defesa.
