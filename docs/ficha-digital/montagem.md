# Montagem do site novo

Decisões aprovadas pelo dono em 24 e 25/12/2026 para trocar as telas atuais pelas do Dossiê vivo. Posição e conteúdo vêm dos [protótipos](prototipos/TELAS.md); o visual vem do [estilo de arte](design/estilo-de-arte.md) e das peças de `packages/ui/src/dossie`.

## Decisões

| Assunto | Decisão |
| --- | --- |
| Troca | Em dois blocos: telas da conta, depois a ficha inteira. O site antigo funciona até cada troca |
| Endereços | Rotas próprias, como `/personagens`. Links antigos (`#ler`, `#convite`, `#reset`, `#ficha`, `#mestre`, `#campanha`) continuam valendo |
| Tamanho | Cada tela cabe em 1919 × 909 sem rolar. No celular, a mesma tela funciona e pode rolar |
| Essência | A bancada abre no lugar das outras peças durante a edição |
| Campos e perícias | Ganham versão compacta |
| Painel de rolagem | [Proposta 1](design/painel-rolagem/README.md), a mesa no centro, escolhida pelo dono em 25/12/2026 |
| Dados 3D | Toda rolagem do site acontece na bandeja com os dados 3D já prontos (`packages/ui/src/caixa-dados`), com física de verdade. Bandeja, selo, física e dados não mudam |
| Rolagem livre | [Aprovada](design/painel-rolagem/rolagem-livre.jpg) em 25/12/2026. O jogador escolhe quais e quantos dados joga, sem ligação com uma ação. Não gasta recurso nem muda a ficha |
| Conjuntos de dados | O jogador escolhe entre Circuito e Astrolábio Arcano no próprio painel, ao lado do título dos dados. A escolha fica no aparelho e vale para todas as rolagens |
| Botão "Dados" | Sempre visível no alto da ficha, em qualquer aba. Abre a rolagem livre |
| Barra da ficha | Sem "Anotar" e sem "?" de atalhos |
| Convite aberto pelo mestre | "Voltar" no lugar de "Recusar" |
| Crachá de celular | Sem a roda de aspectos e sem o esquadrão |
| Entrar | Fica por último. Até haver desenho aprovado, um formulário simples |
| Salvar Personagem | Todas as seções da aba são salvas juntas |
| Anotações | Áreas iniciais: Sessões, Pessoas, Lugares, Pistas e Pendências. Dá para criar, renomear e excluir. Ao excluir uma área, as notas continuam em "Todas" |
| Desfazer | Volta várias ações em sequência e para na primeira edição da ficha |
| Rascunho | A criação reabre na etapa em que a pessoa parou |
| Sinal da Essência | Automático pelo efeito principal da manifestação. Nas cartas, usa o efeito primário do personagem. Texto sem correspondência recebe um símbolo padrão |
| Custo vazio | Aparece "?" e a carta ou manifestação não pode ser usada até ser preenchida |
| Custo de Ataque Poderoso e reações | Cobrado só na rolagem. "Usar" abre a rolagem |
| Limite de cartas | Só avisa. Naipes não têm limite |
| Dinheiro | Tem extrato |
| Colegas de campanha | O jogador vê só a miniatura |
| Níveis | Só o nível 1. Faltam regras no livro para os demais |
| Defender sem rolar | Quem tem Esquiva Instintiva ou Bloqueio Firme vê "Defender sem rolar · 1 PE" no painel ([p. 29](../../regras/05_habilidades/defesa.md)) |
| Forçar Limites | Cobrado só na rolagem ([p. 33](../../regras/05_habilidades/adaptacao.md)) |
| Vantagem e desvantagem | Sem seletor no painel. O livro não traz regra geral |
| Símbolos dos efeitos | Os 17 estão [aprovados](design/sinais-dos-efeitos/README.md) |
| Padrão das telas | Barra no alto, moldura e título grande, como em Personagens e Campanhas |
| Nova campanha | O campo mostra "Nome da campanha" |
| Crachá no celular | Versão baixa, com foto, nome e medidores lado a lado. No computador não muda |

## Onde fica cada coisa

- `packages/rules`: toda regra de jogo, em funções puras e testadas.
- `apps/web/app/_rotas`: endereços, acesso e a lista de telas que abrem sem conta (`telas.ts`).
- `apps/web/rede`: pedidos à API.
- `apps/web/ficha`: sessão da ficha (fila, conflito, desfazer, histórico, prévia, rolagem em espera), sem visual.
- `apps/web/traducao`: funções puras que transformam a ficha nas propriedades das peças.
- `apps/web/telas`: uma pasta por tela, com partes em componentes separados.
- `packages/ui/src/dossie`: peças visuais, sem regra de jogo.

## Ordem

1. Base, em paralelo: sessão da ficha, regras, API, design system e imagem do painel de rolagem.
2. Rotas, tradução e conferência automática em 1919 × 909.
3. Telas da conta: Personagens, Campanhas, Convite, Compartilhar, Anotações e Perfil. Depois a troca das que não ficam dentro da ficha. Compartilhar, Anotações e Perfil são partes da ficha e entram no ar com ela.
4. Painel de rolagem e telas da ficha: Jogar, Personagem, Essência, Mochila, Criação, Campanha e Mestre. Depois a troca.
5. Entrar, retirada das telas antigas e verificação geral.

## Andamento e decisões tomadas durante a montagem

O dono pediu, em 25/12/2026, para seguir sem perguntas. As decisões abaixo seguem a recomendação e esperam a revisão dele.

| Página | Situação |
| --- | --- |
| Personagens, Campanhas, Convite, Perfil, Anotações, Compartilhar, painel de rolagem, Personagem, Jogar, Essência, Mochila, Criação, telas da Campanha, leitura da ficha (link e mestre), notas do mestre, Entrar e Nova senha | Montadas |

| Assunto | Decidido sem o dono |
| --- | --- |
| Botão de rolar na Jogar | "Rolar Conjuração" vira o botão grande. O dono não achou o texto sublinhado da vitrine |
| Aba Personagem | Só leitura para PV, PE, Sobrecarga e "Usar". Essas ações ficam na Jogar |
| Cartas levadas | O texto do livro (p. 9) ganha uma nota com a regra de 18/12/2026, o dobro da Introspecção |
| Dano | Rolado na bandeja depois do acerto, sem custo. Vai para o texto do painel, não para o histórico |
| Crítico, desarmado e Ataque Poderoso com dados diferentes | Só texto: o livro não traz a conta |
| Forçar Limites | Uma vez por rodada enquanto a página está aberta. Guardar a marca exige mudar o formato da ficha |
| Rolagem livre | Até 10 dados por vez, limite medido na bandeja |
| Conjurar sem rolar | Continua como ação secundária: cobra o custo do resultado marcado, sem dados |
| Edição da Essência | Grava na hora, como as outras edições, e o Desfazer para nela |
| Bancada de manifestação | Salvar fica fora do Desfazer, como o resto da aba. Excluir pede confirmação |
| Dinheiro | Caixa e extrato abrem em popup. O saldo fica no botão do alto da Mochila |
| Mochila | Toda mudança entra no histórico e pode ser desfeita |
| Criação, etapa 4 | No computador, as 36 habilidades aparecem em listas, com o texto ao lado |
| Criação, etapa 7 | "Concluir" carimba e abre a ficha em Jogar. Cada pendência leva à sua etapa |
| Campanha do jogador | Retirar a ficha pede confirmação. Ao trocar, a nova entra antes de a antiga sair |
| Painel do mestre | Atualiza sozinho a cada 30 s, só com a aba visível |
| Ficha em leitura | Link e mestre usam a mesma tela. Tocar em perícia, reação ou arma abre a explicação, sem gravar nada. Só o mestre tem "Dados" |
| Dinheiro em leitura | Mostra saldo e capacidade; extrato e lista de ajustes não aparecem |
| Notas do mestre | Coluna à direita no painel da campanha. Cada nota pode ser ligada a um personagem |
| Muitas fichas no painel do mestre | Duas colunas de cartões, com rolagem dentro da área |
| Entrar e Nova senha | Formulário simples com as peças prontas. O visual fica separado da lógica para trocar depois |
| Recuperar senha | A mensagem é a mesma exista ou não a conta. O convite pendente não acompanha o link do e-mail |
| Tablet e notebook | Até 1199 px, Personagem, Mochila e Criação se empilham como no celular. Em notebook, a Mochila rola. Em 1919 × 909 nada muda |
| Toque nos cartões | O crachá, o rascunho, a própria ficha na campanha e a habilidade que só se lê respondem no cartão inteiro, com um toque. Duplicar e Excluir ficam sempre à vista no toque |
| Nova nota | Enquanto o servidor não cria a nota, a anterior sai da folha, para nada ser escrito nela sem querer |
| Tamanho no toque | Botões novos ou corrigidos com 44 px e campos com 16 px, para o iPhone não aproximar a tela |

### Troca para o site novo

- Feito em 25/12/2026: o dono aprovou a troca, e todas as telas de `telas.ts` estão ligadas, com as cores novas no aplicativo e na página sem internet.
- Feito em 25/12/2026: backup, migração testada numa cópia e site novo no Docker e no ngrok. Para voltar, as imagens antigas têm a etiqueta `antes-dossie`.
- Feito em 25/12/2026: as telas antigas e os testes delas saíram do código, com a aprovação do dono. A raiz `/` só redireciona: abre Personagens, ou a tela de um link antigo (`/#convite`, `/#ler`, `/#reset`).
- Conferir em celular real, Safari, Firefox e leitor de tela, e o envio de e-mail da nova senha.
- A suíte das telas novas cria mais de 150 contas em 10 minutos e esbarra no limite da API: rode computador e celular em separado.
