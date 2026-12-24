# Inventário do front-end da ficha digital

[Protótipos](README.md) · [Design system](../../../DESIGN.md) · [Plano](../plano.md)

Lista de conferência do redesenho na direção B, Mão de cartas. Cada linha numerada é uma função que o produto tem hoje ou tem planejada.

**Fonte:** branch `campanha-e-perfil`, commit `b222b03` (painel do mestre incluído). Protótipo: `app.js` do worktree, sem commit. Nada foi executado: tudo vem da leitura do código. O que é dedução está marcado com **(inferido)**.

**Caminhos abreviados nas referências**

| Abreviação | Caminho |
| --- | --- |
| `page.tsx` `editor.tsx` `campaigns.tsx` `notes.tsx` `profile.tsx` `autosave.ts` `client.ts` `image.ts` `layout.tsx` `base.css` | `apps/web/app/` |
| `sw.js` `offline.html` | `apps/web/public/` |
| `manifest/route.ts` · `proxy/route.ts` | `apps/web/app/manifest.webmanifest/route.ts` · `apps/web/app/api/[...path]/route.ts` |
| `Desktop.tsx` `SheetEditor.tsx` `Session.tsx` `Character.tsx` `Essence.tsx` `Inventory.tsx` `Panels.tsx` `AspectWheel.tsx` `common.tsx` `kept.ts` `layout.ts` `mesa.ts` `sections.ts` `sheet.css` `desktop.css` | `packages/ui/src/` |
| `rules/…` · `schemas.ts` · `catalog.ts` | `packages/rules/src/` · `packages/schemas/src/index.ts` · `packages/catalog/src/index.ts` |

**Estado:** MAIN = já existe na main. NOVO = só na branch. PLANEJADO = sem tela na branch.

---

## 1. Mapa de telas

O endereço decide a tela, pelo `#` (`page.tsx:177-223`). Ordem de prioridade: `#ler=` (sem login) · abrindo · erro · entrada (sem sessão ou `#reset=`) · `#ficha=` · `#convite=` · `#mestre=` · `#campanha=` · `#campanhas` · lista.

| Tela | Como se chega | Para onde vai | Estado | arquivo:linha |
| --- | --- | --- | --- | --- |
| T01 Abrindo / falha ao abrir | Primeira carga | Entrada, lista ou a rota pedida | MAIN | `page.tsx:211-212` |
| T02 Entrar | Sem sessão; depois de Sair; depois de trocar a senha | Lista (ou convite pendente), T03, T04 | MAIN | `page.tsx:43-101` |
| T03 Criar conta | "Criar conta" em T02 | Lista ou convite; volta a T02 | MAIN | `page.tsx:73,87,94` |
| T04 Recuperar senha | "Esqueci a senha" | Fica na tela com aviso; volta a T02 | MAIN | `page.tsx:59-61,90` |
| T05 Definir nova senha | Link do e-mail `#reset=token`, mesmo com sessão aberta | T02 com aviso | MAIN | `page.tsx:44,62-65,213` |
| T06 Moldura da conta (barra, áreas, instalar) | Envolve T07 a T11 | Personagens, Campanhas, Sair | MAIN; áreas NOVO | `page.tsx:104-126` |
| T07 Lista de personagens (e vazia) | Rota sem `#` | Ficha (T15 ou T23) | MAIN; retrato NOVO | `page.tsx:128-175` |
| T08 Campanhas | Área "Campanhas" (`#campanhas`) | T09, T10, T11 | NOVO | `campaigns.tsx:29-73` |
| T09 Convite | `#convite=CÓDIGO` ou "Entrar com código" | T10, ou T08 ao recusar | NOVO | `campaigns.tsx:249-294` |
| T10 Campanha, visão do jogador | Cartão em T08 ou após entrar | T08 (ao sair) | NOVO | `campaigns.tsx:115-189` |
| T11 Campanha, painel do mestre | Cartão em T08 ou após criar | T37; T08 (ao excluir) | NOVO | `campaigns.tsx:102-113,158-164,190-216` |
| T12 Moldura da ficha (barra, salvamento, falhas) | `#ficha=ID` | "Fichas" volta à lista | MAIN | `editor.tsx:79-276` |
| T13 Compartilhar | Celular: menu da ficha. Computador: botão da barra | Fecha sobre a ficha | MAIN; texto novo | `editor.tsx:43-77` |
| T14 Histórico | Celular: menu da ficha. Computador: botão da barra | Fecha sobre a ficha | MAIN | `editor.tsx:225-230,255-257` |
| T15 Criação: moldura | Ficha em rascunho | Etapas 1 a 7, lista | MAIN | `SheetEditor.tsx:189-234`, `Desktop.tsx:92-131` |
| T16 Etapa 1 · Perfil | Abrir rascunho (sempre começa aqui) | Etapa 2 | MAIN; nome, imagem e história NOVO | `SheetEditor.tsx:220,228` |
| T17 Etapa 2 · Atributos e aspectos | Navegação de etapas | Qualquer etapa | MAIN | `SheetEditor.tsx:221` |
| T18 Etapa 3 · Perícias | idem | idem | MAIN | `SheetEditor.tsx:222` |
| T19 Etapa 4 · Habilidades | idem | idem | MAIN; regras NOVO | `SheetEditor.tsx:223` |
| T20 Etapa 5 · Essência e cartas | idem | idem | MAIN | `SheetEditor.tsx:224` |
| T21 Etapa 6 · Equipamentos | idem | idem | MAIN; proficiências NOVO | `SheetEditor.tsx:225` |
| T22 Etapa 7 · Revisão | idem | Ficha em jogo | MAIN | `SheetEditor.tsx:57-75` |
| T23 Ficha em jogo: moldura | "Concluir criação" ou abrir ficha ativa (abre em Resumo) | Abas, Mesa, menu, lista | MAIN | `SheetEditor.tsx:187-217`, `Desktop.tsx:72-134` |
| T24 Aba Resumo | Aba 1 | | MAIN; identidade saiu (NOVO) | `SheetEditor.tsx:200-205`, `Desktop.tsx:187-193` |
| T25 Aba Testes | Aba 2 | | MAIN | `Session.tsx:229-241`, `Desktop.tsx:195-215` |
| T26 Aba Combate | Aba 3 | | MAIN; opções de ataque NOVO | `SheetEditor.tsx:207`, `Desktop.tsx:217-263` |
| T27 Aba Essência | Aba 4 | | MAIN | `Essence.tsx:111-166` |
| T28 Aba Mochila | Aba 5 | | MAIN; proficiências NOVO | `Inventory.tsx:100-131` |
| T29 Aba Perfil | Aba 6 | | NOVO | `SheetEditor.tsx:212-216`, `Desktop.tsx:108-114` |
| T30 Aba Anotações | Aba 7, só para quem é dono | | NOVO | `editor.tsx:270-273`, `notes.tsx:75-141` |
| T31 Mesa (computador, 1024 px ou mais) | Fixa a partir de 1280; botão "Mesa · Rodada N" ou uma ação | Fecha com "Fechar Mesa" ou Esc | MAIN; fechar e anotar NOVO | `Desktop.tsx:341-392` |
| T32 Modo de edição por painel | "Editar" em Atributos, Aspectos, Habilidades ou Perícias | Salvar ou Cancelar | MAIN | `Panels.tsx:20-41` |
| T33 Ficha pronta reaberta (legado) | Só fichas reabertas por versão antiga | Concluir ou cancelar edição | MAIN | `editor.tsx:205,259-263` |
| T34 Leitura por link | `#ler=token`, sem login | "Início" só na tela de erro | MAIN; Perfil NOVO | `editor.tsx:30-39` |
| T35 Sem conexão e instalação | Abrir sem rede; botão instalar | Recarrega | MAIN | `offline.html:1-8`, `page.tsx:16-38` |
| T36 (número reservado) | O painel do mestre com vitais agora é parte de T11 | — | NOVO | `campaigns.tsx:102-113` |
| T37 Ficha lida pelo mestre (`#mestre=campanha/ficha`) | Cartão do painel em T11 | "Campanha" volta a T11 | NOVO | `campaigns.tsx:221-247`, `page.tsx:216-219` |
| T38 Anotações do mestre | Dentro da campanha | | PLANEJADO (tarefa 11) | — |

**Sem tela hoje:** migração de versão das regras (Q45, `plano.md`); renomear campanha (a API tem `PATCH`, `apps/api/src/campaigns.ts:158`); reabrir ficha pronta (rota removida); mostrar ou trocar a própria conta (não há tela no código lido).

---

## 2. Tela por tela

Limites gerais dos campos (`common.tsx:62-91`): texto de uma linha, 120 caracteres; texto longo, 1000; número, 0 a 9999 salvo indicação, inteiro salvo "decimal". Número apagado vira o mínimo (ou "Pendente" se opcional). Componentes: número `common.tsx:69-78`, lista `common.tsx:81-86`, caixa `common.tsx:88-90`, − + `common.tsx:92-98`, adicionar `common.tsx:99-103`. Somente leitura deixa texto e número `readOnly`, e caixas e listas desabilitadas. `Add` e `Delete` somem na leitura. Todo `Delete` pede "Remover {nome}?" (`common.tsx:104-108`).

### T01 · Abrindo e falha ao abrir

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F01-01 | Espera inicial | Ícone e "Abrindo fichas…" | | carregando | `page.tsx:211` |
| F01-02 | Falha ao consultar a sessão | Mensagem e botão "Tentar novamente" | 401 não é erro: vai para Entrar | erro | `page.tsx:200,212` |
| F01-03 | Registro do app | Registra o service worker em produção | Falha é ignorada | | `page.tsx:193` |

### T02 a T05 · Entrada, cadastro e recuperação

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F02-01 | Capa | Emblema, "A Convergência", "RPG", painel "Ficha de personagem" | | | `page.tsx:74-84` |
| F02-02 | Título do modo | Entrar · Criar conta · Recuperar senha · Definir nova senha | | | `page.tsx:73,86` |
| F02-03 | Campo Nome do jogador | Só no cadastro | Obrigatório, 1 a 100 | erro "Informe o nome." | `page.tsx:50,87` |
| F02-04 | Campo E-mail | Todos menos nova senha | E-mail válido; API: até 254, minúsculas | erro "Informe um e-mail válido." | `page.tsx:51,88` |
| F02-05 | Campo Senha | Todos menos recuperar. Preenchimento automático atual ou nova | 8 a 128. Sem "mostrar senha" nem confirmação | erro "Use pelo menos 8 caracteres." | `page.tsx:52,89` |
| F02-06 | "Esqueci a senha" | Vai para Recuperar senha e limpa o formulário | | | `page.tsx:55,90` |
| F02-07 | Erro do formulário | Um erro por vez (servidor, nome, e-mail, senha) | "E-mail ou senha incorretos." · "Este e-mail já está em uso." · "Muitas tentativas. Aguarde alguns minutos." (10 por e-mail em 10 min; 4 na recuperação) | erro | `page.tsx:91`, `apps/api/src/security.ts:105` |
| F02-08 | Aviso de sucesso | Região `status` | "Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação." · "Senha atualizada. Entre com a nova senha." | | `page.tsx:61,65,92` |
| F02-09 | Enviar | "Entrar" / "Criar conta" / "Enviar link" / "Definir nova senha". Enter envia | | carregando "Aguarde…", desabilitado | `page.tsx:93` |
| F02-10 | "Criar conta" (secundário) | Só em Entrar | | | `page.tsx:94` |
| F02-11 | "Voltar para entrar" | Limpa o `#` e volta | | | `page.tsx:95` |
| F02-12 | Link de recuperação inválido | "Este link de recuperação é inválido ou expirou. Volte e peça um novo em Esqueci a senha." | Link vale 30 min | erro | `page.tsx:71` |
| F02-13 | Instalar | "Instalar no celular" abaixo do formulário | Ver T35 | some se instalado | `page.tsx:98` |
| F02-14 | Convite pendente | O convite fica em `sessionStorage` e volta depois de entrar ou cadastrar. A tela de entrada não o menciona | | | `page.tsx:202-209` |

Sessão dura 14 dias (`apps/api/src/auth.ts:23`).

### T06 · Moldura da conta

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F06-01 | Barra | Marca "A Convergência"; no computador, nome da conta | | | `page.tsx:40-42,118` |
| F06-02 | Sair | Encerra a sessão, limpa o cache e recarrega em `/`. Sem confirmação | | erro em alerta | `page.tsx:108-121` |
| F06-03 | Áreas | Links "Personagens" e "Campanhas", com a atual marcada | | | `page.tsx:116,120` |
| F06-04 | Erro de saída | Alerta acima do conteúdo | | erro | `page.tsx:121` |
| F06-05 | Instalar | No computador, "Instalar aplicativo" | | | `page.tsx:123` |

### T07 · Lista de personagens

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F07-01 | Título e subtítulo | "Personagens". Celular: "nome · Primeiro playtest". Computador com fichas: "N em jogo · N rascunhos" | | | `page.tsx:161` |
| F07-02 | Criar personagem | Cria rascunho vazio e abre a etapa 1 | | desabilitado enquanto age | `page.tsx:162` |
| F07-03 | Erro de ação | Alerta (criar, duplicar, excluir) | | erro | `page.tsx:164` |
| F07-04 | Carregando | "Procurando fichas…" | | carregando | `page.tsx:165` |
| F07-05 | Falha na lista | Só o botão "Tentar novamente", sem mensagem | | erro | `page.tsx:165` |
| F07-06 | Vazio | Emblema, "Seu primeiro recruta" e texto explicativo | | vazio | `page.tsx:166-170` |
| F07-07 | Cartão | Tarja "Nível 1 · patente" ou "Rascunho"; nome ou "Novo personagem" | | | `page.tsx:145-153` |
| F07-08 | Miniatura do retrato | 320×320 quando há imagem | NOVO | | `page.tsx:149` |
| F07-09 | Roda miniatura | Só no computador, decorativa | | | `page.tsx:150` |
| F07-10 | Resumo do cartão | Rascunho: "Continuar criação". Celular: PV, PE, Sobrecarga atuais. Computador: atual / máximo e esquadrão ou "Sem esquadrão" | Máximos calculados no aparelho | | `page.tsx:139-144` |
| F07-11 | Abrir ficha | O cartão é um botão | | | `page.tsx:148` |
| F07-12 | Duplicar | Cria cópia e a abre. Leva Perfil e imagem; não leva histórico, links, anotações nem campanha | | desabilitado enquanto age | `page.tsx:155` |
| F07-13 | Excluir | Confirma "Excluir {nome \| este rascunho} e todo o seu histórico?" | Apaga também Perfil e anotações e tira da campanha (Q61), sem a pergunta dizer | desabilitado enquanto age | `page.tsx:156` |
| F07-14 | Rascunhos separados | Só no computador: subtítulo "Rascunhos" | | | `page.tsx:170-173` |

### T08 · Campanhas (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F08-01 | Título | "Campanhas" e nome da conta | | | `campaigns.tsx:46` |
| F08-02 | Erro dos formulários | "Informe o nome da campanha." / "Informe o código do convite." / erro do servidor | | erro | `campaigns.tsx:36,42,47` |
| F08-03 | Nova campanha | Campo "Nome da campanha" + "Criar campanha"; abre a campanha criada | 1 a 80 caracteres | desabilitado enquanto cria | `campaigns.tsx:49-54` |
| F08-04 | Entrar com código | Campo "Código do convite" + botão; limpa hífen e espaço, põe em maiúsculas e abre T09 | até 40 digitados; código de 8 | | `campaigns.tsx:39-44,55-60` |
| F08-05 | Lista | "Suas campanhas": tarja "Mestre" ou "Jogador" e botão com o nome | | carregando "Procurando campanhas…"; erro com "Tentar novamente" (sem mensagem); vazio "Você ainda não participa de nenhuma campanha." | `campaigns.tsx:62-71` |

### T09 · Convite (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F09-01 | Espera | "Abrindo convite…" | | carregando | `campaigns.tsx:267` |
| F09-02 | Convite inválido | "Convite inválido ou trocado pelo mestre." + "Voltar" | 404 apaga o convite guardado | erro | `campaigns.tsx:255-258,269-274` |
| F09-03 | Outra falha | Mensagem + "Tentar novamente" + "Voltar" | Limite de tentativas: 20 em 10 min | erro | `campaigns.tsx:273-274` |
| F09-04 | Dados | Nome da campanha e "Mestre: nome" | | | `campaigns.tsx:281-282` |
| F09-05 | Aviso de acesso | "O mestre poderá ler as fichas que você levar, incluindo o Perfil. Suas anotações continuam só suas." | | | `campaigns.tsx:283` |
| F09-06 | Entrar na campanha | Entra e abre T10. Sem levar ficha ainda | Mestre recebe "Você é o mestre desta campanha." | erro em alerta; desabilitado | `campaigns.tsx:284-289` |
| F09-07 | Recusar / Voltar | Apaga o convite guardado e vai para Campanhas | | | `campaigns.tsx:263-266,290` |

### T10 · Campanha do jogador (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F10-01 | Abrir | "Abrindo campanha…" | | carregando | `campaigns.tsx:135-138` |
| F10-02 | Campanha inacessível | Alerta; "Tentar novamente" só se não for 404 | No 404 nada do cache é mostrado | erro | `campaigns.tsx:133-137` |
| F10-03 | Cabeçalho | Nome e "Mestre: nome" | | | `campaigns.tsx:152-155` |
| F10-04 | Erro de ação | Alerta. Ex.: "Esta ficha já está em outra campanha. Retire-a de lá primeiro." | | erro | `campaigns.tsx:156` |
| F10-05 | Personagens na campanha | Cartão com miniatura, personagem e jogador. Colegas: só isso. Os próprios em rascunho: "Rascunho" | | vazio "Nenhum personagem ainda." | `campaigns.tsx:89-99,158-159,164-165` |
| F10-06 | Retirar | Só nas próprias fichas. **Sem confirmação** | | desabilitado enquanto age | `campaigns.tsx:166-169` |
| F10-07 | Levar ficha | Lista "Ficha" (opção "Escolha uma ficha"; rascunhos com "· Rascunho") + botão | Uma ficha por campanha | vazio "Nenhuma ficha para levar. Crie uma em Personagens."; botão desabilitado sem escolha | `campaigns.tsx:173-186` |
| F10-08 | Sair da campanha | Confirma "Sair da campanha X? Suas fichas deixam a campanha e continuam na sua conta." | | desabilitado | `campaigns.tsx:141-144,187-189` |

### T11 · Campanha do mestre (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F11-01 | Cabeçalho | Nome e "Você é o mestre" | | | `campaigns.tsx:154` |
| F11-02 | Personagens | Um cartão por ficha: miniatura, personagem, jogador. O cartão é um botão que abre a ficha (T37) | | vazio "Nenhum personagem ainda." | `campaigns.tsx:89-99,158-164` |
| F11-09 | Situação no cartão | PV, PE, Sobrecarga (atual/máximo), Defesa | | rascunho: "Em criação" | `campaigns.tsx:102-111` |
| F11-10 | Condições no cartão | "Condições: nome, nome" | só as que estão em vigor | some se não houver | `campaigns.tsx:112` |
| F11-11 | Atualização do painel | Sozinho a cada 30 s com a aba visível e ao voltar; o jogador não tem isso | uma requisição; miniaturas não são pedidas de novo | falha passageira mantém o painel **(inferido)** | `campaigns.tsx:119-126`, `editor.tsx:25-28` |
| F11-03 | Link do convite | Campo só leitura (seleciona ao focar) + "Copiar link" | `…/#convite=CÓDIGO` | "Link copiado." / "Selecione o texto e copie." | `campaigns.tsx:75-87,193` |
| F11-04 | Código do convite | Campo + "Copiar código" | 8 caracteres | "Código copiado." / mesma falha | `campaigns.tsx:194` |
| F11-05 | Trocar convite | Confirma "Trocar o convite? O link e o código atuais deixam de funcionar." | | desabilitado | `campaigns.tsx:195-198` |
| F11-06 | Jogadores | Nomes dos membros | | vazio "Ninguém entrou ainda." | `campaigns.tsx:201-205` |
| F11-07 | Remover jogador | Botão "Remover {nome}". Confirma: fichas saem e o convite é trocado | | desabilitado | `campaigns.tsx:206-209` |
| F11-08 | Excluir campanha | Confirma: anotações de mestre apagadas; fichas ficam com os jogadores | | desabilitado | `campaigns.tsx:213-215` |

### T12 · Moldura da ficha, salvamento e falhas

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F12-01 | Voltar "Fichas" | Pergunta se há rascunho de painel; tenta enviar o pendente; se sobrar, pergunta "Ainda há mudanças sem confirmação. Voltar à lista e retomar depois?" | | | `editor.tsx:206-214,233` |
| F12-02 | Marca | Só no computador | | | `editor.tsx:234` |
| F12-03 | Estado do salvamento | Texto e ícone (salvo, salvando, falhou) | "Abrindo…", "Salvando…", "Alterações salvas", "Aguardando reconexão", "Falha ao salvar" | `status` | `editor.tsx:84,235` |
| F12-04 | Botão Compartilhar (computador) | Abre ou fecha na coluna direita | | desabilitado até a ficha carregar | `editor.tsx:237` |
| F12-05 | Botão Histórico (computador) | idem | | idem | `editor.tsx:238` |
| F12-06 | Menu da ficha (celular) | Botão de ícone "Menu da ficha". Abre painel "Ficha · versão" com Compartilhar, Histórico e Desfazer | | | `editor.tsx:239,253-258` |
| F12-07 | Armazenamento local indisponível | "Armazenamento local indisponível. Aguarde o salvamento antes de sair." | | aviso | `editor.tsx:242` |
| F12-08 | Faixa de falha | Alerta com a mensagem, ou "Alterações pendentes. Tentaremos novamente ao recuperar a conexão." | | erro / pendente | `editor.tsx:243-244` |
| F12-09 | Recarregar | Quando a ficha não abriu | O estado fica "Abrindo…" | erro de carga | `editor.tsx:162,245` |
| F12-10 | Tentar novamente | Reenvia a fila | | sem conexão | `editor.tsx:246` |
| F12-11 | Conflito | "Revise a ficha antes de descartar a cópia local." Ficha fica somente leitura | Qualquer resposta 4xx | bloqueado | `editor.tsx:137-140,247,264` |
| F12-12 | Baixar cópia local | Baixa `ficha-local.json` | | | `editor.tsx:248` |
| F12-13 | Usar versão do servidor | Confirma "Descartar as mudanças locais pendentes…", apaga a fila e recarrega | | | `editor.tsx:215-221,249` |
| F12-14 | Fechar aviso | Fecha mensagem que não é conflito | | | `editor.tsx:250` |
| F12-15 | Desfazer | Confirma "Desfazer “ação”?" | Só a última ação, sem alterações posteriores | "Não foi possível consultar o histórico. Tentando de novo." · "Nenhuma ação disponível para desfazer." | `editor.tsx:196-204` |
| F12-16 | Desfazer no menu (celular) | Aparece só se a última entrada pode ser desfeita | | desabilitado com fila ou rascunho | `editor.tsx:256` |
| F12-17 | Sair da página | O navegador pergunta se há fila ou rascunho de painel | `beforeunload` | | `editor.tsx:166-168` |
| F12-18 | Trocar de endereço com rascunho | "Descartar a edição sem salvar?" | | | `page.tsx:182-187` |

### T13 · Compartilhar

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F13-01 | Texto | "Quem tiver o link poderá ler esta ficha e o Perfil, com imagem e história, até você revogá-lo. Copie o link assim que gerar." | | | `editor.tsx:66-67` |
| F13-02 | Gerar link de leitura | Cria link novo | O endereço só aparece nesta sessão; não dá para ler depois | desabilitado enquanto age | `editor.tsx:56-59,68` |
| F13-03 | Endereço | Campo "Link de leitura", só leitura, seleciona ao focar | `…/#ler=token` | | `editor.tsx:69-70` |
| F13-04 | Copiar | Copia | | "Link copiado." / "Selecione o endereço e copie o texto." | `editor.tsx:71` |
| F13-05 | Erro e situação | Alerta e `status` | | "Link revogado." | `editor.tsx:73-74` |
| F13-06 | Links ativos | Data e hora de cada um | | vazio: nada é mostrado | `editor.tsx:44,75` |
| F13-07 | Revogar | **Sem confirmação** | | desabilitado | `editor.tsx:75` |

### T14 · Histórico

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F14-01 | Lista completa | Ação e data, da mais nova para a mais antiga | Sem paginação. Edições comuns de campo não entram (`apps/api/src/characters.ts:246-257`) | vazio "Nenhuma ação registrada." | `editor.tsx:225,257` |
| F14-02 | Fechar (computador) | "Fechar Histórico" / "Fechar Compartilhar" | | | `Desktop.tsx:367-370` |
| F14-03 | Textos registrados | Ex.: "PV 17 → 13", "Reflexos · 18 (12 + 6)", "Conjurar X · Sucesso · −5 PE", "Entrada de 10 · motivo", "Avançar rodada", "Avançar cena", "Encerrar X", "Atributos editados", "Desfeita · …", "Criação concluída" | | | `Session.tsx:32,153`, `Essence.tsx:30`, `rules/section.ts:6-9` |

### T15 · Criação: moldura

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F15-01 | Cabeçalho | Celular: nome da etapa e "Etapa N / 7". Computador: nome do personagem e "Criação · etapa N de 7" | A etapa não é lembrada ao recarregar | | `SheetEditor.tsx:103,189-192`, `Desktop.tsx:74-77` |
| F15-02 | Progresso (celular) | Sete botões numerados; passadas sombreadas. Ir a qualquer etapa | Nome só no rótulo acessível | etapa atual marcada | `SheetEditor.tsx:196` |
| F15-03 | Etapas (computador) | Número, nome, "falta N" ou marca "completa" (etapas 1 a 5 sem pendência; a 6 não ganha marca) | | | `Desktop.tsx:265-275` |
| F15-04 | Voltar / Continuar | Celular: "Voltar", "Continuar". Computador: nome da etapa anterior, "Continuar para X" | Nada bloqueia avançar | | `SheetEditor.tsx:229-232`, `Desktop.tsx:127-130` |
| F15-05 | Faixa de totais (celular) | PV, PE, Defesa, Sobrecarga máximos, fixos no topo. Tocar abre as parcelas | | | `SheetEditor.tsx:77-96` |
| F15-06 | Parcelas de um total | Nome, página, sinal, total, "Fechar" | | | `SheetEditor.tsx:45-55` |
| F15-07 | Valores e pendências (computador) | "Falta nesta etapa" (ou "Nada pendente."), fórmulas, detalhe "Parcelas de cada total", avisos. Na Mesa; abaixo de 1280, na lateral | | | `Desktop.tsx:92-93,278-289,290-298` |
| F15-08 | Erro de limite | "Confira o campo X. O valor excede os limites da ficha." | | erro | `SheetEditor.tsx:178-182,193`, `Desktop.tsx:98` |
| F15-09 | Salvamento | Cada mudança salva sozinha (450 ms) | | | `editor.tsx:185-192` |

### T16 · Etapa 1, Perfil (também o painel Identificação da aba Perfil)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F16-01 | Nome | Campo "Nome" | 80. Pendência "Informe o nome do personagem." | só leitura | `Character.tsx:13`, `rules/index.ts:25` |
| F16-02 | Jogador | Campo | 120 | | `Character.tsx:14` |
| F16-03 | Patente | Campo livre | Padrão "Recruta" | | `Character.tsx:16` |
| F16-04 | Esquadrão | Campo, dica "Sem designação" | 120 | | `Character.tsx:17` |
| F16-05 | Motivação | Texto longo, dica "O que levou seu agente ao ECEE?" | 1000 | | `Character.tsx:19` |
| F16-06 | Nota de criação | "Todos começam como recrutas de nível 1. O esquadrão é escolhido após a Missão de Desígnio." | | só na criação | `Character.tsx:20` |
| F16-07 | Imagem, descrição e história | Mesmos painéis de T29, abaixo | Opcionais, sem pendência | | `SheetEditor.tsx:228`, `Desktop.tsx:126` |

### T17 · Etapa 2, Atributos e aspectos (também os painéis do Resumo)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F17-01 | Saldo de atributos | "Distribua 4 pontos · Máximo 3" e "Restam N" | | | `Character.tsx:32` |
| F17-02 | Excesso de atributos | Alerta com quantos sobram; nada é apagado | | erro | `Character.tsx:33` |
| F17-03 | Atributos | Sigla desenhada, − valor +, dado (d4 a d10 ou "—") | 1 a 3. Ser é calculado, sem controle | botão desabilitado no limite | `Character.tsx:35-42` |
| F17-04 | Nota do Ser | Fórmula e "PE calculados com o Ser: 2 + 2 × N." | | | `Character.tsx:45,47` |
| F17-05 | Atributo de Sobrecarga | Lista "Escolha um atributo" + os seis | Obrigatório | | `Character.tsx:46` |
| F17-06 | O que cada atributo define? | Detalhe expansível | | também em jogo | `Character.tsx:49` |
| F17-07 | Saldo de aspectos | "Toque em / Selecione um setor · 5 pontos, máx. 2" e "Restam N" | | | `Character.tsx:66` |
| F17-08 | Excesso de aspectos | Alerta do total e um por aspecto acima de 2 | | erro | `Character.tsx:67-68` |
| F17-09 | Roda | Desenho clicável; um anel por ponto | Teclado usa os botões abaixo | | `Character.tsx:71`, `AspectWheel.tsx:21-35` |
| F17-10 | Botões dos setores | Nome e valor dos seis aspectos | | selecionado | `Character.tsx:72-74` |
| F17-11 | Detalhe do aspecto | Nome, descrição, − + pontos (criação/edição) | 0 a 2, respeitando o saldo. Recalcula os aspectos de treinamento | | `Character.tsx:76-78`, `Character.tsx:59-63` |
| F17-12 | Habilidades do aspecto | Lista nível · nome; apagada se falta nível; marca "aprendida" | | | `Character.tsx:79-80` |
| F17-13 | Como os valores foram calculados? (celular) | Ser, PV, PE, Defesa, Sobrecarga, parcelas, avisos | | | `SheetEditor.tsx:32-43,221` |

### T18 · Etapa 3, Perícias (também a edição de Perícias)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F18-01 | Aspectos de treinamento | Seis caixas "nome (pontos)" | Três; maiores obrigatórios e travados; só o empate é escolha | desabilitado | `Character.tsx:96-99` |
| F18-02 | Total | "Perícias · N de 7+Cognição" e "Selecionadas em grau 2: N/2." | | | `Character.tsx:100-101` |
| F18-03 | Grupos de vagas | Combate obrigatório (1: Luta, Conjuração, Pontaria), Defesa obrigatória (1: Determinação, Reflexos, Resistência), Vagas de aspecto (5), Escolhas livres (Cognição) com "N / máx" | Sem repetir perícia | alerta se passar | `Character.tsx:89-95,106-107` |
| F18-04 | Perícia escolhida | Nome (em alerta se não cabe na vaga) | | | `Character.tsx:108-109` |
| F18-05 | Grau 2 | Caixa "Grau 2 em X" | Exatamente 2 | desabilitado quando já há 2 | `Character.tsx:110` |
| F18-06 | Retirar perícia | Botão, sem confirmação | | | `Character.tsx:111` |
| F18-07 | Escolher · grupo | Lista que adiciona a perícia | Some com o grupo cheio | | `Character.tsx:113` |
| F18-08 | Descrições das perícias | Detalhe com as 26 | | | `Character.tsx:116` |

### T19 · Etapa 4, Habilidades (também a edição de Habilidades)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F19-01 | Contador | "Habilidades · N de 3" | | | `Character.tsx:126` |
| F19-02 | Escolhidas | Nome e "Retirar", sem confirmação | | | `Character.tsx:127-130` |
| F19-03 | Vínculo | Lista "Carta ou manifestação vinculada" para Afinidade, Eficiência (cartas conhecidas) e Despertar Simples (manifestações) | | vazio "Cadastrar e vincular na etapa/na aba Essência" | `Character.tsx:131` |
| F19-04 | Filtrar por aspecto | "Com nível suficiente" (padrão), "Todos os aspectos", cada aspecto | | | `Character.tsx:134` |
| F19-05 | Item do catálogo | Detalhe: nome, marca, aspecto · nível · página, descrição (36 habilidades) | | | `Character.tsx:135-140` |
| F19-06 | Requisito não atendido | "Requisito (p. 27): … faltam N ponto(s)" no lugar do botão | | bloqueado | `Character.tsx:141` |
| F19-07 | Aprender | "Aprender" / "Aprendida" / "Aprender novamente" | 3 no total; repetíveis podem repetir | desabilitado + explicação | `Character.tsx:141` |

### T20 · Etapa 5 e aba Essência (T27)

Ordem no celular: na criação, Essência, Cartas, Manifestações; em jogo, Manifestações primeiro. No computador, técnicas à esquerda (`Essence.tsx:159-165`).

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F20-01 | Elemento ou conceito | Campo, dica "Ex. Vibração" | 120; obrigatório | | `Essence.tsx:123` |
| F20-02 | Forma primária | Texto livre, "Ex. Ondas" | obrigatório | | `Essence.tsx:124` |
| F20-03 | Efeito primário | Texto livre, "Ex. Dano" | obrigatório | | `Essence.tsx:125` |
| F20-04 | Descrição da Essência | Texto longo | 1000 | | `Essence.tsx:126` |
| F20-05 | Formas conhecidas | Detalhe "Formas conhecidas · N", 5 caixas | Emanação, Fortificação/Revestimento, Conjuração, Manipulação, Transformação | | `Essence.tsx:127` |
| F20-06 | Efeitos conhecidos | Detalhe "N / máx", 17 caixas com descrição e "Replicação" | máx 5, ou 7 com Domínio Aprimorado | as demais desabilitam no limite | `Essence.tsx:128-131` |
| F20-07 | Contagem de cartas | "x/máx conhecidas · y/máx transportadas" | conhecidas = Introspecção + Afinidades; transportadas = 2 × Introspecção | só vira pendência | `Essence.tsx:134`, `rules/calculate.ts:146-151` |
| F20-08 | Naipes | Quatro grupos (espadas Ataque, copas Controle, paus Efeitos, ouros Utilidade): ás cheio ou em contorno | | | `Essence.tsx:135-137` |
| F20-09 | Naipe conhecido | Caixa "Naipe conhecido: X" | | | `Essence.tsx:138` |
| F20-10 | Carta (lista) | "nome · custo PE" (`?` sem custo). Nova carta já abre | | | `Essence.tsx:143-144` |
| F20-11 | Nome da carta | Campo | obrigatório na conclusão | | `Essence.tsx:145` |
| F20-12 | Descrição da carta | Texto longo | 1000 | | `Essence.tsx:146` |
| F20-13 | Custo em PE | Número opcional | 0 a 9999 | "Pendente" | `Essence.tsx:147` |
| F20-14 | Conhecida | Caixa | naipe precisa ser conhecido | | `Essence.tsx:149` |
| F20-15 | Transportada | Caixa | só transportada entra em conjuração | | `Essence.tsx:150` |
| F20-16 | Remover carta | Confirma "Remover carta?" | | | `Essence.tsx:152` |
| F20-17 | Nova carta | "Carta de {naipe}": nasce conhecida e transportada | | | `Essence.tsx:155` |
| F20-18 | Aviso sem formas/efeitos | "Indique as formas e efeitos conhecidos na seção Essência para montar uma técnica." | | vazio | `Essence.tsx:118` |
| F20-19 | Nova manifestação | Nasce com 1ª forma e 1º efeito conhecidos, ação padrão, curto, direta | | | `Essence.tsx:119` |
| F20-20 | Cartão da manifestação (celular) | "nome · custo PE"; sem nome já abre | | | `Essence.tsx:78-80` |
| F20-21 | Linha da manifestação (computador) | nome · custo; dano · alcance · tempo; "Em andamento" | | | `Essence.tsx:95-99` |
| F20-22 | Editar / Ver técnica (computador) | Detalhe com os campos abaixo | | só leitura: "Ver técnica" | `Essence.tsx:101-105` |
| F20-23 | Nome "Manifestação" | Campo | obrigatório | | `Essence.tsx:55` |
| F20-24 | Descrição da técnica | Texto longo | | | `Essence.tsx:56` |
| F20-25 | Forma de manifestação | Lista das formas conhecidas | "Escolha uma forma conhecida" | | `Essence.tsx:57` |
| F20-26 | Efeitos da técnica | "Principal · X" / "Adicional · X" com "Retirar" | 1 a 3 | | `Essence.tsx:58` |
| F20-27 | Adicionar efeito | Lista "Efeitos · N / 3"; repetição só se replicável | | some com 3 | `Essence.tsx:59` |
| F20-28 | Tempo | Lista | livre +2, movimento +1, padrão 0, completa −1, duas rodadas −2 | | `Essence.tsx:61`, `catalog.ts` (`times`) |
| F20-29 | Alcance | Lista | pessoal, toque, curto 6 m (0), médio 10 m +1, longo 14 m +2, extremo 20 m +3 | | `Essence.tsx:62` |
| F20-30 | Dano | Campo livre | | | `Essence.tsx:63` |
| F20-31 | Resolução | Passiva, Trajetória, Direta | | | `Essence.tsx:64` |
| F20-32 | Técnica complexa | Caixa | exigida para duas rodadas | | `Essence.tsx:66` |
| F20-33 | Subtotal de efeitos, incluindo 1 PE inicial | Número opcional | mínimo 1 | "Pendente" | `Essence.tsx:67` |
| F20-34 | Linha de custo e DT | "efeitos · tempo · alcance · total" e DT = 10 + total se passiva | piso 1 PE | | `Essence.tsx:68` |
| F20-35 | Erros da técnica | Ver lista abaixo | | erro | `Essence.tsx:69`, `rules/actions.ts:77-120` |
| F20-36 | Conjurar (celular) | Botão "Conjurar"/"Cancelar" dentro da técnica. Cancelar só esconde | só ficha em jogo | | `Essence.tsx:81` |
| F20-37 | Conjurar (computador) | Botão na linha; abre na Mesa | | | `Essence.tsx:100` |
| F20-38 | Remover manifestação | Confirma | | | `Essence.tsx:82,104` |

Erros possíveis: "Confira a forma, os efeitos, o tempo e o alcance da técnica." · "Conjuração prolongada exige uma técnica ativa e complexa." · "Informe o subtotal dos efeitos em PE." · "Replicação não aplicável a X." · "Falta o custo de replicação de X." · "Despertar Simples não está vinculado a esta técnica." · "Repetir uma carta requer Combinação." · "Escolha uma carta transportada." · "Falta o custo de X." · "Carta desconhecida requer Versatilidade." · "Eficiência exige custo ajustado de pelo menos 1 PE em X."

### T21 · Etapa 6 e aba Mochila (T28)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F21-01 | Carga | "Carga" (ou "Carga parcial") total / capacidade | item sem espaços torna parcial | `?` sem capacidade | `Inventory.tsx:104` |
| F21-02 | Capacidade da mochila | Número decimal opcional | 0 a 9999 | "Pendente" | `Inventory.tsx:105` |
| F21-03 | Excesso de carga | "Carga acima do limite." | só avisa | alerta | `Inventory.tsx:106` |
| F21-04 | Dois grupos | "Preparados · espaços" e "Carregados · espaços" | | vazio: só o botão | `Inventory.tsx:107-109` |
| F21-05 | Novo item | "Item preparado" / "Item carregado" | | | `Inventory.tsx:110` |
| F21-06 | Cartão do item | "nome × quantidade · Em uso"; novo já abre | | | `Inventory.tsx:24-25` |
| F21-07 | Nome | Campo | pendência "Nomeie cada item e implante." | | `Inventory.tsx:26` |
| F21-08 | Tipo | Item, Arma, Armadura, Escudo, Kit de primeiros socorros | trocar desequipa e limpa a categoria | | `Inventory.tsx:27` |
| F21-09 | Quantidade | Número | mínimo 1 | | `Inventory.tsx:29` |
| F21-10 | Espaços por un. | Decimal opcional | | "Pendente" | `Inventory.tsx:30` |
| F21-11 | Preparado | Caixa; move entre os grupos | | | `Inventory.tsx:31` |
| F21-12 | Equipado | Caixa | uma armadura e um escudo: equipar desequipa o outro | | `Inventory.tsx:18-22,32` |
| F21-13 | Categoria de proficiência (NOVO) | Lista filtrada pelo tipo, "Sem categoria" | arma: brancas, disparo, fogo, cibernéticos, essência; armadura: Proteção 1/2; escudo: Proteção 1; item/kit: cibernéticos, essência | | `Inventory.tsx:11-14,34` |
| F21-14 | Sem proficiência (NOVO) | "Sem proficiência em X. O uso é mais difícil; o mestre define quanto." | | alerta | `Inventory.tsx:35` |
| F21-15 | Arma: Categoria | Campo livre | | | `Inventory.tsx:37` |
| F21-16 | Arma: Corpo a corpo | Caixa "Corpo a corpo · +N ao dano" | | | `Inventory.tsx:38` |
| F21-17 | Arma: Perícia | Lista "Escolher" (26) | padrão: Luta ou Pontaria | | `Inventory.tsx:40` |
| F21-18 | Arma: Atributo | Corpo a corpo: Força ou Destreza. Distância: os seis | | | `Inventory.tsx:41-44` |
| F21-19 | Arma: Dano base | Campo | | | `Inventory.tsx:45` |
| F21-20 | Arma: Tipo de dano | Campo | | | `Inventory.tsx:46` |
| F21-21 | Arma: Crítico | Campo | | | `Inventory.tsx:47` |
| F21-22 | Arma: Alcance | Campo | | | `Inventory.tsx:48` |
| F21-23 | Proteção: Bônus de Defesa | Número | 0 a 9999 | | `Inventory.tsx:53` |
| F21-24 | Proteção: Penalidade | Número | 0 a 9999 | | `Inventory.tsx:54` |
| F21-25 | Proteção: Aplicar penalidade em | "Sem alvo" + alvos | | | `Inventory.tsx:56` |
| F21-26 | Descrição do item | Texto longo | | | `Inventory.tsx:58` |
| F21-27 | Remover item | Confirma | | | `Inventory.tsx:59` |
| F21-28 | Dinheiro inicial (criação) | Número decimal | a tela limita a 9999 | | `Inventory.tsx:70` |
| F21-29 | Dinheiro (em jogo) | Detalhe "Dinheiro · saldo" | formato pt-BR | | `Inventory.tsx:71` |
| F21-30 | Valor da movimentação | Número decimal | até 9999 | | `Inventory.tsx:73` |
| F21-31 | Saída | Caixa; desmarcada é entrada | | | `Inventory.tsx:74` |
| F21-32 | Motivo | Campo, opcional | | | `Inventory.tsx:75` |
| F21-33 | Confirmar saldo de N | Grava a movimentação | | desabilitado: fila, valor 0 ou saldo negativo | `Inventory.tsx:76-79` |
| F21-34 | Implante: cartão | "nome · Instalado"; novo já abre | | vazio: só o botão | `Inventory.tsx:117-118` |
| F21-35 | Implante: Nome | Campo | | | `Inventory.tsx:119` |
| F21-36 | Implante: Descrição e efeitos | Texto longo | | | `Inventory.tsx:120` |
| F21-37 | Implante: Dias de implantação | Número | mais de 7 dias conta para Implantes Adaptados | | `Inventory.tsx:121` |
| F21-38 | Implante: Cibernético | Caixa | sem proficiência vira aviso | | `Inventory.tsx:122` |
| F21-39 | Implante: Instalado | Caixa (padrão sim) | −2 no limite de Sobrecarga (−1 adaptado) | | `Inventory.tsx:123` |
| F21-40 | Remover implante | Confirma | | | `Inventory.tsx:124` |
| F21-41 | Novo implante | "Implante" | | | `Inventory.tsx:127` |
| F21-42 | Proficiências (NOVO) | 7 caixas. "Escolha 2." na criação; "Marque outra quando o mestre conceder." em jogo | criação: exatamente 2; jogo: 2 ou mais | as demais desabilitam na criação | `Inventory.tsx:84-92` |
| F21-43 | Outras proficiências | Campos "Proficiência N" | texto livre | | `Inventory.tsx:93-94` |
| F21-44 | Retirar proficiência | Sem confirmação | | | `Inventory.tsx:95` |
| F21-45 | Nova proficiência | "Proficiência" | | | `Inventory.tsx:96` |
| F21-46 | Defesa na etapa 6 | Painel "Defesa" só com o modificador | | | `SheetEditor.tsx:225`, `Desktop.tsx:123` |
| F21-47 | Modificador de Defesa | Número e explicação (não repetir armadura e escudo) | −999 a 999 | leitura no computador: só texto | `Session.tsx:262-271` |

**Ajustes da mesa** (etapa 6, aba Combate; compacto no computador em jogo)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F21-48 | Explicação | "Quando faltar uma regra, informe o valor e o motivo. Somente ajustes justificados entram nos cálculos." | | | `Inventory.tsx:136` |
| F21-49 | Aplicar em | Lista: PV máximos, PE máximos, Limite de Sobrecarga, Defesa, Esquiva, Bloqueio, Deslocamento, Dano e as 26 perícias | | | `Inventory.tsx:141`, `common.tsx:49-53` |
| F21-50 | Modificador | Número | −999 a 9999 | | `Inventory.tsx:142` |
| F21-51 | Motivo | Campo | sem motivo não soma e gera pendência na criação | | `Inventory.tsx:144` |
| F21-52 | Remover ajuste | Confirma | | | `Inventory.tsx:145` |
| F21-53 | Linha compacta | "alvo ±valor" + motivo ou "Sem motivo" + "Alterar" | | | `Inventory.tsx:148-150` |
| F21-54 | Novo ajuste | "Ajuste" (nasce Defesa, 0) | | vazio: só o botão | `Inventory.tsx:153` |

### T22 · Etapa 7, Revisão

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F22-01 | Seis blocos | Resumo de cada etapa | | "Nenhuma escolha" | `SheetEditor.tsx:60-69` |
| F22-02 | Editar (por bloco) | Volta à etapa | | | `SheetEditor.tsx:69` |
| F22-03 | Fórmulas | Detalhe "Como os valores foram calculados?" | | | `SheetEditor.tsx:70` |
| F22-04 | Pendências | Lista completa (abaixo) | | erro | `SheetEditor.tsx:71`, `rules/index.ts:17-90` |
| F22-05 | Texto final | "Ao entrar em jogo, você começa com X PV, Y PE e zero de Sobrecarga." Ou o texto de ficha reaberta | | só sem pendências | `SheetEditor.tsx:72` |
| F22-06 | Concluir criação / Concluir edição | Envia | | desabilitado com pendência ou fila | `SheetEditor.tsx:73`, `editor.tsx:267` |

Pendências: nome; 4 pontos de atributo; 5 de aspecto; máximo 2 por aspecto; atributo de Sobrecarga; três aspectos; perícia de Combate; de Defesa; cinco de aspecto; livres; duas em grau 2; três habilidades; nível de aspecto; repetição; Primeiro Socorros exige Medicina e kit; vínculos de Eficiência, Afinidade e Despertar Simples; conceito, forma e efeito primários; efeitos demais; proficiências; cartas conhecidas e transportadas demais; carta sem nome ou naipe; naipe desconhecido; técnica sem nome ou com forma/efeito desconhecido; erros de custo; armadura e escudo duplos; item ou implante sem nome; ajuste sem alvo ou motivo.

### T23 · Ficha em jogo: moldura

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F23-01 | Cabeçalho | Celular: nome e "patente · Nível 1". Computador: nome, patente, nível, esquadrão | | "Personagem" sem nome | `SheetEditor.tsx:189-192`, `Desktop.tsx:74-77` |
| F23-02 | Abas (celular) | Resumo, Testes, Combate, Essência, Mochila, Perfil, Anotações, em duas linhas | 6 sem acesso às anotações | ativa marcada | `SheetEditor.tsx:194-196`, `sections.ts:4-5` |
| F23-03 | Navegação lateral (computador) | Mesmas seções, com o número do atalho | | | `Desktop.tsx:81-85` |
| F23-04 | Trocar de aba com rascunho | "Descartar a edição sem salvar?"; volta ao topo | | | `SheetEditor.tsx:130-140` |
| F23-05 | Botão "Mesa · Rodada N" | Abre a Mesa (menos de 1280, ou fechada) | | | `Desktop.tsx:86` |
| F23-06 | Atalhos de teclado | Caixa liga/desliga, "1 a N trocam de seção, / busca perícia" | preferência do aparelho | só computador em jogo | `Desktop.tsx:35-52,87-90` |
| F23-07 | Totais fixos (celular) | PV, PE, Sobrecarga atual/máx e Defesa; toque explica; Sobrecarga em alerta no excesso | arte de PV/PE; coração partido em 0 | "Prévia da edição · não salva" | `SheetEditor.tsx:88-94` |
| F23-08 | Vitais laterais (computador) | PV, PE, Sobrecarga com − e +; Defesa; trilha; anúncio para leitor de tela | | | `Desktop.tsx:138-185` |
| F23-09 | Explicar valor (computador) | Clicar no número abre parcelas | | | `Desktop.tsx:159,179` |
| F23-10 | − e + | "Registrar dano/cura", "Gastar/Recuperar PE", "Reduzir/Acumular Sobrecarga" | | desabilitados com rascunho ou fila; somem na leitura | `Desktop.tsx:162-165` |
| F23-11 | Formulário lateral de ajuste | Campo com o nome da operação (foco e seleção), prévia, "Cancelar", "Confirmar"; Enter e Esc; foco volta | 1 a 9999 | ver T24 | `Desktop.tsx:167-178` |
| F23-12 | Alertas | "Condição crítica · 0 PV" · "Sobrecarga N acima do limite." | | | `Desktop.tsx:182-183` |
| F23-13 | Aviso de prévia | "Prévia da edição, não salva. Salve ou cancele para registrar dano, PE, Sobrecarga, rolagem ou rodada." | | | `Desktop.tsx:79` |
| F23-14 | Pendências da ficha | Lista "Pendências · N" com "Corrigir em X" no topo das abas 1 a 6 | Só atributos, aspectos, perícias, habilidades, cartas, proficiências e efeitos | some na leitura e em edição | `Panels.tsx:46-52,53-58` |
| F23-15 | Destino de "Corrigir" | Cartas e efeitos: aba Essência. Proficiências: Mochila. Demais: abre o painel em edição | | | `SheetEditor.tsx:153-158` |

### T24 · Aba Resumo

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F24-01 | Status PV e PE (celular) | Dois botões grandes "Pontos de Vida/Esforço", atual / máximo | | desabilitado na leitura | `Session.tsx:43-49` |
| F24-02 | Condição crítica | "Condição crítica · 0 PV" | | | `Session.tsx:50` |
| F24-03 | Dica | "Toque no recurso para ajustar o saldo." | | | `Session.tsx:51` |
| F24-04 | Sobrecarga (celular) | Trilha segmentada e "atual / limite" em um botão | abre em Acúmulo | excesso em texto | `Session.tsx:53-60` |
| F24-05 | Ajuste: direção | Painel "Alterar X": Dano/Cura, Gasto/Recuperação, Redução/Acúmulo | padrão: Dano, Gasto, Acúmulo | marcado | `Session.tsx:11-13,61-66` |
| F24-06 | Ajuste: quantidade | "Quantidade" | 1 a 9999 | | `Session.tsx:67` |
| F24-07 | Ajuste: prévia | "PV 17 → 13" | cura para no máximo; PV e Sobrecarga não passam de 0 para baixo | "Saldo insuficiente ou limite excedido." | `Session.tsx:21-25,30-34,68` |
| F24-08 | Ajuste: Cancelar / Confirmar / Esc / Enter | | registra "X antes → depois", sem motivo | Confirmar desabilitado sem mudança ou com fila | `Session.tsx:62,69-72` |
| F24-09 | Desfazer última ação (celular) | Link no Resumo | | desabilitado com fila ou histórico carregando | `Session.tsx:75` |
| F24-10 | Fórmulas (celular) | Detalhe "Como os valores foram calculados?" | | | `Session.tsx:76` |
| F24-11 | Atributos | Sigla, valor, dado; "O que cada atributo define?"; "Editar" | | | `SheetEditor.tsx:202` |
| F24-12 | Aspectos | Roda, seis botões, detalhe; "Editar" | | | `SheetEditor.tsx:203` |
| F24-13 | Habilidades | Detalhe por habilidade: nome · página, descrição, alvo vinculado; "Editar" | | | `Session.tsx:370-382` |
| F24-14 | Usar habilidade | Celular: formulário dentro do detalhe. Computador: botão "Usar habilidade X" abre na Mesa | todas têm o botão, inclusive passivas | some na leitura | `Session.tsx:383-385` |

### T25 · Aba Testes

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F25-01 | Buscar perícia | Ignora acento e maiúscula | atalho `/` no computador (dica "Tecle / para buscar") | "Nenhuma perícia encontrada." | `Session.tsx:211-219,234`, `Desktop.tsx:203` |
| F25-02 | Somente treinadas | Caixa | | | `Session.tsx:235`, `Desktop.tsx:204` |
| F25-03 | Linha da perícia | Marcador (grau 0, 1, 2), nome, dois dados ou "—", grau | 26, ordem do catálogo | | `Session.tsx:220-225` |
| F25-04 | Abrir (celular) | Expande com a rolagem; com rolagem pendente já abre | | leitura: só a descrição | `Session.tsx:236-237` |
| F25-05 | Abrir (computador) | Botão; rola na Mesa; dica com descrição | colunas | "Rolagem em andamento"; marcada | `Desktop.tsx:206-212` |
| F25-06 | Editar Perícias | Abre T18 em edição | | | `SheetEditor.tsx:206` |

### T26 · Aba Combate

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F26-01 | Defesa | Defesa, Esquiva, Bloqueio, Movimento; com habilidade, "com Esquiva/Bloqueio… N" | | | `Session.tsx:273-281` |
| F26-02 | Modificador de Defesa | Ver T21 | | | `Session.tsx:282` |
| F26-03 | Terreno desfavorável | Detalhe "Consulta rápida: não altera a ficha.": redução e rodadas, resultado | redução 2 a 4 m; rodadas 0 a 99; Aclimatação após 1 | funciona na leitura | `Session.tsx:244-248,249-258` |
| F26-04 | Nota de regra incompleta | Frase da p. 21 incompleta | | | `Session.tsx:257` |
| F26-05 | Fórmulas | Detalhe | | | `Session.tsx:284` |
| F26-06 | Ataque desarmado | "Dano a definir com o mestre · Força ±N · Ajustes de dano ±N" | perícia Luta, Força | "Em andamento"; some o botão na leitura | `Session.tsx:305-312,323-327`, `Desktop.tsx:234-237` |
| F26-07 | Ataque de arma | "nome · dano +bônus" (sem "+0"); tipo, crítico, alcance, atributo no dano | só armas equipadas | vazio "Equipe uma arma na mochila para vê-la aqui." | `Session.tsx:289-299,329-333`, `Desktop.tsx:233,238-242` |
| F26-08 | Atacar | Celular: expande a arma. Computador: botão "Atacar com X" | | | `Desktop.tsx:236,241` |
| F26-09 | Manifestações no Combate (só computador) | Linhas com Conjurar | | "Nenhuma manifestação. Monte uma na seção Essência." | `Desktop.tsx:245-247` |
| F26-10 | Defesa ativa (só computador) | Reflexos (esquivar) e Resistência (bloquear): dados, grau, "Rolar X" já marca "Defesa ativa" sem apagar dados | | "Sem treino"; "Em andamento" | `Desktop.tsx:222-229,251-259` |
| F26-11 | Condições (celular) | "Condições · Rodada N" | | | `Inventory.tsx:185-194` |
| F26-12 | Nova rodada / Nova cena (celular) | Sem confirmação; baixam 1 nas condições daquele tipo | | desabilitado com fila; somem na leitura | `Inventory.tsx:189-190` |
| F26-13 | Nova condição | "Condição" (nasce 1 rodada) | | vazio: só o botão | `Inventory.tsx:193` |
| F26-14 | Condição: resumo | "nome · alvo ±valor" ou "Encerrada"; na Mesa, "N rodadas/cenas/manual" | | | `Inventory.tsx:159-171` |
| F26-15 | Condição: nome | Campo | | | `Inventory.tsx:172` |
| F26-16 | Condição: Origem | Campo | | | `Inventory.tsx:173` |
| F26-17 | Condição: Descrição | Texto longo | | | `Inventory.tsx:174` |
| F26-18 | Condição: Alvo | "Só descrição" + alvos | | | `Inventory.tsx:176` |
| F26-19 | Condição: Modificador | Número | −999 a 9999 | | `Inventory.tsx:177` |
| F26-20 | Condição: Duração | Rodadas, Cenas, Manual | | | `Inventory.tsx:178` |
| F26-21 | Condição: Restantes | Número; some em Manual | 0 encerra o efeito, o item fica | | `Inventory.tsx:179` |
| F26-22 | Remover condição | Confirma; registra "Encerrar X" | | | `Inventory.tsx:181` |
| F26-23 | Ajustes da mesa | Ver T21 | | | `SheetEditor.tsx:207`, `Desktop.tsx:261` |

### Rolagem (dentro de T25, T26 e T31)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| R-01 | Descrição da perícia | Some em ataque no computador | | | `Session.tsx:160` |
| R-02 | Atributo do teste | Seis; os da perícia primeiro com "· Base" | trocar zera dados e opções | | `Session.tsx:161` |
| R-03 | Defesa ativa | Só Reflexos e Resistência | zera dados | | `Session.tsx:162` |
| R-04 | Gatilhos de habilidade | "Teste social · Lábia Aprimorada", "Contornar segurança · Infiltração", "Sabotagem tecnológica · Sabotagem", "Estabilizar aliado · Primeiro Socorros" (só Medicina) | cada um mantém 1 dado a mais | só com a habilidade | `Session.tsx:80-85,163` |
| R-05 | Usar reação de defesa (NOVO) | "Usar Esquiva Instintiva/Bloqueio Firme · reação + 1 PE" | exige Defesa ativa | | `Session.tsx:120-122,164` |
| R-06 | Dois golpes · Artes Marciais (NOVO) | Ataque desarmado; retira o menor dado; "Se acertar, role o dano duas vezes" | sem PE | | `Session.tsx:165-166` |
| R-07 | Precisão Aumentada (NOVO) | Arma de fogo ou disparo; sobe o menor dado; "Gasta a ação de movimento" | até d12 | "Defina a categoria na mochila para usar…" | `Session.tsx:167-169` |
| R-08 | Sem proficiência (NOVO) | "Sem proficiência nesta arma…" | só avisa | alerta | `Session.tsx:170` |
| R-09 | Ataque Poderoso | "Sem bônus", "+1 dado de dano por 2 PE", "+1 dado de dano sem o maior dado de perícia" | todo ataque | | `Session.tsx:171` |
| R-10 | Forçar o dado de atributo | "Sem aumento", "+1 passo · +1 Sobrecarga", "+2 passos · +2 Sobrecarga" | só no atributo de Sobrecarga com valor 2 ou mais | | `Session.tsx:114,172-173` |
| R-11 | Manter atributo | "+1 Sobrecarga"; o dado fica obrigatório | idem | | `Session.tsx:174` |
| R-12 | Plano | "Rolar d20 + … · Manter N, incluindo o d20 · Bônus" e habilidades aplicadas | graus 1–2 mantêm +1; 3–5 +2; 6–8 +3 | | `Session.tsx:176-177`, `rules/actions.ts:22-52` |
| R-13 | Rolar | Sorteia todos. Computador vira "Rolar de novo" | sem custo nem limite antes de confirmar | | `Session.tsx:179` |
| R-14 | Dados físicos | Limpa e abre campos | | | `Session.tsx:180` |
| R-15 | Origem do dado | "Situação/Atributo/Perícia · dN", "sempre mantido" | | | `Session.tsx:187` |
| R-16 | Dado N (físico) | Campo | 0 a faces | incompleto: resultado "—" | `Session.tsx:188` |
| R-17 | Manter/soltar dado | Botão com o valor; escolher além do limite troca o último | começa nos maiores | d20 e obrigatórios travados; desabilitado sem todos os valores | `Session.tsx:138-150,189` |
| R-18 | Rerrolar (Acuidade, NOVO) | No dado de perícia; uma vez por ataque corpo a corpo com arma; no físico limpa o campo | sem custo | | `Session.tsx:190-192` |
| R-19 | Rerrolar atributo · +1 Sobrecarga | 1 vez, ou 2 com Forçar Limites | | | `Session.tsx:194-196` |
| R-20 | Contagem | "Clique/Toque no dado… Mantidos x/y." | | | `Session.tsx:197` |
| R-21 | Defesa do alvo | Opcional, em ataques | ≥ acerta | "· Acerto" / "· Falha" | `Session.tsx:158,198` |
| R-22 | Resultado | Total; no computador também dano | anunciado ao leitor de tela no computador | "—" | `Session.tsx:199-200` |
| R-23 | Prévia de custos | "PE a → b · Sobrecarga c → d" | | PE insuficiente não tem mensagem | `Session.tsx:201` |
| R-24 | Cancelar | Descarta os dados | opções ficam | | `Session.tsx:203` |
| R-25 | Confirmar (teste/ataque) | Registra e desconta | | desabilitado sem total, com fila ou sem PE | `Session.tsx:151-156,204` |
| R-26 | Recibo | "Confirmado · Perícia · total (dados)" | | `status` | `Session.tsx:207` |
| R-27 | Dados velhos | Se a ficha muda o conjunto de dados, os valores somem | | | `Session.tsx:125-129` |

### Uso de habilidade (dentro de T24 e T31)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| H-01 | Complexidade | Só Modulador | 0 a 9999; custo 1 + complexidade | | `Session.tsx:353` |
| H-02 | Uso | Opções da habilidade + "Ajuste da mesa" | ver lista | some se não há opções | `Session.tsx:354` |
| H-03 | Gasto de PE | Manual | | | `Session.tsx:356` |
| H-04 | Sobrecarga | Manual | | | `Session.tsx:356` |
| H-05 | Decisão da mesa | Obrigatória no manual | 120 | | `Session.tsx:357` |
| H-06 | Prévia | "PE a → b · Sobrecarga c → d" | | | `Session.tsx:359` |
| H-07 | Confirmar uso | "Habilidade · N PE · +M Sobrecarga · texto" | | desabilitado: fila, PE insuficiente, manual sem texto | `Session.tsx:360-365` |
| H-08 | Recibo | Só no computador | | | `Session.tsx:366` |

Opções com custo (`rules/actions.ts:136-191`): Golpe Poderoso (2 PE, ou sem o maior dado); Duas Armas (sem maior dado; 2 PE); Incansável (2 PE; 2 PE + 2 SC); Primeiro Socorros (curar 2d6; estabilizar); Guardião (reação; 1 PE); Inabalável (Vigor rodadas; 1 PE; 3 PE); No Limite (2 PE; 2 SC); Faro de Pistas (1 PE); Estrategista (2 PE; +1 a 3 SC); Gambiarra; Reposição; Reparo de Emergência (2 PE, duas opções); Modulador; Artes Marciais; Acuidade; Precisão; Bloqueio/Esquiva (1 PE); Forçar Limites (1, 1 ou 2 SC); Análise; Projeto; Camaleão (1 ou 3 PE). Outras habilidades: só "Ajuste da mesa".

### Conjuração (dentro de T27, T26 e T31)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| C-01 | Título | "Conjurar X" (computador: título da Mesa) | | | `Essence.tsx:36` |
| C-02 | Cartas | Uma caixa por carta: "nome · custo PE · Fora do baralho" | cada carta uma vez; sem limite de quantas | vazio: nada | `Essence.tsx:37` |
| C-03 | Despertar Simples | Caixa | −2 PE na técnica e em cada carta; +3 Sobrecarga | aparece com a habilidade | `Essence.tsx:38` |
| C-04 | Custo | "Cartas +N · Custo total N PE · DT" | | "?" | `Essence.tsx:39` |
| C-05 | Como resolve | Passiva: "Superar ou alcançar a DT." Direta: "O alvo resiste se superar sua Conjuração." Trajetória: "Supere a Defesa do alvo." | não rola dados aqui | | `Essence.tsx:40` |
| C-06 | Resolução da conjuração | Sucesso (padrão), Falha, Interrupção | interrupção paga metade, para cima | | `Essence.tsx:41` |
| C-07 | Erros e PE insuficiente | Lista e "PE insuficientes para conjurar." | | erro | `Essence.tsx:42-43` |
| C-08 | Prévia | "PE a → b · Sobrecarga c → d" | | | `Essence.tsx:44` |
| C-09 | Confirmar conjuração | Registra e limpa as escolhas | | desabilitado: erro, sem PE, fila | `Essence.tsx:45` |
| C-10 | Recibo | Só no computador | | `status` | `Essence.tsx:46` |

### T29 · Aba Perfil (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F29-01 | Identificação | Campos de T16 | salvam com a ficha | desabilitado com ação na fila ou leitura | `SheetEditor.tsx:214`, `Desktop.tsx:111` |
| F29-02 | Carregar | "Abrindo Perfil…" | precisa de conexão | erro + "Tentar novamente" | `profile.tsx:22-26` |
| F29-03 | Aviso de link ativo | "Quem tem o link de leitura também vê este Perfil." | | só com link | `profile.tsx:27` |
| F29-04 | Imagem | Inteira, ou "Sem imagem" | | vazio | `profile.tsx:57` |
| F29-05 | Escolher / Trocar imagem | Seletor de arquivo | JPG, PNG, WebP; reduz a 1280 px (ou 960), até 500 KB, fundo branco; miniatura 320×320 até 80 KB | "Preparando a imagem…"; "Não foi possível abrir esta imagem. Use JPG, PNG ou WebP." / "…reduzir esta imagem. Escolha outra." | `profile.tsx:44-54,59-65,75-76`, `image.ts:1-53` |
| F29-06 | Ajustar enquadramento | Abre o recorte | só com imagem | desabilitado enquanto age | `profile.tsx:67` |
| F29-07 | Remover imagem | Confirma "Remover a imagem?" | | idem | `profile.tsx:68-71` |
| F29-08 | Arrastar o recorte | Mouse ou dedo no quadro. Sem teclado | | | `profile.tsx:86-105` |
| F29-09 | Zoom | Controle deslizante | 1 a 4, passo 0,1 | | `profile.tsx:105-107` |
| F29-10 | Cancelar / Salvar enquadramento | Troca só a miniatura | | Salvar desabilitado até medir | `profile.tsx:108-112` |
| F29-11 | Descrição | Texto | 20 000 | | `profile.tsx:149-154` |
| F29-12 | História | Texto | 20 000 | | `profile.tsx:155` |
| F29-13 | Situação do texto | "Texto salvo" · "Gravando o texto…" · "Sem conexão: o texto está guardado neste aparelho." | salva 800 ms após a última tecla | pendente | `profile.tsx:116-122`, `autosave.ts:112-124` |
| F29-14 | Conflito do texto | "Este texto mudou em outro aparelho" | | alerta | `profile.tsx:123-125` |
| F29-15 | Copiar meu texto | | | "Texto copiado." / "Selecione o texto e copie." | `profile.tsx:126-129,132` |
| F29-16 | Usar a versão salva | Descarta o rascunho. Sem confirmação | | | `profile.tsx:130` |

### T30 · Aba Anotações (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F30-01 | Aviso de privacidade | "Só você vê estas anotações. O mestre não tem acesso." | | | `editor.tsx:271` |
| F30-02 | Carregar | "Abrindo anotações…" | | erro + "Tentar novamente" | `notes.tsx:95-97` |
| F30-03 | Buscar | Título e texto, sem acento; no aparelho | | "Nenhuma anotação encontrada." | `notes.tsx:98-100` |
| F30-04 | Nova anotação | Cria nota vazia na hora e limpa a busca | 500 por ficha | desabilitado; erro em alerta | `notes.tsx:85-94,101-102` |
| F30-05 | Vazio | "Nenhuma anotação ainda." | | vazio | `notes.tsx:104` |
| F30-06 | Ordem | Da mais nova para a mais antiga (data de criação) | | | `apps/api/src/notes.ts:33` |
| F30-07 | Título | Campo, opcional | 120 | | `notes.tsx:134` |
| F30-08 | Data | Criação, data e hora | | | `notes.tsx:135` |
| F30-09 | Texto | Área | 20 000; salva sozinho | | `notes.tsx:136` |
| F30-10 | Situação e conflito | Iguais ao Perfil | | | `notes.tsx:137` |
| F30-11 | Excluir anotação | Confirma "Excluir esta anotação?" | | erro em alerta | `notes.tsx:123-132,138-139` |

### T31 · Mesa (computador)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F31-01 | Forma | 1280 ou mais: coluna fixa. 1024 a 1279: diálogo por cima | | `role="dialog"` só abaixo de 1280 | `Desktop.tsx:54-63,365` |
| F31-02 | Fechar Mesa | Em tela larga grava a preferência; foco vai ao botão da lateral. Ação não confirmada fica em espera | | | `Desktop.tsx:65-71,366`, `mesa.ts:1-19` |
| F31-03 | Compartilhar / Histórico | Seção no topo, com "Fechar X" | | | `Desktop.tsx:367-370` |
| F31-04 | Ação em andamento | Título (recebe foco) e corpo: rolagem, conjuração ou habilidade. "Fechar" (tela larga) | uma por vez | | `Desktop.tsx:301-323,372-376` |
| F31-05 | Bloqueio por rascunho | "Salve ou cancele a edição de X para continuar." | | desabilitado | `Desktop.tsx:374-375` |
| F31-06 | Em espera, sem confirmar | "Retomar X" para rolagens, ataques e conjurações. Habilidade e ajuste não entram | | | `Desktop.tsx:325-339,377-380` |
| F31-07 | Rodada | "Rodada N" + "Nova rodada" | | desabilitado com fila ou rascunho | `Inventory.tsx:197-204` |
| F31-08 | Condições | Lista editável com duração curta | | "Nenhuma condição." | `Inventory.tsx:205-207` |
| F31-09 | + Condição | Link | | | `Inventory.tsx:209` |
| F31-10 | Nova cena | Link | | desabilitado com fila | `Inventory.tsx:210` |
| F31-11 | Últimas ações | 6 mais recentes; hora se for hoje, senão dia/mês | escondida quando Histórico está aberto | "Nenhuma ação registrada." | `Desktop.tsx:360-364,382-388` |
| F31-12 | Desfazer | "Desfazer última ação" | | desabilitado: fila, carregando, rascunho | `Desktop.tsx:384` |
| F31-13 | Anotar algo da sessão (NOVO) | Área de texto + "Salvar anotação" | 20 000; o rascunho sobrevive a fechar a Mesa, não a sair da ficha **(inferido)** | botão desabilitado se vazio; erro em alerta; repetir não duplica | `notes.tsx:28-37,60-65` |
| F31-14 | Ver todas | Vai à aba Anotações; abaixo de 1280 fecha a Mesa | | | `notes.tsx:59` |
| F31-15 | 3 notas recentes | Título (ou texto, ou "Sem texto") e data | | erro + "Tentar novamente" | `notes.tsx:66-70` |

### T32 · Modo de edição por painel

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F32-01 | Editar {painel} | Botão em Atributos, Aspectos, Perícias, Habilidades | um por vez | some na leitura | `Panels.tsx:37-40` |
| F32-02 | Painel em edição | Mesmos controles da criação | prévia recalcula a tela toda | região "Editando X" | `Panels.tsx:24-28`, `SheetEditor.tsx:106-115` |
| F32-03 | Erros que impedem salvar | Só o que piora os limites do próprio painel | vaga em aberto é permitida | erro | `Panels.tsx:30`, `rules/section.ts:34-89` |
| F32-04 | Aviso | "Prévia: nada muda na ficha até salvar." | | | `Panels.tsx:31` |
| F32-05 | Cancelar | Descarta sem perguntar | | | `Panels.tsx:32`, `SheetEditor.tsx:129` |
| F32-06 | Salvar | Grava "X editados"; se criar pendência nova, rola ao topo | dano e PE gastos valem sobre o novo máximo | desabilitado: fila, leitura, erros | `Panels.tsx:33`, `SheetEditor.tsx:144-151` |
| F32-07 | Rolagem ao painel | Leva o painel à vista; zera o ajuste de recurso aberto | | | `SheetEditor.tsx:121-128,143` |
| F32-08 | Bloqueios | Outros painéis, recursos, rodada, rolagem e Desfazer desabilitados; ações de outros painéis são ignoradas | | bloqueado | `SheetEditor.tsx:175-186,201`, `Panels.tsx:38` |

### T33 · Ficha reaberta (legado)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F33-01 | Faixa | "Editando uma ficha pronta… Concluir edição na etapa 7. O dano, os PE gastos e a Sobrecarga são mantidos." | | | `editor.tsx:259-261` |
| F33-02 | Cancelar edição | Confirma "Cancelar a edição e voltar à ficha como estava antes?" | | desabilitado com fila | `editor.tsx:262` |

### T34 · Leitura por link

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F34-01 | Abrir | "Abrindo ficha…" | sem login; o segredo vai no cabeçalho | carregando | `editor.tsx:32,33` |
| F34-02 | Erro | Mensagem ("Link inválido ou revogado.") e link "Início" | | erro | `editor.tsx:33` |
| F34-03 | Barra | "A Convergência · Somente leitura" | | | `editor.tsx:35` |
| F34-04 | Atualização | A cada 30 s com a aba visível e ao voltar; para no 404 | | | `editor.tsx:22-32` |
| F34-05 | Ficha | 6 abas, sem Anotações, histórico, Editar, rolar, conjurar, adicionar, remover, Desfazer, Pendências. Ver descrições, buscar perícia, explicar totais e terreno funciona | rascunho aparece como ficha em jogo | só leitura | `editor.tsx:36`, `SheetEditor.tsx:101` |
| F34-06 | Perfil no link | Imagem, Descrição e História como texto | | "Sem imagem", "Sem descrição registrada.", "Sem história registrada."; falha da imagem fica em branco | `profile.tsx:160-184` |
| F34-07 | Mesa na leitura | Rodada e condições; "Fechar Mesa" | | | `Desktop.tsx:381-389` |

### T35 · Sem conexão e instalação

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F35-01 | Tela sem conexão | "Sem conexão", texto e "Tentar novamente" (recarrega) | só na navegação | offline | `offline.html:1-8`, `sw.js:14-16` |
| F35-02 | Cache | Só arquivos estáticos; nunca `/api` | | | `sw.js:1-28` |
| F35-03 | Instalar | Abre o pedido nativo, ou a ajuda | | some se já instalado | `page.tsx:16-27,28-30` |
| F35-04 | Ajuda "Adicionar à tela inicial" | Passos para iPhone e Android, aviso de HTTPS; botão "Fechar" | | | `page.tsx:31-36` |
| F35-05 | Identidade do app | Nome "A Convergência RPG", ícone, tela própria | `standalone` | | `manifest/route.ts:1-19`, `layout.tsx:4-18` |

### T37 · Ficha lida pelo mestre (NOVO)

| # | Função | O que vê e faz | Dados e limites | Estados | arquivo:linha |
| --- | --- | --- | --- | --- | --- |
| F37-01 | Abrir | "Abrindo ficha…" | rascunho também abre; a ficha não fica em cache ao sair | carregando | `campaigns.tsx:225-230,241` |
| F37-02 | Barra | Botão "Campanha" (volta ao painel), marca no computador, "Somente leitura" | | | `campaigns.tsx:233-237` |
| F37-03 | Falha | Mensagem e "Tentar novamente". Com a ficha já aberta, uma falha passageira a mantém **(inferido)** | | erro | `campaigns.tsx:238-242` |
| F37-04 | Ficha retirada | "Esta ficha não está mais na campanha." Para de consultar e limpa o painel guardado | 404 | erro | `campaigns.tsx:231-232,239` |
| F37-05 | Atualização | A cada 30 s com a aba visível e ao voltar. O painel não consulta enquanto a ficha está aberta | | | `campaigns.tsx:229`, `editor.tsx:25-28` |
| F37-06 | Ficha e Perfil | Como na leitura por link (T34): 6 abas, sem Anotações, Histórico, Compartilhar, Editar nem rolar. Perfil com imagem e textos | a imagem vai com o login | rascunho aparece como ficha em jogo | `campaigns.tsx:243-246`, `profile.tsx:163-166` |

### T38 · Anotações do mestre (PLANEJADO, sem tela)

| # | Função | O que deve fazer | Dados e limites | Estados previstos | Fonte |
| --- | --- | --- | --- | --- | --- |
| F38-01 | Anotações do mestre | Mesmo formato, ligáveis a um personagem, com filtro | só o mestre; o vínculo cai quando a ficha sai | | plano, Task 11; Q60; `notes.tsx:14-18` (tipo já previsto) |

---

## 3. Fluxos longos

### 3.1 Rolagem de perícia

1. Abrir a perícia (celular: expandir em Testes; computador: clicar, vai à Mesa).
2. Trocar o atributo, se quiser. Zera dados e opções (`Session.tsx:161`).
3. Marcar opções: defesa ativa, gatilhos, reação (+1 PE), forçar (+1 ou +2 SC), manter atributo (+1 SC).
4. Conferir o plano de dados.
5. **Rolar** (digital) ou **Dados físicos** e preencher cada campo.
6. Trocar os dados mantidos. O d20 e o atributo mantido por Sobrecarga não saem.
7. Rerrolar atributo (+1 SC), ou um dado de perícia (Acuidade).
8. Conferir total e "PE → · Sobrecarga →".
9. **Confirmar** ou **Cancelar**. Só Confirmar gasta e registra.
10. Depois: recibo, opções e reação zeradas, atributo mantido (`Session.tsx:151-156`).

Se trocar de aba ou fechar a Mesa sem confirmar, a rolagem fica em espera. Sair da ficha ou recarregar perde a rolagem **(inferido:** estado só em memória, `SheetEditor.tsx:108`).

**Defesa ativa:** no computador, "Rolar Reflexos/Resistência" no Combate. No celular, marcar a caixa na perícia.

### 3.2 Ataque e dano

1. Armar: item tipo Arma, equipado, com perícia, atributo e dano (`Inventory.tsx:36-50`). Desarmado existe sempre.
2. Atacar na linha da arma.
3. Opções: Ataque Poderoso, Dois golpes, Precisão, forçar dado.
4. Rolar, escolher dados, informar "Defesa do alvo" (opcional) e ver Acerto/Falha.
5. **Confirmar ataque**. Registra "Perícia · total (dados)", sem o nome da arma nem o alvo.
6. **Dano não é rolado pela ficha.** Ela mostra a expressão e o bônus. Dano sofrido é lançado no ajuste de PV.

### 3.3 Conjuração

1. "Conjurar" na técnica (Essência; no computador também Combate).
2. Marcar cartas e Despertar Simples.
3. Ler custo, DT e a regra de resolução.
4. Fazer o teste de Conjuração à parte, se couber. A tela não liga os dois.
5. Escolher Sucesso, Falha ou Interrupção.
6. Conferir erros e prévia. **Confirmar conjuração**.
7. Sucesso e falha pagam tudo; interrupção paga metade. Despertar soma 3 de Sobrecarga.

O servidor revalida: "Manifestação não encontrada.", "PE insuficientes para conjurar.", "O resultado não corresponde ao custo da manifestação." (`apps/api/src/characters.ts`).

### 3.4 Uso de habilidade

1. Abrir a habilidade no Resumo (computador: "Usar habilidade").
2. Escolher o uso, ou "Ajuste da mesa" com PE, Sobrecarga e texto.
3. Conferir a prévia e **Confirmar uso**.

### 3.5 Ajuste de PV, PE e Sobrecarga

1. Celular: tocar no recurso no Resumo. Computador: − ou + na lateral, de qualquer seção.
2. Celular: escolher a direção. Informar a quantidade.
3. Ler "antes → depois". Enter confirma, Esc cancela.
4. Entra no histórico e pode ser desfeito.

### 3.6 Rodada, cena e condições

1. "Condição" cria; preencher alvo, valor, duração e restantes (salva sozinho).
2. "Nova rodada" soma 1 à rodada e baixa as condições de rodada.
3. "Nova cena" baixa só as de cena.
4. Restantes 0: "Encerrada", sem efeito, continua listada.
5. Remover pede confirmação e registra "Encerrar X".

### 3.7 Montar uma manifestação

1. Marcar formas e efeitos conhecidos.
2. "Nova manifestação". Preencher nome, descrição, forma.
3. Ajustar efeitos (até 3), tempo, alcance, dano, resolução, complexa.
4. Informar o subtotal de efeitos.
5. Ver custo, DT e erros. Tudo salva sozinho.

### 3.8 Criar e editar uma carta

1. Marcar "Naipe conhecido".
2. "Carta de {naipe}".
3. Nome, descrição, custo, conhecida, transportada.
4. Vincular em Habilidades, se for Afinidade ou Eficiência.
5. Remover pede confirmação.

### 3.9 Item e dinheiro

1. "Item preparado" ou "Item carregado"; preencher tipo e campos próprios.
2. "Preparado" move o item de grupo. Equipar arma cria o ataque; equipar proteção muda a Defesa.
3. Dinheiro em jogo: valor, "Saída" se for o caso, motivo, "Confirmar saldo de N".

### 3.10 Edição com rascunho

1. "Editar" no painel.
2. Mexer: a tela mostra a prévia; o resto trava.
3. **Salvar** (se não houver erro novo) ou **Cancelar**.
4. Trocar de aba, voltar ou mudar de endereço com mudança pergunta antes.
5. Depois de salvar, "Pendências" lista o que quebrou em outra parte.

### 3.11 Desfazer

1. Botão no menu ou Resumo (celular) ou em "Últimas ações" (computador).
2. Espera o histórico da revisão atual.
3. Confirma "Desfazer “X”?".
4. Entra "Desfeita · X". Não há refazer. Uma edição comum posterior impede desfazer.

### 3.12 Salvamento e conflito

1. Mudança de campo entra na fila e é enviada após 450 ms. Ação é enviada na hora.
2. A fila fica no IndexedDB (`rpg:conta:ficha`).
3. Sem rede ou erro 5xx: "Aguardando reconexão"; tenta a cada 5 s, ao voltar a rede ou no botão.
4. Ao reabrir a ficha, a fila é reenviada. O mesmo identificador evita gasto duplo.
5. 4xx: "Falha ao salvar", ficha só leitura, "Baixar cópia local" ou "Usar versão do servidor".

### 3.13 Campanha

1. Mestre cria e copia link ou código.
2. Jogador abre; se preciso, entra ou cria conta; volta ao convite.
3. Entra ou recusa.
4. Leva uma ficha; pode retirar; pode sair.
5. Mestre acompanha o painel, abre uma ficha em leitura e volta.
6. Mestre troca convite, remove jogador ou exclui.

---

## 4. Regras transversais

**Salvamento automático.** Três mecanismos:

- Ficha: fila com revisão, 450 ms, estado na barra (`editor.tsx:108-194`).
- Perfil e notas: 800 ms, rascunho no IndexedDB, estado abaixo do texto, envio ao sair da tela (`autosave.ts:14-124`). Continuam usáveis enquanto a ficha grava.
- Nota rápida: só no botão.

**Conexão perdida.** Ficha e textos guardam e reenviam. Listas, campanhas, imagem e Perfil ainda não carregado mostram erro. Não há modo offline: abrir o app sem rede mostra T35. Cada pedido expira em 30 s (`client.ts:26-28`). Mensagens: "Sem conexão com o servidor.", "Resposta inválida do servidor.", "Servidor indisponível. Tente novamente.", "Ficha muito grande." (mais de 1 MB), "Origem não autorizada.".

**Rascunho que bloqueia.** Ver T32.

**Ação em espera (gravando).** Enquanto há ação na fila, a ficha inteira fica bloqueada (`locked`), sem desmontar nada: recibos e campos digitados ficam. Não se enfileira outra ação nem edição (`editor.tsx:178-195`). Os botões de ação também travam com edição comum pendente (`busy`).

**Somente leitura.** Vale para link, mestre e conflito. Campos travados, botões de adicionar, remover, agir e editar somem.

**Persistência no aparelho.** `rpg:mesa` (Mesa fechada), `rpg:atalhos`, `rpg:convite` (sessão), IndexedDB para fila e textos. Aba, etapa, busca, filtros e ações em espera não persistem.

**Cartões que abrem.** Item, carta, técnica, implante, condição ou ajuste novo já abre; depois o jogador controla (`common.tsx:43-44`). Rolagem pendente reabre o cartão.

**Teclado.**

- 1 a 7: seções. `/`: busca perícia (vai a Testes). Só computador, em jogo; desligados ao digitar, com modificador, com diálogo aberto ou pela caixa (`Desktop.tsx:35-52`).
- Esc: fecha o ajuste; fecha a Mesa (abaixo de 1280, de qualquer lugar; fixa, só com foco nela) (`Desktop.tsx:347-355`).
- Enter: envia formulários e confirma ajustes.

**Foco.**

- Abrir ação: foco no título da Mesa (`SheetEditor.tsx:161-165`).
- Fechar ação: volta a quem abriu (`SheetEditor.tsx:167-172`).
- Abrir Mesa: foco em "Fechar Mesa". Fechar: no botão "Mesa" (`Desktop.tsx:57-71,359`).
- Ajuste lateral: foco no campo; volta ao botão ou ao valor (`Desktop.tsx:151-178`).
- O diálogo da Mesa não prende o foco **(inferido:** não há código para isso).

**Leitor de tela.** `role="alert"` nos erros; `role="status"` no salvamento, recibos e avisos; `aria-live` em saldos, totais, prévias, vitais e rodada; `aria-current` em abas, etapas e áreas; `aria-pressed` em setores, dados, direções e ações; `aria-expanded` em menu, totais e botões da barra; rótulos próprios em botões de ícone e caixas repetidas; ícones decorativos ocultos, siglas e naipes com título.

**Preferências do sistema.** Há regras para movimento reduzido e cores forçadas em `docs/ficha-digital/design/tokens.css:50-55`.

**Celular e computador.** O código monta só um arranjo (`layout.ts:14-16`). No servidor vale o celular.

| Largura | O que muda |
| --- | --- |
| até 365 px | Totais sem ícones; defesa em 2 colunas |
| até 1023 px | Abas no topo, coluna única, totais fixos, menu da ficha, rolagem dentro do cartão |
| 700 px | Atributos em 3 colunas; Identificação em 2 |
| 800 px | Entrada em duas colunas; abaixo disso e com até 730 px de altura, capa compacta |
| 1024 px | Lateral fixa, Mesa, atalhos, contas com máximos e roda na lista |
| 1280 px | Mesa fixa; "Fechar Mesa" vira preferência |
| 1380 e 1700 px | Colunas mais largas; terceira coluna |

Só no computador: atalhos, painel Defesa ativa, manifestações no Combate, nota rápida e notas recentes, últimas ações, "em espera", recibos de conjuração e habilidade, ajustes compactos, "falta N" por etapa. Só no celular: botão de Desfazer no menu e no Resumo, Status em botões grandes, "Nova cena" como botão no Combate.

---

## 5. O que o protótipo B ainda não cobre

Comparação com `telaB` (`app.js:63-73`) e as peças que ela usa. `telaA`, `telaC` e a tela de campanha não contam.

### 5.1 Telas inteiras ausentes

- T01 a T05: entrada, cadastro, recuperação, nova senha.
- T06, T07: barra da conta, áreas, lista, vazio, criar, duplicar, excluir.
- T08 a T11: campanhas, convite, visão do jogador e do mestre. A tela `telaM` esboça só o painel do mestre e não cobre convite, jogadores, trocar, remover, excluir.
- T13, T14: compartilhar e histórico.
- T15 a T22: as 7 etapas, pendências e conclusão.
- T32, T33: modo de edição.
- T34, T35: leitura por link, sem conexão, instalação.
- T37 (ficha lida pelo mestre) e T38 (anotações do mestre) não existem no B. `telaM` esboça só o painel: conferir contra F11-09 a F11-11.

### 5.2 Moldura da ficha

- **Sem estado de salvamento**, falha, reconexão, conflito, cópia local.
- Sem "voltar às fichas". O link "Campanha" leva ao painel do mestre; no produto, esse botão só existe na leitura do mestre (F37-02).
- Sem menu da ficha, Compartilhar e Histórico.
- **Sem Desfazer.**
- Sem Pendências e "Corrigir em".
- Sem abas Testes e Essência: parte foi para "Jogar", parte não existe.
- Sem atalhos, busca por `/`, Esc além da rolagem.
- Sem versão somente leitura.
- Sem Mesa: nem "em espera", nem fechar, nem nota rápida.

### 5.3 Jogar: recursos e defesa

- PV, PE e Sobrecarga mudam 1 por toque, sem quantidade, prévia ou confirmação.
- Máximos fixos; Sobrecarga não passa do limite de forma real (teto 9 no código), sem aviso de excesso.
- Sem "Condição crítica · 0 PV".
- Defesa não abre parcelas. Sem explicação de PV, PE, Sobrecarga.
- **Sem Esquiva, Bloqueio e Movimento** (nem com habilidade).
- Sem modificador de Defesa, terreno desfavorável e fórmulas.

### 5.4 Jogar: rodada e condições

- Há só "Rodada N · Avançar".
- **Sem condições** (criar, editar, duração, origem, alvo, remover).
- **Sem "Nova cena".**
- Sem Ajustes da mesa.

### 5.5 Jogar: testes e ataques

- "Testar" mostra só treinadas até buscar; sem caixa "Somente treinadas" e sem lista completa.
- Sem descrição da perícia.
- Sem escolha de atributo.
- **Sem dados físicos.**
- **Sem escolher dados mantidos**; regra simplificada (d20 + 1), mesmo em grau alto.
- Sem forçar dado, manter atributo, rerrolagem por Sobrecarga, Acuidade.
- Sem defesa ativa como opção, sem reação paga (+1 PE).
- Sem gatilhos de habilidade, Ataque Poderoso, Artes Marciais, Precisão, aviso de proficiência.
- Sem Defesa do alvo, Acerto/Falha, bônus de perícia.
- **Sem confirmar/cancelar**: o resultado é registrado na hora, sem custo.
- Ataques sem tipo de dano, crítico, alcance, bônus; sem estado vazio.

### 5.6 Jogar: manifestações, cartas e conjuração

- Sem criar, editar ou remover manifestação.
- Sem forma, efeitos, subtotal, DT, complexa.
- Sem estado vazio nem mais de três técnicas (grade de 3; no celular rola).
- Cartas: sem descrição, "fora do baralho", custo pendente, naipe desconhecido, nem gestão.
- Leque sem prever zero ou muitas cartas **(inferido:** posições calculadas para 4).
- **Sem Despertar Simples.**
- **Sem Sucesso/Falha/Interrupção.**
- Sem erros de regra (só "Faltam N PE"), sem prévia de Sobrecarga, sem recibo.

### 5.7 Personagem

- Atributos sem "O que cada atributo define?" nem dados de Ser explicados.
- Aspecto sem descrição e sem nível de cada habilidade.
- Habilidades: "Usar" só registra o nome, sem opções, custo, ajuste da mesa, prévia ou confirmação.
- Sem página, alvo vinculado, catálogo, aprender ou retirar.
- Sem "Editar" em Atributos, Aspectos, Habilidades e Perícias.
- **Sem Essência**: conceito, formas, efeitos, descrição (só a tela A tem um topo).
- Sem gestão de naipes e cartas.

### 5.8 Mochila

- Sem abrir, editar, remover ou criar item ("+ Item" não faz nada).
- Sem tipos, campos de arma e proteção, equipar, preparar, descrição, categoria de proficiência.
- Sem capacidade editável, excesso, carga parcial, espaços decimais.
- **Sem implantes.**
- **Sem proficiências.**
- Dinheiro sem movimentação.

### 5.9 Perfil

- Tudo só leitura, menos um botão "Trocar imagem" sem ação.
- Sem nome, jogador nem edição de patente, esquadrão, motivação.
- Sem enquadramento, remover, vazio, salvamento, conflito, aviso de link.

### 5.10 Anotações

- Sem salvar, criar com título, editar, excluir, buscar.
- Sem estados e conflito.
- Últimas ações ficam aqui, sem Desfazer.

### 5.11 Celular e acessibilidade

- Ponto de quebra 860 px; o produto usa 1024 e 1280.
- Rolagem é diálogo sem gestão de foco.
- Sem regras para leitor de tela além de alguns rótulos.

---

## 6. Dúvidas e incoerências

### Para o dono decidir

1. **Cartas repetidas.** A regra aceita repetir com Combinação, mas a caixa marca cada carta uma vez (`Essence.tsx:37`, `rules/actions.ts:96`). Também não há limite de cartas por conjuração.
2. **Conjuração sem dado.** O jogador escolhe Sucesso ou Falha; a ficha não rola nem compara (`Essence.tsx:41`). Deve juntar?
3. **Custo em dois lugares.** Ataque Poderoso e as reações de defesa gastam na rolagem e também em "Usar habilidade" (`Session.tsx:164,171`, `rules/actions.ts:140-141,175-177`). Dá para pagar duas vezes.
4. **Histórico pobre.** A rolagem não guarda atributo, arma, alvo nem custo (`Session.tsx:153`).
5. **Rolagem em espera se perde** ao sair da ficha ou recarregar, sem aviso; o mesmo vale para o texto da nota rápida **(inferido)** (`SheetEditor.tsx:108`, `editor.tsx:166`).
6. **Dinheiro.** Os docs pedem histórico de entradas e saídas (Q34); há só o histórico geral. Campos cortam em 9999, o esquema aceita até 1 bilhão (`common.tsx:69`, `schemas.ts:13`).
7. **Ações sem confirmação:** Revogar link, Retirar ficha da campanha, Retirar perícia, habilidade, efeito e proficiência, Usar a versão salva. Manter?
8. **Celular sem manifestações no Combate, sem painel Defesa ativa e sem anotação rápida.** É intencional?
9. **Botão "Campanha" na ficha do jogador** (protótipo): a ficha do dono não sabe em que campanha está; só a leitura do mestre tem esse botão.

### Incoerências no código

10. **Pendências escondidas em jogo.** Carta sem nome, erro de técnica, item sem nome e ajuste sem motivo não aparecem (`Panels.tsx:43,50`).
11. **Qualquer 4xx vira conflito**, inclusive erro de validação e sessão expirada (`editor.tsx:133-141`).
12. **Sessão expirada na lista** mostra só "Tentar novamente", sem mensagem nem ida para Entrar (`page.tsx:165`).
13. **Perfil e notas:** um 4xx diferente de 409 (ex.: limite) mostra "Sem conexão" e não repete (`autosave.ts:53-55`, `profile.tsx:116`).
14. **Remover condição durante um salvamento** confirma e nada acontece: a ação é ignorada sem aviso (`SheetEditor.tsx:177`, `Inventory.tsx:181`).
15. **Ficha em rascunho** aparece como ficha em jogo no link e após conflito (`SheetEditor.tsx:101`, `editor.tsx:264`).
16. **Leitura por link:** uma falha passageira na atualização troca a ficha pela tela de erro **(inferido)** (`editor.tsx:33`).
17. **Excluir personagem** fala só do histórico (`page.tsx:156`).
18. **Ficha reaberta:** a tela existe, mas nada mais reabre (`apps/api/test/api.test.ts:281`).
19. **Limites diferentes:** tela 120/1000 caracteres, esquema 240/8000 (`common.tsx:62-68`, `schemas.ts:8-9`).
20. **Enquadramento da imagem** não funciona por teclado (`profile.tsx:102-104`).
21. **Recibo** de conjuração e habilidade só no computador (`Essence.tsx:46`, `Session.tsx:366`).

### Documentação atrasada

22. `DESIGN.md:70,73` fala em cinco seções e atalhos 1 a 5; o código tem 7.
23. `campanha-perfil.md`, `mudancas-habilidades.md` e `plano.md` dizem que nada foi implementado.
24. `prototipos/README.md` diz que campanhas não estão na branch; as telas e o painel do mestre já existem.
25. O plano de campanha não prevê tela para renomear, embora a API aceite.
