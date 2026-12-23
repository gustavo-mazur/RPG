# Regras novas, Perfil, anotações e campanha · Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Atualizar as habilidades e proficiências e acrescentar Perfil com imagem, anotações particulares e campanhas com leitura do mestre.

**Architecture:** As regras mudam no catálogo e no motor compartilhado, sem trocar identificadores gravados. Perfil, imagem, anotações e campanha ficam em tabelas próprias, fora de `sheet` e do histórico. `packages/ui` continua sem acesso à rede: recebe Perfil e Anotações prontos de `apps/web`.

**Tech Stack:** pnpm, TypeScript 5.9, Zod 4, NestJS 11, TypeORM 0.3 com better-sqlite3, Next.js, TanStack Query, idb-keyval, Vitest, node:test, Playwright. Nenhuma dependência nova.

**Spec:** [Campanha, Perfil e anotações (Q48–Q62, Q74 e Q75)](../../ficha-digital/campanha-perfil.md) · [Habilidades e proficiências (Q63–Q73)](../../ficha-digital/mudancas-habilidades.md) · [ADR 0006](../../adr/0006-campanha-com-conta-do-mestre.md) · [Glossário](../../ficha-digital/CONTEXT.md)

## Global Constraints

- Textos da interface em português do Brasil. Usar Campanha, Convite, Perfil e Anotações. "Mesa" continua sendo o painel de rolagem, e `sessions`, os logins.
- Os `id` das habilidades não mudam (`atualidade-marcial` etc.): estão gravados em fichas e no histórico. Só mudam `name`, `description`, `level`, `repeatable` e `usage`.
- Todo campo novo em `sheetSchema` é opcional. Fichas e operações antigas precisam continuar válidas.
- Nada é apagado de uma ficha existente. O que descumprir uma regra vira pendência.
- Imagem, descrição, história e anotações nunca entram em `sheet`, `Operation` ou `view()`.
- Nem o mestre nem o link de leitura recebem anotações do jogador, em nenhuma resposta.
- Recurso sem permissão responde 404, como as fichas hoje.
- Painel do mestre: uma requisição a cada 30 s, só com a aba visível. Corpo máximo: 1 MB.
- Trabalhar no branch `campanha-e-perfil`. Não tocar no arquivo `WhatsApp Image 2026-12-21 at 21.49.32.jpeg`.
- Mensagens de commit em português, com a linha de coautoria configurada na sessão.
- Não publicar nos contêineres nem tocar no volume `convergencia_fichas` antes da Tarefa 12.

## Review Focus

1. Foto grande de celular ou PNG transparente: vira JPEG dentro do limite, com fundo branco (Tarefa 5).
2. Ficha antiga sem os campos novos: abre, salva e desfaz uma ação anterior (Tarefa 2).
3. Trocar de aba ou perder a conexão logo após digitar uma anotação: o texto não se perde (Tarefa 6).
4. A mesma anotação aberta em dois aparelhos: o segundo recebe aviso e não sobrescreve (Tarefa 6).
5. Jogador retira a ficha enquanto o mestre a lê: a tela deixa de mostrar os dados na próxima atualização (Tarefa 10).

## Arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `packages/catalog/src/index.ts` | Lista de proficiências e versão em vigor das habilidades |
| `packages/rules/src/{calculate,actions,index}.ts` | Cálculo, rolagem e pendências |
| `apps/api/src/migrations/campaigns.ts` | Tabelas novas |
| `apps/api/src/access.ts` (novo) | Única decisão de quem lê uma ficha |
| `apps/api/src/{profiles,notes,campaigns}.ts` (novos) | Um controlador por assunto |
| `apps/web/app/autosave.ts` (novo) | Salvamento de texto com rascunho local |
| `apps/web/app/{profile,notes,campaigns}.tsx` (novos) | Telas |
| `packages/ui/src/mesa.ts` (novo) | Preferência de Mesa aberta ou fechada |
| `apps/web/app/image.ts` (novo) | Redução e recorte no aparelho |

**Verificação completa.** Onde o plano disser "verificação completa", rodar as três partes em paralelo e exigir as três saídas em zero:

```bash
mkdir -p tmp/logs
pnpm exec vitest run packages >tmp/logs/regras.log 2>&1 & a=$!
pnpm --filter @rpg/api test >tmp/logs/api.log 2>&1 & b=$!
pnpm typecheck >tmp/logs/tipos.log 2>&1 & c=$!
f=0; wait $a || f=1; wait $b || f=1; wait $c || f=1; tail -n 12 tmp/logs/{regras,api,tipos}.log; exit $f
```

Rodar os testes de ponta a ponta depois dela, sem outro build em andamento, com `pnpm exec playwright test <arquivos>`. O Playwright já divide os arquivos entre 3 processos.

---

# Parte A · Regras

### Task 1: Habilidades e proficiências no motor

**Files:**
- Modify: `packages/catalog/src/index.ts`, `packages/schemas/src/index.ts`, `packages/rules/src/{calculate,actions,index,section}.ts`
- Test: `packages/rules/src/regras-2312.test.ts` (novo); atualizar `habilidades.test.ts`, `plano.test.ts`, `rules.test.ts`, `livro.test.ts` onde fixam a regra antiga

**Interfaces — Produces:**
- `abilities` exportado de `index.ts` com as mudanças por cima do texto impresso, como já ocorre com `skills`. `book.ts` continua fiel ao PDF.
- `proficiencies: {id,name}[]`: `brancas` Armas brancas e de arremesso · `disparo` Armas de disparo · `fogo` Armas de fogo · `protecao-1` Proteção 1 · `protecao-2` Proteção 2 · `ciberneticos` Itens cibernéticos · `essencia` Itens de Essência
- Em `sheetSchema`: `trained?: ProficiencyId[]`, sem repetição. O campo `proficiencies: string[]` permanece e passa a ser "Outras". Em `itemSchema`: `proficiency?: ProficiencyId | ''`
- `RollOptions` ganha `removeSmallest?: boolean`, `raiseSmallest?: boolean`, `defenseAbility?: boolean`
- `calculate()` ganha `maxEffects: number`, `dodgeBoosted: number | null`, `blockBoosted: number | null`
- `lacksProficiency(s: Sheet, item: Item): boolean`
- `creationIssues(sheet: Sheet, playing = false)`, com os novos `Place`: `'proficiencies'` e `'effects'`

- [ ] **Step 1: Escrever os testes que falham**, com um auxiliar `sheet(patch)` que parte de `emptySheet()`

```ts
// Nomes e níveis
expect(ability('atualidade-marcial').name).toBe('Artes Marciais')
expect(ability('atualidade-com-armas-brancas').name).toBe('Acuidade com Armas Brancas')
expect(ability('atualidade-com-armas-de-fogo').name).toBe('Precisão Aumentada')
expect(ability('golpe-poderoso').name).toBe('Ataque Poderoso')
expect(ability('eficiencia').level).toBe(2)
expect(ability('guardiao').level).toBe(2)
expect(ability('dominio-aprimorado')).toMatchObject({ level: 1, repeatable: false })
// Dados de perícia em Luta grau 2 (d4 e d6)
const faces = (o: RollOptions) => rollPlan(luta2, 'luta', 'forca', o).dice.filter(d => d.source === 'Perícia').map(d => d.faces)
expect(faces({ removeSmallest: true })).toEqual([6])
expect(faces({ raiseSmallest: true }).sort()).toEqual([6, 6])
expect(faces({ removeLargest: true, raiseSmallest: true })).toEqual([6])
// Defesa com Reflexos e Resistência em grau 2, Vigor 3 e as duas habilidades
expect(calculate(defensor)).toMatchObject({ dodge: 3, dodgeBoosted: 5, block: 6, blockBoosted: 8 })
expect(calculate(semHabilidade)).toMatchObject({ dodge: 3, dodgeBoosted: null, blockBoosted: null })
expect(rollPlan(defensor, 'reflexos', 'destreza', { activeDefense: true }).applied).toEqual([])
expect(rollPlan(defensor, 'reflexos', 'destreza', { activeDefense: true, defenseAbility: true }).applied).toEqual(['Esquiva Instintiva'])
// Custos
expect(abilityOptions(guarda, 'guardiao').map(o => o.pe)).toEqual([0, 1])
expect(abilityOptions(defensor, 'bloqueio-firme').map(o => o.pe)).toEqual([1])
expect(abilityOptions(defensor, 'esquiva-instintiva').map(o => o.pe)).toEqual([1])
// Efeitos conhecidos e cartas
expect(calculate(base).maxEffects).toBe(5)
expect(calculate(comDominio)).toMatchObject({ maxEffects: 7, maxCards: comDominio.aspects.introspeccao })
expect(messages({ ...pronto, essence: { ...pronto.essence, effects: seisEfeitos } })).toContain('O número de efeitos conhecidos supera o limite de 5.')
// Proficiências
expect(messages({ ...pronto, trained: ['fogo'] })).toContain('Escolha exatamente 2 proficiências.')
expect(messages({ ...pronto, trained: ['fogo', 'brancas', 'disparo'] })).toContain('Escolha exatamente 2 proficiências.')
expect(messages({ ...pronto, trained: ['fogo', 'brancas', 'disparo'] }, true)).not.toContainEqual(expect.stringMatching(/proficiências/))
expect(messages({ ...pronto, trained: undefined }, true)).toContain('Escolha pelo menos 2 proficiências.')
expect(lacksProficiency(sheet({ trained: ['brancas'] }), { ...arma, proficiency: 'fogo' })).toBe(true)
expect(lacksProficiency(sheet({}), { ...arma, proficiency: undefined })).toBe(false)
```

- [ ] **Step 2: Rodar** `pnpm exec vitest run packages/rules/src/regras-2312.test.ts`. Esperado: FAIL por nomes e campos ausentes.
- [ ] **Step 3: Implementar.** Decisões:
  - As descrições usam o texto da coluna "Regra nova" da spec. `page` continua a do PDF.
  - Em `rollPlan`: primeiro retirar dados, depois subir o menor dos restantes. Passos `4→6→8→10→12`, com 12 como teto.
  - `dodge` e `block` passam a ser sempre os valores comuns. Os `Boosted` trocam a metade da maior face por `soma das faces ÷ 2` e conservam os demais modificadores. Sem treinamento, `null` e o aviso atual.
  - Domínio Aprimorado sai de `maxCards`. O limite de efeitos conta `essence.effects`, já incluído o primário. É um máximo: ter menos não gera pendência.
  - `calculate().warnings` recebe `<item> sem proficiência em <categoria>. O uso é mais difícil; o mestre define quanto.` para item equipado, e o mesmo para implante cibernético instalado sem `ciberneticos`. Nenhum valor numérico muda.
  - `validateCreation` usa `playing = false`.
- [ ] **Step 4: Atualizar os testes antigos** só onde a spec mudou a regra. `livro.test.ts` compara com o texto impresso e deve ler `book.ts`.
- [ ] **Step 5:** Verificação completa. A API pode falhar só porque os recrutas de teste não têm `trained`: acrescentar `trained: ['brancas', 'fogo']` em `apps/api/test/api.test.ts` e `tests/support/sheets.ts`. Esperado: tudo passa.
- [ ] **Step 6: Commit** `Atualiza habilidades e proficiências no motor de regras`

### Task 2: Regras novas na interface

**Files:**
- Modify: `packages/ui/src/{Session,Desktop,Inventory,Essence,Panels,SheetEditor,Character}.tsx`
- Test: `tests/regras.spec.ts` (novo), `tests/{jogo,desktop,criacao}.spec.ts`, `apps/api/test/api.test.ts`

**Interfaces:**
- Consumes: tudo que a Tarefa 1 produz.
- Produces: `Roll` recebe `strike?: 'unarmed' | 'melee' | 'ranged'`. `Proficiencies({creating}: {creating: boolean})` em `Inventory.tsx`. `RollState` ganha `skillReroll: boolean` e `defense: boolean`.

- [ ] **Step 1: Escrever os testes que falham** em `tests/regras.spec.ts`:
  - `Artes Marciais`: em "Ataque desarmado", marcar "Dois golpes · Artes Marciais" retira o menor dado e mostra "Se acertar, role o dano duas vezes". PE não muda.
  - `Acuidade`: depois de rolar com arma corpo a corpo, "Rerrolar" aparece em cada dado de perícia e some de todos após um uso.
  - `Precisão Aumentada`: aparece para arma `fogo` e `disparo`, não para `brancas` nem sem categoria. Marcar troca d4 por d6 e avisa "Gasta a ação de movimento".
  - `Ataque Poderoso`: aparece em ataque desarmado e com arma, e não em Conjurar.
  - `Esquiva Instintiva`: na Defesa Ativa, marcar "Usar Esquiva Instintiva · reação + 1 PE" mantém um dado a mais. Confirmar leva PE de 8 para 7.
  - `Defesa`: mostra `Esquiva +3` e `com Esquiva Instintiva +5`.
  - `Proficiências`: na criação, com 2 marcadas, as outras ficam desabilitadas. Em jogo, é possível marcar a terceira.
  - `Efeitos`: com 5 marcados, o sexto fica desabilitado.
- [ ] **Step 2: Escrever em `api.test.ts` o teste de ficha antiga (Review Focus 2):** gravar direto no banco uma ficha ativa sem `trained` e uma ação com `before` antigo; `GET`, `PATCH` de `motivation` e `undo` respondem 200, e nenhum acrescenta `trained`.
- [ ] **Step 3: Rodar** `pnpm exec playwright test tests/regras.spec.ts`. Esperado: FAIL.
- [ ] **Step 4: Implementar.** Decisões:
  - "Ataque desarmado" é uma linha fixa em Ataques, com a perícia Luta. O livro não define o dano base: mostrar `Dano a definir com o mestre` e o bônus de Força.
  - Item ganha o seletor "Categoria de proficiência": armas oferecem `brancas`, `disparo`, `fogo`, `ciberneticos`, `essencia`; armaduras, `protecao-1` e `protecao-2`; escudos, só `protecao-1`; outros itens, `ciberneticos` e `essencia`. O campo livre "Categoria" permanece.
  - Arma à distância sem categoria mostra "Defina a categoria na mochila para usar Precisão Aumentada", se o agente tiver a habilidade.
  - Proficiências fica na etapa Equipamentos e na aba Mochila, com as antigas em "Outras".
  - `Pending` ganha "Proficiências" (leva à Mochila) e "Efeitos" (leva à Essência). `stepOf`: `proficiencies: 5`, `effects: 4`. `Pending` chama `creationIssues(saved, true)`.
- [ ] **Step 5: Rodar** a verificação completa e depois `pnpm exec playwright test tests/regras.spec.ts tests/jogo.spec.ts tests/desktop.spec.ts tests/criacao.spec.ts`. Esperado: tudo passa.
- [ ] **Step 6: Commit** `Leva as regras novas às rolagens, à mochila e à criação`

### Task 3: Livro e documentação das regras

**Files:**
- Modify: `regras/05_habilidades/{combate,defesa,introspeccao}.md`, `regras/03_recursos/inventario.md`, `notas-de-leitura.md`, `docs/ficha-digital/{habilidades,calculos,rolagens}.md`
- Generated: `livro-completo.md`, `regras/_index.md`, `check.md`, tabelas dos `CONTEXT.md`

- [ ] **Step 1:** Preservar o texto do PDF e pôr abaixo de cada habilidade um bloco `> **Atualização do autor (23/12/2026):** …`, como em `regras/01_personagem/aspectos.md:35`. Acrescentar os nomes novos às `tags`. As proficiências entram em `inventario.md`, p. 35.
- [ ] **Step 2:** Somar as linhas em "Regras atualizadas depois do PDF" e registrar duas lacunas: o dano desarmado e o tamanho da dificuldade sem proficiência.
- [ ] **Step 3:** Rodar `uv run --no-project python -I _tools/livro.py --gerar` e depois o mesmo comando sem `--gerar`. Esperado: `pass`.
- [ ] **Step 4: Commit** `Registra no livro as regras de 23/12/2026`

---

# Parte B · Perfil e anotações

### Task 4: Tabelas, acesso e API do Perfil

**Files:**
- Create: `apps/api/src/migrations/campaigns.ts`, `apps/api/src/access.ts`, `apps/api/src/profiles.ts`
- Modify: `apps/api/src/{db,entities,main,characters}.ts`, `apps/web/app/api/[...path]/route.ts`
- Test: `apps/api/test/perfil.test.ts`, `apps/api/test/support.ts` (servidor e contas de teste)

**Interfaces — Produces:**

| Tabela | Colunas |
| --- | --- |
| `profiles` | `characterId` PK, `description`, `history`, `revision`, `updatedAt` |
| `portraits` | `characterId` PK, `version` (uuid), `image` BLOB, `thumb` BLOB, `crop` JSON |
| `campaigns` | `id` PK, `name`, `masterId`, `code` UNIQUE, `createdAt` |
| `campaign_members` | PK (`campaignId`, `userId`), `joinedAt` |
| `campaign_characters` | `characterId` PK, `campaignId`, `joinedAt` |
| `notes` | `id` PK, `characterId` NULL, `campaignId` NULL, `aboutId` NULL, `title`, `body`, `revision`, `createdAt`, `updatedAt` |

Todas as referências usam `ON DELETE CASCADE`, menos `notes.aboutId`, com `SET NULL`. `notes` tem `CHECK((characterId IS NULL) <> (campaignId IS NULL))`. `characterId` como chave primária em `campaign_characters` garante uma campanha por vez.

```ts
// access.ts
export async function readable(em: EntityManager, userId: string, characterId: string): Promise<{ character: Character; role: 'owner' | 'master' }> // 404 nos demais casos
export async function sameCampaign(em: EntityManager, userId: string, characterId: string): Promise<boolean>
// profiles.ts
export type Crop = { x: number; y: number; zoom: number } // x e y de 0 a 1; zoom de 1 a 4
export type ProfileView = { description: string; history: string; revision: number; portrait: { version: string; crop: Crop } | null }
export async function profileOf(em: EntityManager, characterId: string): Promise<ProfileView>
```

| Rota | Quem | Resposta |
| --- | --- | --- |
| `GET /characters/:id/profile` | dono | `ProfileView & { shared: boolean }` |
| `PATCH /characters/:id/profile` | dono | envia `{revision, description, history}`, até 20.000 caracteres cada; 409 se a revisão divergir |
| `POST /characters/:id/portrait` | dono | envia `{image?, thumb, crop}` em base64; sem `image`, só muda o recorte |
| `DELETE /characters/:id/portrait` | dono | `{ok: true}` |
| `GET /characters/:id/portrait/full` | dono, mestre | JPEG |
| `GET /characters/:id/portrait/thumb` | dono, mestre, mesma campanha | JPEG |
| `GET /shared/portrait/full` | credencial do link | JPEG |

- [ ] **Step 1: Escrever os testes que falham:**
  - Perfil vazio devolve `{description:'', history:'', revision:0, portrait:null, shared:false}`.
  - Salvar não muda `revision` da ficha nem cria item em `/actions`, e a última ação continua podendo ser desfeita.
  - Revisão antiga → 409. Outra conta → 404 em todas as rotas.
  - Imagem acima de 500 KB, miniatura acima de 80 KB ou bytes que não comecem por `FF D8 FF` → 400.
  - `GET` da imagem devolve `image/jpeg`, os mesmos bytes e `Cache-Control: private, max-age=86400`.
  - Duplicar copia textos e imagem com outra `version`. Excluir a ficha zera as linhas de `profiles`, `portraits` e `notes`.
  - `GET /shared/character` traz `profile`. A palavra secreta gravada numa linha de `notes` não aparece na resposta.
  - A migração roda sobre um banco criado só com `Initial1797624000000` e contendo uma ficha, que continua legível.
- [ ] **Step 2: Rodar** `node --require ts-node/register --test test/perfil.test.ts` em `apps/api`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** `GET /characters` ganha `portrait: string | null` (a versão), sem alterar `view()`. No proxy, repassar `Content-Type` e `Cache-Control` da API somente quando o tipo for exatamente `image/jpeg`.
- [ ] **Step 4:** Verificação completa. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Guarda perfil e imagem fora do histórico da ficha`

### Task 5: Aba Perfil

**Files:**
- Create: `apps/web/app/{autosave.ts,image.ts,profile.tsx}`
- Modify: `apps/web/app/{editor.tsx,page.tsx,client.ts,base.css}`, `packages/ui/src/{sections.ts,SheetEditor.tsx,Desktop.tsx,Character.tsx,common.tsx,sheet.css}`, `packages/ui/src/icones/{geometria.mjs,geometria.d.mts}`
- Test: `tests/perfil.spec.ts`; atualizar `{criacao,desktop,jogo,layout,salvamento,compartilhamento}.spec.ts`

**Interfaces:**
- Consumes: rotas da Tarefa 4.
- Produces:

```ts
// autosave.ts — grava 800 ms após a última tecla e guarda o rascunho no IndexedDB a cada mudança
export type SaveState = 'salvo' | 'salvando' | 'aguardando' | 'conflito'
export function useAutosave<T extends object>(o: { key: string; saved: T & { revision: number }; send: (value: T, revision: number) => Promise<{ revision: number }> }):
  { value: T; set: (patch: Partial<T>) => void; state: SaveState; reload: () => void }
// image.ts
export async function reduce(file: File): Promise<Blob>              // JPEG, lado maior até 1280 px, até 500 KB
export async function cropThumb(source: Blob, crop: Crop): Promise<Blob> // JPEG 320×320, até 80 KB
// EditorProps
profile?: ReactNode; notes?: ReactNode
```

- [ ] **Step 1: Escrever os testes que falham:**
  - A aba Perfil mostra nome, jogador, patente, esquadrão e motivação. O Resumo não os mostra mais.
  - A etapa 1 se chama "Perfil". Concluir a criação sem imagem, descrição e história funciona.
  - Descrição e história continuam lá após recarregar.
  - **Review Focus 1:** enviar um PNG transparente de 4000×3000 gerado no teste com `sharp`. A imagem salva é JPEG, com lado maior de 1280, até 500 KB e canto branco.
  - Arquivo de texto renomeado para `.png` mostra "Não foi possível abrir esta imagem. Use JPG, PNG ou WebP."
  - Ajustar o enquadramento troca a miniatura e conserva a imagem inteira. Remover volta ao espaço vazio.
  - Com link ativo, o Perfil mostra "Quem tem o link de leitura também vê este Perfil."
  - O link aberto sem conta mostra história e imagem, sem controles de edição.
- [ ] **Step 2: Rodar** `pnpm exec playwright test tests/perfil.spec.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** Decisões:
  - `tabs = ['Resumo','Testes','Combate','Essência','Mochila','Perfil','Anotações']`, para manter os índices atuais. Anotações só aparece quando `notes` é recebido. Atalhos de 1 a 7.
  - No celular, `.se-tabs` usa 4 colunas em duas linhas, sem rolagem horizontal.
  - Ícones `nav-perfil` (busto) e `nav-anotacoes` (caderno), no traço dos demais.
  - `reduce` desenha sobre fundo branco e baixa a qualidade de 0,85 em passos de 0,1 até caber, com mínimo de 0,45. Se ainda passar, reduz o lado para 960.
  - Enquadramento por arraste e um controle de zoom acessível pelo teclado.
  - No link de leitura, buscar a imagem com `Authorization` e exibi-la por `URL.createObjectURL`, liberada ao desmontar.
  - O rascunho do autosave é apagado só após a confirmação do servidor. Em `conflito`, mostrar "Este texto mudou em outro aparelho", com "Copiar meu texto" e "Usar a versão salva".
  - O cartão da lista de personagens mostra a miniatura quando existir.
- [ ] **Step 4:** Verificação completa, `pnpm icones:conferir` e a suíte `pnpm test:e2e`. Esperado: tudo passa, inclusive o teste de largura em 320 px.
- [ ] **Step 5: Commit** `Acrescenta a aba Perfil com imagem, descrição e história`

### Task 6: Anotações do jogador

**Files:**
- Create: `apps/api/src/notes.ts`, `apps/web/app/notes.tsx`
- Modify: `apps/api/src/main.ts`, `apps/web/app/editor.tsx`
- Test: `apps/api/test/anotacoes.test.ts`, `tests/anotacoes.spec.ts`

**Interfaces:**
- Consumes: `useAutosave`, tabela `notes`.
- Produces: `type NoteView = {id, title, body, aboutId: string | null, revision, createdAt, updatedAt}` e `<Notes base={path} about?={{id,name}[]}/>`, reutilizado pela Tarefa 11. Rotas em `/characters/:id/notes`: `GET`, `POST {id, title, body}`, `PATCH /:noteId {revision, title, body}`, `DELETE /:noteId`.

- [ ] **Step 1: Testes da API que falham:** só o dono acessa. O mesmo `POST` repetido devolve a mesma nota, sem duplicar. Revisão antiga → 409 e o texto salvo não muda. Título até 120, texto até 20.000 e 500 notas por ficha. Ordem por `createdAt` decrescente.
- [ ] **Step 2: Testes de tela que falham:**
  - Criar duas notas, buscar por palavra sem acento e encontrar a certa.
  - **Review Focus 3:** digitar, trocar de aba em menos de 800 ms e voltar: o texto está lá. Digitar sem conexão, recarregar com conexão: o texto é salvo.
  - **Review Focus 4:** abrir a nota em dois contextos, salvar no primeiro e digitar no segundo: aparece o aviso, e o servidor mantém o primeiro texto.
  - A tela diz "Só você vê estas anotações. O mestre não tem acesso."
- [ ] **Step 3: Rodar os dois arquivos.** Esperado: FAIL.
- [ ] **Step 4: Implementar.** Anotações continua utilizável enquanto uma ação da ficha está sendo gravada, portanto fora do `fieldset disabled={locked}`. Excluir pede confirmação. A busca é local.
- [ ] **Step 5:** Verificação completa e `pnpm exec playwright test tests/anotacoes.spec.ts tests/compartilhamento.spec.ts`. Esperado: tudo passa.
- [ ] **Step 6: Commit** `Acrescenta as anotações particulares do jogador`

### Task 7: Fechar a Mesa e anotar por ela

**Files:**
- Create: `packages/ui/src/mesa.ts`
- Modify: `packages/ui/src/{Desktop,common}.tsx`, `packages/ui/src/desktop.css`, `apps/web/app/{notes,editor}.tsx`
- Test: `tests/desktop.spec.ts`

**Interfaces:**
- Consumes: rotas de anotações da Tarefa 6 e a aba Anotações da Tarefa 5.
- Produces: `useMesaHidden(): [boolean, (hidden: boolean) => void]`, guardado em `localStorage` (`rpg:mesa`, valores `fechada` e `aberta`). `QuickNotes({base})` em `notes.tsx`. `EditorProps.quickNotes?: ReactNode`.

- [ ] **Step 1: Escrever os testes que falham**, em 1440 px:
  - "Fechar Mesa" esconde a coluna, o conteúdo ocupa o espaço dela e o foco vai para "Mesa · Rodada 1", na lateral. Esse botão reabre a coluna.
  - Fechada, continua fechada após recarregar.
  - Com ela fechada, rolar Reflexos abre a Mesa com a ação. Fechar a ação esconde a coluna de novo, e a rolagem não confirmada volta em "Retomar Reflexos" ao reabrir.
  - Com ela fechada, Compartilhar e Histórico abrem a coluna e, ao fechar, ela some.
  - Escrever em "Anotar algo da sessão" e salvar põe a nota no topo das 3 mais recentes e também na aba Anotações, sem recarregar. "Ver todas" abre a aba.
  - Um texto digitado e não salvo continua no campo depois de fechar e reabrir a Mesa.
  - No link de leitura, a Mesa pode ser fechada e não mostra anotações.
  - Em 1024 px, a Mesa continua abrindo por cima e fechando com Esc.
- [ ] **Step 2: Rodar** `pnpm exec playwright test tests/desktop.spec.ts`. Esperado: FAIL nos casos novos.
- [ ] **Step 3: Implementar.** Decisões:
  - Com 1280 px ou mais, a Mesa aparece quando não está fechada, ou quando há ação em andamento, ou quando Compartilhar ou Histórico está aberto. Abrir por uma ação não muda a preferência gravada.
  - Fechada, a grade perde a terceira coluna. O botão da lateral, que hoje só existe abaixo de 1280 px, aparece também nesse caso.
  - Na criação, a coluna "Valores da ficha" não muda.
  - Anotações fica depois de Últimas ações: campo de texto, "Salvar anotação", as 3 mais recentes e "Ver todas". A Mesa só cria notas; editar e excluir ficam na aba.
  - As duas áreas usam a mesma chave de consulta. O texto em digitação usa `useKept('nota')`.
- [ ] **Step 4:** Verificação completa e `pnpm exec playwright test tests/desktop.spec.ts tests/anotacoes.spec.ts`. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Permite fechar a Mesa e anotar por ela`

---

# Parte C · Campanha

### Task 8: API da campanha

**Files:**
- Create: `apps/api/src/campaigns.ts`
- Modify: `apps/api/src/main.ts`, `apps/api/src/access.ts`
- Test: `apps/api/test/campanhas.test.ts`

**Interfaces — Produces:**

```ts
type Basic = { id: string; name: string; player: string; portrait: string | null; mine: boolean }
type Vital = Basic & { active: boolean; pv: number; maxPv: number; pe: number; maxPe: number; overload: number; maxOverload: number; defense: number; conditions: string[] }
type CampaignView =
  | { id: string; name: string; role: 'master'; code: string; members: { id: string; name: string }[]; characters: Vital[] }
  | { id: string; name: string; role: 'player'; masterName: string; characters: Basic[] }
```

| Rota | Uso |
| --- | --- |
| `GET /campaigns` · `POST /campaigns {name}` | Listar `{id, name, role}` · criar, com nome de 1 a 80 caracteres |
| `GET /campaigns/invites/:code` · `POST /campaigns/join {code}` | Ver `{name, masterName}` · entrar. Declarar antes das rotas com `:id` |
| `GET`, `PATCH {name}`, `DELETE /campaigns/:id` | Abrir · renomear e excluir, só o mestre |
| `POST /campaigns/:id/code` · `DELETE /campaigns/:id/members/:userId` | Trocar convite · remover jogador e trocar convite, na mesma transação |
| `POST /campaigns/:id/leave` | Sair |
| `POST /campaigns/:id/characters {characterId}` · `DELETE /campaigns/:id/characters/:characterId` | Levar · retirar, só o dono |
| `GET /campaigns/:id/characters/:characterId` | Mestre: `CharacterView & { profile: ProfileView }` |

- [ ] **Step 1: Escrever os testes que falham:**
  - Mestre, duas jogadoras e um estranho. O estranho recebe 404 em todas as rotas `:id`.
  - A jogadora recebe só as chaves de `Basic`, e a resposta não contém `code`, `pv` nem e-mail.
  - O mestre lê a ficha e recebe 404 em `PATCH`, `/actions`, `/profile` e `/notes`. A palavra secreta de uma anotação não aparece em nenhuma resposta dele.
  - Ficha não levada → 404 para o mestre. Retirada → 404 na requisição seguinte.
  - Levar ficha que está em outra campanha → 409 "Esta ficha já está em outra campanha. Retire-a de lá primeiro."
  - Remover jogadora retira as fichas dela, troca o código, e o antigo responde 404. As fichas continuam na conta dela.
  - Excluir a campanha conserva as fichas. Duplicar uma ficha não leva a campanha.
  - O mestre que tenta entrar pelo próprio convite ou levar a própria ficha recebe 409. Entrar duas vezes responde 200 sem duplicar.
  - A 21ª tentativa de código em 10 minutos pela mesma conta → 429.
- [ ] **Step 2: Rodar** o arquivo. Esperado: FAIL.
- [ ] **Step 3: Implementar.** Código de 8 caracteres de `23456789ABCDEFGHJKMNPQRSTUVWXYZ`, com `randomInt`, aceito em minúsculas e com espaço ou hífen. Os números de `Vital` vêm de `calculate`. `conditions` traz os nomes em vigor: duração `manual` ou `remaining > 0`. Limitar consultas de convite com `Attempts.check(req, 'convite', userId, 20)`.
- [ ] **Step 4:** Verificação completa. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Cria a API de campanhas com convite e leitura do mestre`

### Task 9: Telas de campanha e convite

**Files:**
- Create: `apps/web/app/campaigns.tsx`
- Modify: `apps/web/app/{page.tsx,client.ts,base.css}`
- Test: `tests/campanhas.spec.ts`

**Interfaces — Produces:** endereços `#campanhas`, `#campanha=<id>`, `#convite=<código>` e `#mestre=<campanha>/<ficha>`. Componentes `Campaigns`, `Campaign` e `Invite`.

- [ ] **Step 1: Escrever os testes que falham:**
  - A tela inicial tem "Personagens" e "Campanhas". Criar campanha mostra link e código, com "Copiar".
  - Visitante abre o convite, cadastra-se e volta ao convite, que mostra nome da campanha e do mestre.
  - Antes de entrar, aparece "O mestre poderá ler as fichas que você levar, incluindo o Perfil. Suas anotações continuam só suas."
  - A jogadora leva uma ficha pronta e um rascunho, retira um deles e vê os colegas só com imagem e nomes.
  - "Entrar com código" aceita o código com hífen e minúsculas. Um código inválido mostra "Convite inválido ou trocado pelo mestre."
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.** Guardar o convite em `sessionStorage` (`rpg:convite`) até entrar ou recusar, porque `Auth` limpa o endereço. Sair, remover, trocar convite e excluir pedem confirmação, e excluir cita que as anotações do mestre serão apagadas.
- [ ] **Step 4:** Verificação completa e `pnpm exec playwright test tests/campanhas.spec.ts tests/auth.spec.ts tests/biblioteca.spec.ts`. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Acrescenta as telas de campanha e convite`

### Task 10: Painel do mestre

**Files:**
- Modify: `apps/web/app/{campaigns.tsx,editor.tsx,base.css}`
- Test: `tests/painel-mestre.spec.ts`

**Interfaces:** Consumes `Vital`, rota de leitura do mestre e `SheetEditor` com `readOnly`. Produces `MasterSheet({campaignId, characterId})`.

- [ ] **Step 1: Escrever os testes que falham:**
  - O cartão mostra imagem, nome, jogador, PV, PE, Sobrecarga, Defesa e condição ativa. Um rascunho mostra "Em criação".
  - A jogadora perde 4 PV. Após 30 s simulados, o cartão muda sem recarregar. Com a aba oculta por 95 s, nenhuma requisição sai.
  - Três cartões geram uma requisição de dados por atualização, e as miniaturas não são pedidas de novo.
  - A ficha aberta tem Perfil, não tem Anotações, Histórico, Editar nem Rolar.
  - **Review Focus 5:** a jogadora retira a ficha com ela aberta na tela do mestre. Na atualização seguinte aparece "Esta ficha não está mais na campanha.", e o nome do personagem some.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** com os mesmos parâmetros de consulta de `Shared`: 30 s, só com a aba visível, parando no 404. Em erro 404, não exibir os dados guardados.
- [ ] **Step 4:** Verificação completa e `pnpm exec playwright test tests/painel-mestre.spec.ts tests/compartilhamento.spec.ts`. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Mostra ao mestre o painel da campanha e as fichas em leitura`

### Task 11: Anotações do mestre

**Files:**
- Modify: `apps/api/src/notes.ts`, `apps/web/app/{notes.tsx,campaigns.tsx}`
- Test: `apps/api/test/anotacoes.test.ts`, `tests/anotacoes.spec.ts`

**Interfaces:** Consumes `Notes` e `NoteView`. Produces as mesmas rotas da Tarefa 6 sob `/campaigns/:id/notes`, com `aboutId` em `POST` e `PATCH`.

- [ ] **Step 1: Escrever os testes que falham:** só o mestre acessa, e a jogadora recebe 404. `aboutId` precisa ser de uma ficha da campanha; senão, 400. Quando a ficha é retirada, a nota permanece e `aboutId` vira `null`. Excluir a campanha apaga as notas dela. Na tela, filtrar por personagem mostra só as notas ligadas.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.** Limpar `aboutId` nas três saídas: retirar ficha, sair e ser removido.
- [ ] **Step 4:** Verificação completa e `pnpm exec playwright test tests/anotacoes.spec.ts`. Esperado: tudo passa.
- [ ] **Step 5: Commit** `Acrescenta as anotações do mestre na campanha`

---

# Entrega

### Task 12: Documentação, conferência e publicação

**Files:** Modify `docs/ficha-digital/{arquitetura,plano,operacao,campanha-perfil,mudancas-habilidades}.md`, `DESIGN.md`, `PRODUCT.md`, `README.md`, `AGENTS.md`

- [ ] **Step 1:** Atualizar tabelas, rotas, abas, atalhos e o estado das duas specs para "implementado". Em `operacao.md`, trocar a conta de requisições: o painel usa cerca de 120 por hora para a campanha inteira, mais 120 por hora se uma ficha estiver aberta no lugar dele.
- [ ] **Step 2:** Verificação completa e `pnpm test:e2e`. Esperado: nenhuma falha.
- [ ] **Step 3:** Conferir as telas novas em 320, 390, 1024 e 1440 px, com imagens de tela.
- [ ] **Step 4: Commit** `Documenta campanha, Perfil, anotações e regras de 23/12`
- [ ] **Step 5: Pedir autorização ao dono** antes de publicar: a ficha sai do ar por alguns minutos.
- [ ] **Step 6:** Com a autorização, fazer a cópia de segurança de [operacao.md](../../ficha-digital/operacao.md#cópia-de-segurança) e confirmar `Backup concluído`. Restaurar essa cópia em um banco separado, subir a API nova sobre ele e abrir uma ficha existente.
- [ ] **Step 7:** `docker compose up -d --build`. Esperado: `api` e `web` como `healthy`, e uma ficha existente abre com os mesmos PV e PE.
