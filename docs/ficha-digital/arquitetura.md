# Ficha digital · Arquitetura e implementação

[Plano](plano.md) · [Regras e cálculos](calculos.md) · [Design system](../../DESIGN.md)

**Estado** — em desenvolvimento por etapas. A rodada 7 definiu a arquitetura e a rodada 8 definiu o acesso e a operação. A API e a interface estão implementadas e são cobertas por testes automatizados. O uso e a instalação em celulares reais ainda não foram verificados. Os nomes de tabelas, rotas, mecanismos de salvamento e etapas abaixo são propostas de implementação. A prévia HTML continua independente do aplicativo.

## Rodada 7 aprovada

| Decisão | Escopo |
| --- | --- |
| Q35 | Monorepo com pnpm workspaces, mantendo os livros e a documentação nos diretórios atuais. |
| Q36 | Next.js App Router, TypeScript, Tailwind CSS, Zod e TanStack Query. API REST em NestJS com TypeORM e SQLite. Vitest e Playwright para testes. |
| Q37 | Nome, e-mail, senha protegida com Argon2id e sessão por cookie HttpOnly. Selecionar, criar, editar, duplicar e excluir personagens próprios. |
| Q38 | [Link revogável de leitura](../adr/0005-leitura-por-link.md) para o mestre, sem exigir cadastro. |
| Q39 | Salvamento automático com estados visíveis, retenção local de alterações pendentes e tratamento de conflitos ao reconectar. |
| Q40 | [Motor de regras compartilhado](../adr/0004-motor-compartilhado.md). O navegador antecipa o resultado e o servidor valida antes de gravar. |
| Q41 | [PWA online](../adr/0003-pwa-online.md) instalável, com ícone próprio e janela independente. |

## Rodada 8 aprovada

| Decisão | Escopo e situação |
| --- | --- |
| Q42 | Cadastro livre com nome, e-mail e senha. Cada conta altera somente os próprios personagens, e outra conta recebe 404. Desde 23/12/2026 há uma exceção de leitura, a do [mestre da campanha](#perfil-anotações-e-campanha) em que a ficha está. Coberto por testes de API. |
| Q43 | Recuperação por e-mail com link temporário de 30 minutos e serviço de envio configurável por `SMTP_*`. A resposta é igual para e-mails cadastrados ou não. Testado com um servidor SMTP local, sem serviço real. |
| Q44 | O link de leitura vale até ser revogado e não expõe dados da conta. Desde 23/12/2026 mostra também o Perfil, sem as anotações. A leitura aberta se atualiza sozinha a cada 30 segundos, com a aba visível, e ao voltar para a aba, o que é conferido nos testes de ponta a ponta. |
| Q45 | Cada ficha guarda a versão das regras em que foi criada (`version`, hoje `playtest-1`). A migração para outra versão exige confirmação do jogador e ainda não está implementada. |
| Q46 | Docker Compose sobe tudo com um comando, no PC do dono, com o link fixo do ngrok. Veja o [guia de operação](operacao.md). |
| Q47 | Desenvolvimento por etapas conduzido por agentes, com verificação ao fim de cada etapa. |

### Origem, endereço do cliente e túnel

- Alterações só são aceitas com `X-RPG: 1` e origem válida. Vale a origem do `PUBLIC_URL`. Quando a página é aberta por `localhost` ou `127.0.0.1`, vale também a própria origem de loopback, para usar a ficha no PC enquanto o túnel está ativo. Qualquer outra origem recebe 403.
- O cookie só recebe `Secure` quando a página chegou por HTTPS. O `PUBLIC_URL` não força `Secure` em acessos por loopback.
- O limite de tentativas por endereço usa o cabeçalho `x-client-ip`, que somente o proxy do Next.js deve preencher a partir do endereço real do visitante. Sem o cabeçalho, a API usa o IP da conexão, que atrás do proxy é o mesmo para todos. O limite por e-mail continua valendo de qualquer forma.

## Organização do código

| Diretório planejado | Responsabilidade |
| --- | --- |
| `apps/web` | Telas do jogador, consulta do mestre, instalação e recuperação de edições. |
| `apps/api` | Autenticação, autorização por ficha, validação, persistência, migrações e histórico. |
| `packages/catalog` | Identificadores estáveis e definições das 26 perícias, 36 habilidades e 17 efeitos. Incluir origem e página do livro. |
| `packages/schemas` | Esquemas Zod de entrada e resposta. Separar rascunho, conclusão, ações e leitura compartilhada. |
| `packages/rules` | Funções de cálculo sem acesso ao banco ou à interface. Receber escolhas, contexto e resultados dos dados. Retornar valores, parcelas, páginas e pendências. |
| `packages/ui` | Peças visuais do [Dossiê vivo](design/estilo-de-arte.md) em `src/dossie`, bandeja e dados 3D em `src/caixa-dados` e desenhos dos naipes em `src/icones`. Sem regra de jogo. |

O catálogo e os esquemas não dependem dos aplicativos. As regras usam o catálogo e os tipos compartilhados. Manter o TypeORM no servidor. Guardar os ajustes do playtest separadamente das definições extraídas do livro.

## Arranjo para computador

As mesmas telas atendem celular e computador, e o CSS de cada peça muda o arranjo. Em 1919 × 909 cada tela cabe sem rolar; no celular ela pode rolar. A sessão da ficha (`apps/web/ficha`) fica no layout de `/ficha/[id]`, acima das abas: a fila de envio, a prévia e as rolagens em espera passam de uma aba a outra. As pastas do site estão em [Montagem](montagem.md#onde-fica-cada-coisa).

## Banco de dados proposto

As entidades de jogo pertencem a uma ficha, diretamente ou por sua entidade pai. Usar chaves estrangeiras, restrições de unicidade e migrações versionadas. Manter o arquivo SQLite em armazenamento persistente fora da pasta pública.

| Entidades | Dados e restrições principais |
| --- | --- |
| `users`, `sessions` | E-mail normalizado único, nome, hash de senha. Sessão com usuário, identificador protegido, expiração e revogação. |
| `characters` | Dono, nome, jogador, motivação, patente, esquadrão, nível, estado de criação, edição das regras e revisão da ficha. |
| `attributes`, `aspects`, `creation_choices` | Uma linha por atributo ou aspecto na ficha. Registrar atributo de Sobrecarga e aspectos escolhidos no desempate. |
| `skills`, `abilities` | Perícia única por ficha, origem da vaga e grau. Aquisições de habilidade com alvo e repetição conforme o catálogo. |
| `essences`, `known_forms`, `known_effects` | Uma Essência por ficha, conceito, descrição, forma e efeito primários. Manter vínculos com as opções aprendidas. |
| `known_suits`, `cards` | Naipes conhecidos e cartas personalizadas com custo, descrição e estado de conhecimento e transporte. |
| `manifestations`, `manifestation_effects` | Técnica, forma, tempo, alcance e resolução. Posição de efeito 1 a 3, única por técnica. Permitir o mesmo efeito em mais de uma posição conforme o catálogo. |
| `items`, `implants`, `proficiencies` | Quantidade, espaços, localização, estado equipado e propriedades de ataque ou proteção. Implantes com tipo e tempo em dias de jogo. |
| `play_state`, `conditions` | Uma linha de estado por ficha com PV, PE e Sobrecarga atuais e rodada. Efeitos com origem, alvo, duração e modificador. |
| `adjustments`, `money_entries` | Valor manual associado ao campo e motivo. Movimentações financeiras com valor e sentido. |
| `actions` | Operação única por ficha e identificador, resumo da entrada, revisão, resultado e variações dos saldos. Uma reversão referencia a ação original. |
| `share_links` | Ficha, hash do segredo, criação e revogação. Vínculo exclusivo com aquela ficha. |

O máximo de PV, a Defesa e os demais derivados são calculados. Armazenar os saldos atuais separadamente. Duplicar uma ficha deve criar outra identidade sem copiar permissões ou histórico da original.

## Perfil, anotações e campanha

Publicado em 23/12/2026. As decisões estão em [Campanha, Perfil e anotações](campanha-perfil.md) e no [ADR 0006](../adr/0006-campanha-com-conta-do-mestre.md). A migração `campaigns` só cria tabelas, e a API a aplica ao subir.

| Tabela | Conteúdo e restrições |
| --- | --- |
| `profiles` | Descrição, história (até 20 mil caracteres cada) e revisão, uma linha por ficha. |
| `portraits` | Imagem JPEG de até 500 KB, miniatura de até 80 KB, enquadramento e versão. |
| `campaigns` | Nome, mestre e código do convite, único. |
| `campaign_members` | Jogadores de cada campanha. |
| `campaign_characters` | Fichas levadas. A ficha é a chave: fica em uma campanha por vez. |
| `notes` | Anotação de uma ficha (jogador) ou de uma campanha (mestre), nunca das duas, com vínculo opcional a um personagem e revisão. Até 500 por ficha ou campanha. `areaId` (nulo quando a nota não tem área ou a área foi excluída) e `pinned` (padrão 0). |
| `note_areas` | Áreas do caderno de uma ficha: nome (até 40 caracteres) e posição. Até 30 por ficha. O caderno do mestre não tem áreas. |

Esses dados ficam fora de `sheet`, das operações e do histórico, e o Desfazer não os alcança. Excluir a ficha apaga Perfil, imagem e anotações e a retira da campanha. Duplicar leva o Perfil com a imagem, sem anotações, campanha nem links. A cópia começa com as áreas iniciais.

A migração `areas` (24/12/2026, ainda não publicada) cria `note_areas`, acrescenta `areaId` e `pinned` a `notes` e `step` a `characters`, e dá as cinco áreas iniciais (Sessões, Pessoas, Lugares, Pistas e Pendências) às fichas existentes. Isso ocorre uma única vez. As fichas novas as recebem ao nascer, e uma área excluída não volta. As colunas têm valor padrão, então a API anterior ainda funciona no banco migrado, mas as fichas que ela criar ficam sem áreas.

| Método e caminho | Uso |
| --- | --- |
| `GET`, `PATCH /characters/:id/profile` | Ler e salvar descrição e história, com revisão esperada. Só o dono. |
| `POST`, `DELETE /characters/:id/portrait` | Enviar a imagem (ou só o novo enquadramento) e removê-la. Só o dono. |
| `GET /characters/:id/portrait/full` | Imagem inteira, para o dono e o mestre da campanha. |
| `GET /characters/:id/portrait/thumb` | Miniatura, também para os participantes da mesma campanha. |
| `GET /shared/portrait/full` | Imagem inteira pelo link de leitura. |
| `GET`, `POST /characters/:id/notes`, `PATCH`, `DELETE /characters/:id/notes/:noteId` | Anotações do jogador. Só o dono. `POST` e `PATCH` aceitam `areaId` e `pinned` opcionais: sem o campo, o valor fica como está. Área de outra ficha ou já excluída recebe 400. |
| `GET`, `POST /characters/:id/note-areas`, `PATCH`, `DELETE /characters/:id/note-areas/:areaId` | Listar, criar (`{id, name}`, com o identificador escolhido no aparelho), renomear (`{name}`) e excluir áreas. Só o dono. Excluir mantém as notas, sem área e com a mesma revisão. |
| `GET`, `POST /campaigns` | Listar as campanhas da conta e criar uma. A lista traz `masterName` e `characters`, só com imagem, personagem e jogador, inclusive para o mestre. |
| `GET /campaigns/invites/:code`, `POST /campaigns/join` | Ver o convite (`id`, `name`, `masterName` e `role`, nulo para quem ainda não participa) e entrar. Limite de 20 tentativas a cada 10 minutos por conta. |
| `GET`, `PATCH`, `DELETE /campaigns/:id` | Abrir (mestre e jogador; só o mestre recebe `memberId`, a conta dona de cada ficha), renomear e excluir (só o mestre). Renomear ainda não tem botão na tela. |
| `POST /campaigns/:id/code`, `DELETE /campaigns/:id/members/:userId` | Trocar o convite e remover um jogador, o que também o troca. |
| `POST /campaigns/:id/leave` | Sair da campanha. |
| `POST /campaigns/:id/characters`, `DELETE /campaigns/:id/characters/:characterId` | Levar e retirar uma ficha própria. |
| `GET /campaigns/:id/characters/:characterId` | Ficha e Perfil em leitura, só para o mestre. |
| `GET`, `PATCH /characters/:id/dice` | A campanha da ficha, a cor dos dados da conta nela e as cores em uso. Só o dono. Cor de outra pessoa recebe 409 enquanto houver uma livre. Fora de campanha, tudo nulo. |
| `POST /characters/:id/rolls` | Mostrar uma rolagem à campanha. Só o dono, até 90 por minuto. Nada é gravado. O sorteio é do aparelho, e a API só confere se os valores existem nos dados. |
| `GET /campaigns/:id/rolls` | As rolagens em tempo real, em `text/event-stream`, para os participantes. As ocultas vão só ao mestre. Quem sai da campanha deixa de receber na próxima rolagem. As do mestre vêm como `event: master` e o suspense como `event: suspense`. Quem conecta recebe o que saiu nos últimos 12 segundos. A rolagem em conjunto usa `event: joint`, com o chamado aberto ou nulo, a cada mudança e sempre ao conectar, e `event: release`, com os dados de todos, que é reenviado a quem conecta nos 5 minutos seguintes. |
| `GET`, `PATCH /campaigns/:id/dice` | A cor dos dados do mestre e as cores em uso, com a mesma regra da ficha. Só o mestre. |
| `POST /campaigns/:id/rolls` | Rolagem do mestre, secreta ou para todos: de 1 a 6 grupos, cada um com até 10 dados e o seu total. A secreta só chega a ele. Reenviar o mesmo identificador devolve a que já existe. Só o mestre. Divide com revelar e suspense o limite de 90 por minuto da conta. |
| `POST /campaigns/:id/rolls/:rollId/reveal` | Mostrar a todos uma secreta do mestre. Repetir não a joga de novo. Fora da lista do dia, ou oculta de um jogador, recebe 404. Só o mestre. |
| `POST /campaigns/:id/suspense` | Avisar os participantes de que o mestre rolou em segredo, mesmo sem rolagem. Só o mestre. |
| `GET /campaigns/:id/rolls/today` | As rolagens das últimas 12 horas, com as ocultas, da mais nova para a mais antiga. Até 500 por campanha, só na memória: reiniciar a API esvazia a lista. Só o mestre. |
| `POST /campaigns/:id/joint`, `DELETE /campaigns/:id/joint/:joint` | Chamar fichas da campanha para uma [rolagem em conjunto](rolagem-da-campanha.md), com uma perícia ou `skill` nulo, e cancelar. Uma por campanha: outro chamado recebe 409. Vence em 30 minutos e fica só na memória. A ficha que sai da campanha sai dele. Só o mestre. |
| `POST /campaigns/:id/joint/:joint/release` | Soltar os dados de quem está pronto, sem esperar os outros. Sem ninguém pronto, ou com o chamado encerrado, 409. Só o mestre. |
| `POST`, `DELETE /characters/:id/joint` | Ficar pronto, com os dados já sorteados (`{joint, roll}`), e voltar a preparar. A API não mostra os valores a ninguém, nem ao mestre, e solta tudo quando o último fica pronto. Reenviar o mesmo preparo depois da soltura não é erro. Só o dono. Chamar, soltar e ficar pronto entram no limite de 90 por minuto. |
| `GET`, `POST /campaigns/:id/notes`, `PATCH`, `DELETE /campaigns/:id/notes/:noteId` | Anotações do mestre. Aceitam `pinned`, sem áreas. |

- **Acesso** · `apps/api/src/access.ts` decide quem lê uma ficha: o dono e o mestre da campanha em que ela está. Quem não tem permissão recebe 404. As rotas de anotações do jogador exigem o dono, então nem o mestre nem o link as recebem.
- **Respostas** · o jogador recebe dos outros só imagem, nome do personagem, nome do jogador e, na hora, as [rolagens que não são ocultas](rolagem-da-campanha.md). O painel do mestre traz todos os cartões em uma requisição, a cada 30 segundos com a aba visível. A tela do jogador não se atualiza sozinha.
- **Imagem** · o aparelho reduz e recorta antes do envio (`apps/web/app/image.ts`). O corpo das requisições vai até 1 MB. O proxy do Next.js repassa `image/jpeg` com cache privado de um dia e trata o resto como JSON sem cache. A versão no endereço muda a cada envio.
- **Texto** · `apps/web/app/autosave.ts` grava o Perfil e as anotações 800 ms após a última tecla e guarda o rascunho no IndexedDB. Sem conexão, o texto espera no aparelho. Se outro aparelho salvou antes, a tela avisa e oferece copiar o texto ou usar a versão salva.

A ficha tem sete seções: Resumo, Testes, Combate, Essência, Mochila, Perfil e Anotações. No computador, as teclas 1 a 7 trocam de seção (1 a 6 na leitura). A lista da conta tem as áreas Personagens e Campanhas.

## API proposta

Prefixo `/api`. Validar a sessão e a propriedade em cada rota privada. Restringir a consulta compartilhada ao conjunto de campos de leitura.

| Método e caminho | Uso |
| --- | --- |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Cadastro, entrada, encerramento e restauração da sessão. |
| `GET /characters`, `POST /characters` | Listar personagens do dono, com `step` e `campaign` (`{id, name}` ou nulo), ou iniciar um rascunho. |
| `GET /characters/:id`, `PATCH /characters/:id` | Abrir ou salvar escolhas com revisão esperada. Devolver os cálculos do servidor. Só o `GET` do dono inclui `step`. |
| `PATCH /characters/:id/step` | Guardar a etapa da criação (`{step}`, de 1 a 7). Fora de `sheet`: não muda revisão, data nem histórico, e vale o último envio. Só o dono. |
| `GET /characters/:id/money` | Extrato: `{initial, balance, entries}`, do mais recente ao mais antigo, montado com o saldo que cada operação já guarda. Cada lançamento traz `id`, `action`, `createdAt`, `amount`, `balance`, `undoes` e `undone`. Só o dono. |
| `POST /characters/:id/complete` | Validar criação, informar pendências e inicializar recursos uma única vez. Ao concluir a edição de uma ficha pronta, manter o dano, os PE gastos, a Sobrecarga e a rodada. |
| `POST /characters/:id/reopen/cancel` | Só para fichas que ficaram reabertas pela edição antiga, nas etapas de criação: restaura a versão anterior. Elas também podem ser concluídas. A rota `/reopen` foi removida. |
| `POST /characters/:id/duplicate`, `DELETE /characters/:id` | Duplicar ou excluir após confirmação do dono. Invalidar compartilhamentos na exclusão. |
| `POST /characters/:id/actions`, `GET /characters/:id/actions` | Resolver ou consultar ações, alterações de recursos e movimentações. O campo opcional `section` (`attributes`, `aspects`, `skills` ou `abilities`) edita um painel da ficha em jogo, ou os quatro de uma vez com `character`, e não se combina com `cast`. |
| `POST /characters/:id/actions/:actionId/undo` | Desfazer sem apagar o histórico. Repetido, volta as ações da mais recente para trás e para na primeira edição comum, na conclusão ou na reabertura. O histórico marca com `canUndo` só a próxima a desfazer. |
| `POST /characters/:id/shares`, `DELETE /characters/:id/shares/:shareId` | Emitir e revogar a leitura. Mostrar o segredo apenas ao emitir. |
| `GET /shared/character` | Consultar a ficha com a credencial de leitura, sem acesso aos métodos de escrita. |

Proposta de proteção do link: usar um segredo aleatório no fragmento do endereço e enviá-lo à API em um cabeçalho dedicado. Excluir o segredo dos registros e o conteúdo compartilhado dos caches. Conferir revogação em cada leitura. O link não concede uma sessão do jogador.

## Salvamento e recuperação

1. Recalcular a prévia após cada mudança. Agrupar edições curtas de formulário. Manter cada ação confirmada separada, com identificador único gerado antes do primeiro envio.
2. Guardar pendências no IndexedDB por conta, ficha e revisão de origem. Mostrar **Salvando** até receber confirmação. Em falha de rede, indicar **Aguardando reconexão**. Em erro de validação, indicar **Falha ao salvar** e o campo a corrigir.
3. No servidor, conferir o dono e procurar o identificador da operação antes de comparar a revisão. Repetir o mesmo pedido devolve o resultado já gravado. Reutilizar o identificador com conteúdo diferente deve falhar.
4. Em uma [transação TypeORM](https://typeorm.io/docs/transactions/), conferir a revisão, validar regras, aplicar mudanças, registrar a operação e avançar a revisão. Se a revisão divergir, devolver conflito e pedir revisão das diferenças. Evitar sobrescrever a outra sessão.
5. Reenviar pendências na ordem por ficha quando houver conexão e sessão válida. Não reaplicar operações já confirmadas. Remover da fila somente o que o servidor confirmou. Mostrar **Alterações salvas** ao concluir.
6. Separar dados locais por usuário. Ao sair, informar se há pendências e oferecer nova tentativa ou descarte explícito. Não enviar pendências de uma conta sob a identidade de outra.

**Teste decisivo.** Uma manifestação custa 3 PE e a ficha tem 8. O servidor grava 5 PE e a resposta se perde. O celular reenviará o mesmo identificador. O saldo final deve continuar em 5 PE, com um único débito no histórico.

## Edição por painel em jogo

Atributos, Aspectos, Perícias e Habilidades são editados um de cada vez, na própria aba. A tela guarda um rascunho local, mostra a prévia dos valores derivados e só grava em **Salvar**. A função `applySection` (`packages/rules/src/section.ts`), usada pela interface e pelo servidor, copia apenas os campos da seção, recalcula o Ser e conserva o dano sofrido e os PE gastos quando o máximo muda. O servidor exige que a ficha enviada seja igual a esse resultado e recusa excesso novo ou maior nos limites do próprio painel. O que a mudança quebra em outra parte é salvo e aparece como pendência, sem remover escolhas. A seção `character` grava as quatro partes da aba Personagem em uma só ação. Cada painel é conferido sobre os outros já editados, então ela aceita e recusa o mesmo que os painéis salvos um a um. Cada gravação é uma ação no histórico e pode ser desfeita. Edições e ações comuns continuam sem poder alterar as escolhas de criação.

## Instalação e operação

- Publicar a interface e a API na mesma origem HTTPS. Preparar manifesto com nome, ícones próprios de 192 e 512 px, cores do design system, endereço inicial da seleção de personagens e modo independente. Ver o [guia de PWA do Next.js](https://nextjs.org/docs/app/guides/progressive-web-apps).
- Testar a instalação no Android e a adição à tela inicial no iPhone. Oferecer instruções compatíveis com o navegador. Preservar o acesso normal por URL.
- Limitar o cache da PWA aos recursos estáticos versionados e à tela de conexão indisponível. Não guardar respostas privadas da API ou da leitura do mestre no cache. Adiar atualizações que recarreguem a página enquanto houver edições pendentes.
- Usar Argon2id conforme as [recomendações da OWASP para senhas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Proteger cookies de sessão com HttpOnly, Secure e SameSite, verificar a origem das alterações, limitar tentativas e revogar a sessão ao sair. Ver [gestão de sessões da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- Começar com uma instância da API e um volume persistente para o SQLite. Criar cópias consistentes com a [API de backup do SQLite](https://www.sqlite.org/backup.html), por `scripts/backup.mjs`, e restaurar com `scripts/restore.mjs`, que não sobrescreve um banco existente sem `--substituir`. A restauração foi testada em banco separado. A hospedagem decidida é o PC do dono, com túnel, descrita em [operacao.md](operacao.md).
