# Campanha, Perfil e anotações

[Plano](plano.md) · [Arquitetura](arquitetura.md) · [Linguagem](CONTEXT.md)

**Estado** — implementado e publicado em 23/12/2026. As decisões foram aprovadas pelo dono do projeto em 23/12/2026. O [plano de implementação](../superpowers/plans/2026-12-23-campanha-perfil-e-regras.md) reúne estas decisões e as de [habilidades e proficiências](mudancas-habilidades.md). As tabelas e rotas estão na [arquitetura](arquitetura.md#perfil-anotações-e-campanha).

Renomear uma campanha tem rota na API e ainda não tem botão na tela.

## Campanha

| Decisão | Escopo |
| --- | --- |
| Q48 · Grupo | Campanha permanente, que vale para várias sessões. Qualquer conta pode criar uma e ser mestre dela, e ser jogador em outras. |
| Q49 · Convite | Um convite por campanha, em link e em código curto, com entrada direta. O mestre pode trocá-lo e remover participantes. Remover alguém também troca o convite. |
| Q50 · Fichas levadas | O jogador escolhe quais fichas levar, uma ou mais, inclusive rascunhos. Cada ficha fica em uma campanha por vez. As demais continuam invisíveis para o mestre. |
| Q51 · Acesso do mestre | Leitura da ficha enquanto ela estiver na campanha, sem editar. O jogador pode retirá-la quando quiser, e o acesso acaba na hora. Um aviso explica isso antes da entrada. |
| Q52 · Entre jogadores | Só imagem, nome do personagem e nome do jogador. Desde 25/12/2026, também as [rolagens](rolagem-da-campanha.md) que não são ocultas. |
| Q53 · Painel do mestre | Um cartão por personagem com imagem, nome, jogador, PV, PE, Sobrecarga, Defesa e condições ativas. O toque abre a ficha completa em leitura, com o Perfil e sem o histórico. Atualiza a cada 30 segundos com a aba visível. |
| Q54 · Tela inicial | Duas áreas, Personagens e Campanhas. Campanhas oferece "Criar campanha" e "Entrar com código" e mostra se a conta é mestre ou jogador em cada uma. Quem abre o convite sem conta se cadastra e volta ao convite. |

## Perfil

| Decisão | Escopo |
| --- | --- |
| Q55 · Conteúdo | Nova aba com nome, jogador, patente, esquadrão, motivação, imagem, descrição e história. Os dados que já existem saem do Resumo. O nome continua no topo da ficha e segue as regras atuais. Imagem, descrição e história são opcionais e não geram pendência. |
| Q56 · Criação | A etapa 1 passa a se chamar Perfil e também oferece os campos novos. |
| Q57 · Imagem | Uma por personagem, em JPG, PNG ou WebP, que pode ser trocada ou removida. O aparelho reduz antes do envio. O Perfil mostra a imagem inteira. Os cartões da lista e da campanha usam um recorte com enquadramento ajustável. Fica no banco, para entrar no backup existente. |
| Q58 · Link de leitura | Continua existindo e passa a mostrar o Perfil, sem as anotações. O aviso de compartilhamento muda, e o Perfil avisa quando houver link ativo, porque links já enviados também mostrarão os campos novos. |

## Anotações

| Decisão | Escopo |
| --- | --- |
| Q59 · Do jogador | Aba própria na ficha. Várias notas, com título opcional, data automática e texto, da mais recente para a mais antiga, com busca e salvamento automático. Nem o mestre nem o link de leitura têm acesso, e a tela diz isso. |
| Q60 · Do mestre | Mesmo formato, dentro da campanha e visível só para ele. Cada nota pode ser ligada a um personagem. |

## Mesa no computador

Pedido do dono do projeto em 23/12/2026. A Mesa é a coluna da direita, com rodada, condições e últimas ações.

| Decisão | Escopo |
| --- | --- |
| Q74 · Fechar | A Mesa ganha "Fechar Mesa" também nas telas largas, onde hoje é fixa. O conteúdo ocupa o espaço, e o botão na lateral a reabre. A escolha é lembrada no aparelho. Iniciar uma rolagem, Compartilhar ou Histórico a abre só enquanto for preciso. |
| Q75 · Anotações na Mesa | Abaixo de Últimas ações, um campo para anotar na hora, as 3 notas mais recentes e "Ver todas", que leva à aba. São as mesmas anotações particulares da ficha. |

## Saída, exclusão e cópia

| Decisão | Escopo |
| --- | --- |
| Q61 · Saída e exclusão | Sair, ser removido ou excluir a campanha nunca apaga fichas. Quando o jogador sai ou é removido, as fichas dele deixam a campanha. Excluir a campanha apaga as notas do mestre, após confirmação. Excluir a ficha apaga perfil, imagem e anotações e a retira da campanha. |
| Q62 · Duplicar ficha | Leva o Perfil com a imagem. Não leva anotações, campanha nem links. |

## Detalhes propostos e aceitos com o resumo

- O mestre não leva fichas para a própria campanha nesta entrega. Fichas de NPC e um caderno compartilhado do grupo ficam para depois.
- Quem abre o convite vê o nome da campanha e o do mestre antes de entrar.
- As fichas atuais continuam funcionando. Fazer um backup antes de migrar o banco em uso.

## O que o código impunha antes da implementação

- **Guardar descrição, história, imagem e anotações fora de `sheet`.** Cada operação grava cópias da ficha inteira, e só a última ação sem alterações posteriores pode ser desfeita. Dentro da ficha, uma anotação aumentaria o histórico e impediria desfazer a rolagem anterior. Por isso esses campos também ficam fora do histórico e do Desfazer.
- **Proxy só trata JSON.** `apps/web/app/api/[...path]/route.ts` recusa corpos declarados acima de 1 MB e devolve sempre `application/json`. Servir imagens exige mudar isso.
- **Limites do ngrok.** 1 GB de dados e 20 mil requisições por mês. O painel do mestre deve buscar todos os cartões em uma única requisição, e as imagens precisam ser pequenas e não ser baixadas de novo a cada atualização.
- **"Mesa" e `sessions` já têm outro sentido.** Mesa é o painel de rolagem no computador, e `sessions` guarda os logins.
- **Abas.** A ficha passa de 5 para 7. Rever a navegação no celular e os atalhos de 1 a 5 no computador.

## Outras mudanças

- [Habilidades e proficiências](mudancas-habilidades.md), decisões Q63 a Q73.
