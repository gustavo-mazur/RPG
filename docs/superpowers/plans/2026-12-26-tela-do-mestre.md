# Tela do mestre (rolagens, parte 2): plano

**Goal:** o mestre vê os dados de todos, rola em segredo ou à vista, faz suspense e revela.

**Spec:** [Rolagens da campanha](../../ficha-digital/rolagem-da-campanha.md), "Tela do mestre (parte 2)". Glossário em [CONTEXT](../../ficha-digital/CONTEXT.md).

**Contrato:** os tipos e funções de `apps/web/rede/rolagens.ts` já estão prontos e ninguém os muda sem avisar o orquestrador.

## Limites

- Quatro tarefas ao mesmo tempo, na mesma pasta, cada uma só nos seus arquivos. Quem precisa mudar arquivo de outra tarefa avisa em vez de mudar.
- Só o orquestrador faz commit. Não publicar, não enviar ao GitHub, não tocar no Docker nem no banco em uso.
- Bandeja, selo e física não mudam. Reaproveitar as peças de `packages/ui/src/dossie`. Uma cena 3D na tela por vez.
- Código denso como o vizinho, em português na web e na ui e em inglês na API. Comentário só para explicar o porquê.

## Decisões

- **Eventos SSE:** a rolagem de jogador segue sem nome de evento. As novas são `event: master` (`RolagemDoMestre`) e `event: suspense` (`{ age }`), para páginas antigas as ignorarem.
- **Secreta do mestre:** só vai à conta do mestre. Nenhum aviso, nem reenvio ao conectar, chega aos jogadores.
- **Revelar:** só as secretas do próprio mestre. A oculta de um jogador continua entre ele e o mestre. Repetir o pedido devolve a mesma rolagem e não a joga de novo.
- **"Do dia":** as últimas 12 horas, na memória da API, até 500 por campanha. Assim, a sessão que passa da meia-noite não perde a lista. Reiniciar a API a esvazia.
- **Na caixa:** cada grupo do mestre ocupa um lugar (`mestre:0` a `mestre:5`). A rolagem nova dele tira todos os grupos da anterior. O nome é "Mestre", e com mais de um grupo o teste ganha o número: "Guarda · Ataque 2".
- **Suspense:** 10 segundos na caixa da Jogar, sem dados nem total.

## Review Focus

- Jogador com a conexão aberta, ou que conecta depois, nunca recebe a secreta, só a revelada.
- Jogador chama as rotas do mestre: 404, igual a quem não participa.
- Revelar duas vezes, ou depois de a lista perder a rolagem (404), dá frase clara e não trava a tela.
- Seis grupos de 10 dados mais vários jogadores: cada um no seu lugar, e a etiqueta não cobre dados.
- Rede caiu no meio: o que o mestre montou continua lá, e a lista se completa ao reconectar.

## Tarefas

1. **API** · `apps/api/**`, `apps/web/rede/rede.test.ts`, `docs/ficha-digital/arquitetura.md`. Rotas `GET`/`PATCH /campaigns/:id/dice`, `POST /campaigns/:id/rolls`, `GET /campaigns/:id/rolls/today`, `POST /campaigns/:id/rolls/:rollId/reveal`, `POST /campaigns/:id/suspense`.
2. **Peças** · `packages/ui/src/dossie/rolagem/**`, `apps/web/app/dossie/pecas/**`. `RolagensDoDia`, `EscolhaDoConjunto` exportada, `PessoaNaCaixa.oculta`, `CaixaDaCampanha.aviso`.
3. **Jogar** · `apps/web/telas/jogar/{amigos.ts,amigos.test.ts,useAmigos.ts,MesaRitual.tsx,jogar.css}`. Grupos do mestre e suspense na caixa do jogador.
4. **Tela** · `apps/web/telas/mesa/**`, `apps/web/app/(novo)/campanhas/[id]/rolagens/page.tsx`, `app/_rotas/enderecos*`, `app/_rotas/telas.ts`, `telas/campanha/Campanha.tsx`.
5. **Ponta a ponta** (depois) · `tests/mesa-do-mestre-telas-novas.spec.ts`, com imagens no computador e no celular.
6. **Revisão** (depois) · o conjunto contra esta especificação.
