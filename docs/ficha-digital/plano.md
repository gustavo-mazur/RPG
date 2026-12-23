# Ficha digital de A Convergência RPG

**Rodadas 1 a 8 registradas.** O livro tem prioridade sobre propostas que alterem uma regra expressa. O objetivo é criar um personagem pelo celular e entender como cada escolha altera os valores da ficha.

[Arquitetura, PWA e API](arquitetura.md) · [Modelo em PDF](../../Inserir%20um%20t%C3%ADtulo_20261218_114223_0000.pdf) · [Matriz de cálculos](calculos.md) · [Glossário](CONTEXT.md) · [Livro](../../livro-completo.md)

## O que já foi pedido

- Interface simples para celular em Next.js e TypeScript com validação de formulários em Zod.
- Backend em NestJS, com TypeORM e SQLite.
- Cobertura das duas páginas da ficha. Cálculo automático das regras e modificadores definidos pelo livro, com atenção à criação.

## Decisões da primeira rodada

- O jogador edita várias fichas e pode compartilhar a leitura com o mestre. A aplicação funcionará online. Ver [ADR 0001](../adr/0001-ficha-online.md).
- Criação guiada e modo de jogo para celular, ambos baseados na identidade visual do PDF. A primeira entrega cobre o nível 1. Evolução é uma etapa posterior.
- Cálculo automático, rolagens digitais opcionais, dados físicos e consumo de recursos por confirmação.
- Quando faltar uma regra, admitir ajuste identificado com motivo visível. Ver [ADR 0002](../adr/0002-regras-incompletas.md). Os custos em PE de manifestações e cartas não pedem justificativa (21/12/2026).
- Antes do Next.js, extrair os componentes em HTML e CSS e revisar a [identidade visual](../../DESIGN.md). A fonte gótica provisória foi aceita.

## Decisões de interface aprovadas

- Usar a [identidade visual da ficha](../../DESIGN.md) também na entrada e na seleção de personagens.
- Oferecer botões de diminuir e aumentar os atributos. Atualizar o saldo, os dados e os valores derivados a cada alteração.
- Abrir a descrição do aspecto, a distribuição de pontos e a lista de habilidades ao tocar em um setor da roda. Preencher cada setor proporcionalmente aos pontos investidos.

## Criação de nível 1

As [decisões Q11 a Q16](calculos.md) definem o cálculo dos PE, os empates entre aspectos, as vagas de perícia e o cálculo de Sobrecarga. A interface deve indicar o que exige escolha do jogador e refletir o resultado também na revisão.

## Rolagens e combate

O [registro da rodada 4](rolagens.md) reúne as decisões Q17 a Q22, os critérios de empate das páginas 19 e 52 e os exemplos de teste. Aplicar as regras específicas da ação antes de recorrer a uma decisão para preencher uma lacuna.

## Essência e conjuração

A [matriz de cálculos](calculos.md) registra as decisões Q23 a Q28. A criação guiada separa o que o agente conhece das técnicas que montou. Durante o jogo, cada técnica oferece a ação **Conjurar**. A prévia mostra o custo com as modificações selecionadas. Confirmar a resolução registra o consumo correspondente no histórico de recursos.

## Inventário e efeitos durante o jogo

As [decisões Q29 a Q34](calculos.md#inventário-e-condições) definem a organização do inventário, o vínculo de armas e proteções com a ficha, os implantes, os efeitos temporários, o dinheiro e as proficiências. O jogador avança as rodadas manualmente. O cálculo distingue o valor permanente da contribuição de cada efeito em vigor.

## Experiência proposta

Na criação, o jogador vê as escolhas que faltam e pode voltar a qualquer etapa. Mudanças mostram seus efeitos antes da confirmação. Por exemplo, reduzir Cognição de 3 para 2 sinaliza uma escolha livre excedente e deixa o jogador decidir qual retirar.

1. **Perfil** — nome do personagem, jogador, motivação, patente e esquadrão, mais imagem, descrição e história, que são opcionais. O recruta começa sem esquadrão. Incluir nível para os cálculos.
2. **Atributos e aspectos** — distribuir pontos com controles de aumentar e diminuir. Mostrar o saldo de cada grupo, os dados associados, o atributo de Sobrecarga e uma prévia de PV, PE e Defesa. Manter a roda de seis cores com nomes e valores em texto.
3. **Perícias e habilidades** — mostrar vagas obrigatórias, por aspecto e livres. Identificar a origem de cada escolha e as duas especializações iniciais. Explicar requisitos de habilidades e indicar o que falta para adquiri-las.
4. **Essência e cartas** — registrar conceito, forma primária, efeito primário e descrição. Manter os naipes da ficha com nome e símbolo. Montar manifestações por componentes e mostrar o custo calculado, suas parcelas ou os valores pendentes.
5. **Equipamento e revisão** — montar ataques, equipar proteção, revisar capacidades e conferir todas as pendências. Permitir salvar um rascunho incompleto.

Com a ficha pronta, cada painel de Atributos, Aspectos, Perícias e Habilidades tem o próprio botão **Editar**, sem voltar às etapas de criação. Ver a [edição por painel](arquitetura.md#edição-por-painel-em-jogo).

Durante a sessão, a proposta é abrir diretamente a ficha de jogo e manter PV, PE e Sobrecarga acessíveis. Tocar em um valor revela a fórmula, cada modificador e a página do livro. Editar uma técnica ou consultar uma habilidade não consome recursos.

### Correspondência com a ficha de papel

| Área no celular | Campos do PDF | Adaptação proposta |
| --- | --- | --- |
| Resumo | P. 1, identidade, status, Sobrecarga, condições e efeitos | Atual e máximo lado a lado, registro de dano, cura e gastos. Exibir excesso de Sobrecarga. |
| Personagem | P. 1, atributos, roda de aspectos e 26 perícias | Busca por nome, grau, dados a jogar e a manter. Alternativa textual à roda. |
| Combate | P. 1, armas, teste, dano, crítico, tipo de dano, alcance, Defesa, armadura, escudo, penalidade, proficiências e deslocamento | Uma linha por ataque com detalhes expansíveis. Mostrar esquiva e bloqueio separadamente. |
| Inventário | P. 1, itens, carga atual, carga máxima e dinheiro | Distinguir preparados e carregados. Identificar o item equipado que contribui para a Defesa. |
| Essência e habilidades | P. 2, personagem, elemento, forma, efeito, habilidades gerais e de esquadrão | Reutilizar o nome do personagem. Filtrar habilidades pelos seis aspectos. |
| Manifestações e cartas | P. 2, nome, descrição, Cast, dano, forma, efeito e naipes de Ataque, Controle, Efeitos e Utilidade | Incluir alcance, tempo, custo em PE e resolução. Usar uma lista expansível. Os seis espaços impressos não limitam o cadastro. |

Essas áreas agrupam informações. Para uma tela estreita, a proposta é reunir Personagem e Resumo, e manter manifestações dentro de Essência. Usar rótulos visíveis, controles confortáveis ao toque e uma coluna sem rolagem horizontal. Reservar a tipografia decorativa do PDF para títulos curtos.

## Arquitetura aprovada

A [rodada 7](arquitetura.md) define o monorepo pnpm, os pacotes compartilhados, a conta do jogador, a leitura revogável do mestre e o salvamento automático. A ficha será uma PWA instalável com ícone próprio. Ela usa o servidor para jogar e preserva alterações pendentes durante uma queda de conexão.

O [desenho técnico](arquitetura.md) propõe as entidades do SQLite e o contrato REST. O banco fica no servidor. O navegador calcula uma prévia e o NestJS valida as mudanças com o mesmo motor de regras.

## Rodada 8 aprovada

O dono do projeto aprovou as decisões abaixo. O [registro técnico](arquitetura.md#rodada-8-aprovada) detalha cada uma, e o [guia de operação](operacao.md) explica como rodar no PC.

| Decisão | Escopo |
| --- | --- |
| Q42 | Cadastro livre com nome, e-mail e senha. Cada conta acessa somente os próprios personagens. |
| Q43 | Recuperação de senha por e-mail, com link temporário e serviço de envio configurável. |
| Q44 | Link de leitura para o mestre válido até ser revogado, com atualização automática enquanto estiver aberto. |
| Q45 | Regras versionadas. Cada ficha guarda a versão em que foi criada, e a migração para outra versão exige confirmação. |
| Q46 | Docker Compose com um único comando. Hospedagem no PC do dono, com o link fixo do ngrok. |
| Q47 | Desenvolvimento por etapas, conduzido por agentes. |

## Rodada 9 aprovada

As decisões Q48 a Q62, Q74 e Q75 estão em [Campanha, Perfil e anotações](campanha-perfil.md), e as Q63 a Q73, em [Habilidades e proficiências](mudancas-habilidades.md). Estão implementadas e ainda não publicadas. O [plano de implementação](../superpowers/plans/2026-12-23-campanha-perfil-e-regras.md) reúne todas.

## Etapas e critérios de entrega

As etapas 0 a 5 estão implementadas. Da etapa 6 faltam as verificações em aparelhos reais listadas abaixo.

**Verificado em 18/12/2026:** os 64 testes das regras, os 4 da API e os 47 de ponta a ponta passam. Os de ponta a ponta usam o Chromium simulando um celular e cobrem criação, sessão, salvamento, conflito entre abas, link do mestre e tela sem conexão. A API cobre cadastro, sessão, recuperação por e-mail, posse da ficha, revisão, repetição de operação, desfazer, link do mestre e limite de tentativas. Os testes automatizados de `apps/api` passam, e os scripts de [cópia e restauração](operacao.md#cópia-de-segurança) foram testados em banco separado. Por um túnel real do Cloudflare foram conferidas a tela de entrada e as respostas da API. Ainda não verificados: uso e instalação em Android e iPhone, envio de e-mail com um serviço real e a maior parte das habilidades pela interface.

| Etapa | Entrega | Como verificar |
| --- | --- | --- |
| 0 · Identidade | [Componentes](design/componentes.html) e [prévia mobile](design/index.html) aprovados | Inspecionar a composição nas duas páginas de referência e nas três áreas de jogo. |
| 1 · Base e regras | Criar os workspaces, catálogo, esquemas e cálculos em TypeScript. Classificar cada uma das [36 habilidades](habilidades.md). | Vitest confere as fórmulas abaixo, as 26 perícias, os 17 efeitos, requisitos, exceções e pendências. |
| 2 · Conta e primeira ficha | Migrações SQLite, cadastro, sessão, seleção de personagens, rascunho com atributos e aspectos e primeiro manifesto da PWA. | Criar e reabrir uma ficha após reiniciar o servidor. Conferir prévia e resposta do servidor. Tentar abrir a mesma ficha com outra conta e verificar que o acesso é negado. |
| 3 · Criação completa | Perícias, habilidades, Essência, cartas, manifestações, itens, implantes e revisão. | Criar um recruta completo no celular, voltar uma etapa, corrigir uma escolha e concluir sem duplicar recursos. |
| 4 · Sessão | Rolagens físicas e digitais, modificadores, condições, histórico e desfazer. | Testar os [cenários de combate](rolagens.md), gastar PE, interromper uma técnica, avançar uma rodada e desfazer a última alteração elegível. |
| 5 · Compartilhamento e recuperação | Link do mestre, salvamento automático, fila de reenvio e conflitos. | Playwright verifica leitura sem edição, revogação, repetição de uma ação, troca de conta e duas abas com revisões diferentes. |
| 6 · Playtest instalado | Ícones, abertura independente, instruções de instalação, atualização segura e cópia de segurança. | Testar instalação em Android e iPhone, reabrir pelo ícone, simular queda de rede e restaurar uma cópia do SQLite em ambiente separado. |

## Exemplos para testar o desenho

| Cenário | Resultado esperado conforme as regras citadas na matriz |
| --- | --- |
| Nível 1, Força 2, Destreza 2, Vigor 3, Cognição 1, Brio 1 e Ser calculado 2. Sem equipamento. | Soma 9 sem o Ser. PV 17, PE 6 pela p. 18 e Defesa 12. Com Reflexos e Resistência em grau 1, esquiva +2 e bloqueio 5. |
| Vigor 3, Brio 3, Cognição 1 e Ser calculado 3 | Exibir 8 PE pelo Ser, sem pedir escolha de atributo. |
| Combate 3, Defesa 3, demais aspectos em zero | Incluir Combate e Defesa. Deixar o jogador escolher um dos quatro empatados para a terceira vaga. |
| Cognição 3 e Luta já escolhida como obrigatória | Exigir 10 perícias distintas, com 8 de grau 1 e 2 de grau 2. Impedir nova seleção de Luta em qualquer outra vaga. |
| Combate e Adaptação entre os três aspectos | Oferecer Acrobacia uma única vez. Sugerir Destreza para um teste de Furtividade. |
| Vigor 3 como atributo de Sobrecarga, Adaptação 2 e Limite Expandido, sem implantes | Iniciar em 0 de 8. Com 1 implante comum, o limite passa a 6. |
| Vigor 3 como atributo de Sobrecarga, Adaptação 2 e um implante comum, sem Limite Expandido | Limite 3. Ao acumular 4, mostrar 1 de excesso. |
| Trocar de armadura com bônus 2 para outra com bônus 3 | Defesa passa de 14 para 15 sem somar as duas. PV atuais permanecem inalterados. |
| Técnica com subtotal de efeitos conhecido de 2 PE, ação livre e alcance médio | Custo 5 PE. Se for passiva, DT 15. |
| Técnica ativa prolongada válida de custo final 5 PE | Interrupção custa 3 PE. Falha após concluir custa 5 PE. |
| Repetir Dano gratuitamente | A segunda aplicação ocupa outro espaço. Impedir um quarto efeito. |
| Habilidade Implantes Adaptados, implante cibernético de sete dias e depois oito dias de jogo | Penalidade de 2 no sétimo dia e de 1 no oitavo. |

## Próximas decisões

| Área | Decisões pendentes |
| --- | --- |
| Essência | Valores ausentes do catálogo, limites por Ser e significado de “Cast” no modelo impresso |
| Regras | Resolver os casos ambíguos da [matriz](calculos.md) que afetam o nível 1 |
| Evolução posterior | Histórico e mudanças de atributos. A atualização entre versões já tem a decisão Q45, ainda sem tela implementada |

O protótipo demonstra a linguagem visual. O aplicativo está em desenvolvimento. As lacunas acima usam o ajuste manual identificado até que o livro as defina.
