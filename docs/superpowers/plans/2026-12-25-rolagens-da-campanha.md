# Rolagens da campanha, parte 1: plano

**Goal:** ver na caixa da tela Jogar, em tempo real, os dados de quem está na mesma campanha, cada um na sua cor.

**Architecture:** o aparelho que rola envia o resultado à API, que o repassa por uma conexão SSE aos participantes. A cena 3D passa a ter vários grupos de dados independentes; cada um usa o lance de sempre, encolhido para o seu círculo.

**Spec:** [Rolagens da campanha](../../ficha-digital/rolagem-da-campanha.md)

## Limites

- Só commits locais. Não publicar, não enviar ao GitHub, não tocar no banco em uso.
- Bandeja, selo e física não mudam. O amarelo do Circuito e a gema rosa do Astrolábio ficam como são.
- Um servidor por vez, desligado ao fim. Uma cena 3D na tela por vez.

## Review Focus

- Jogador removido com a conexão aberta não recebe mais nada: os destinatários são conferidos a cada envio.
- Oculta nunca chega ao aparelho dos amigos, nem a rerrolagem ou o dano dela.
- Fechar e reabrir o painel com dados na mesa não envia a rolagem de novo.
- A API fecha com conexões abertas, sem travar o `docker compose up`.
- Rede caiu: a rolagem do próprio jogador continua funcionando, sem erro na tela.

## Tarefas

1. **Cores** · `packages/schemas` (`coresDosDados`), `caixa-dados/cores.ts` (`tintaDe(conjunto, cor)`), `esmalte.ts`, `astrolabio.ts`, `CaixaPlana.tsx`. Teste: oito cores, amarelo igual ao de hoje, todas diferentes.
2. **Grupos na cena** · `caixa-dados/lugares.ts` (`lugares(n): {x, z, raio}[]` no disco unitário) e `cena.ts` (`porGrupos`). Teste: círculos dentro do disco e sem se tocar; aviso de fim por grupo; tudo devolvido ao fechar.
3. **Caixa com grupos** · `CaixaDeDados` ganha `grupos` e `aoPararGrupo`; `CaixaPlana` desenha os grupos sem WebGL.
4. **API** · migração `campaign_dice`; `rolls.ts` com `GET`/`PATCH /characters/:id/dice`, `POST /characters/:id/rolls`, `GET /campaigns/:id/rolls` (SSE). Testes de acesso, ocultas, cor repetida, remoção e encerramento.
5. **Proxy** · `route.ts` repassa `text/event-stream` sem prazo e sem compactar.
6. **Enviar** · `telas/rolagem/campanha.tsx`: contexto, `usePublicar`, "Rolar em segredo" e a escolha da cor nos quatro painéis.
7. **Receber** · `telas/jogar/useAmigos.ts` e `MesaRitual`: grupos, legenda, 10 segundos e caixa ampliada.
8. **Conferir** · dois navegadores de verdade, computador e celular, com imagens; todos os testes; documentação da API.
