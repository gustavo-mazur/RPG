# Rolagem em conjunto (rolagens, parte 3): plano

**Goal:** o mestre chama jogadores para um teste, cada um prepara o seu, e os dados de todos caem no mesmo instante.

**Spec:** [Rolagens da campanha](../../ficha-digital/rolagem-da-campanha.md), "Rolagem em conjunto (parte 3)". Glossário em [CONTEXT](../../ficha-digital/CONTEXT.md).

**Contrato:** `apps/web/rede/rolagens.ts` (API e eventos) e `apps/web/telas/rolagem/chamado.ts` (entre os painéis e o chamado) estão prontos. Ninguém os muda sem avisar o orquestrador.

## Limites

Os mesmos da [parte 2](2026-12-26-tela-do-mestre.md): cada tarefa só nos seus arquivos, commit só do orquestrador, sem publicar, sem Docker nem banco em uso, uma cena 3D por vez, peças prontas do dossiê, bandeja e física intactas.

## Decisões

- **Caem juntos:** ao tocar em "Pronto", o aparelho sorteia e envia. A API guarda sem contar os valores a ninguém e solta todos em um evento só (`release`). Quem fica pronto não vê o próprio resultado antes.
- **Quando soltam:** sozinhos, quando todos estão prontos, ou quando o mestre toca em "Soltar os dados" com pelo menos um pronto.
- **Uma por campanha:** novo chamado com outro aberto dá 409. O chamado esquecido vence em 30 minutos.
- **Quem entra:** o mestre escolhe fichas da campanha. A ficha que sai da campanha sai do chamado. Ele não rola junto.
- **Perícia livre:** cada um escolhe entre as perícias, os ataques, as manifestações e os dados livres da ficha.
- **Sem segredo:** a rolagem em conjunto é sempre à vista. "Rolar em segredo" não aparece nela.
- **Esperando:** depois de "Pronto", a caixa abre ampliada com quem já está pronto. "Voltar a preparar" desfaz. Fechar não desfaz: ela abre de novo quando os dados caem.
- **Depois:** a caixa fica até a pessoa fechar, e o botão principal volta ao painel, com os dados na mesa, para trocar dados e confirmar os custos. Rerrolagens são rolagens comuns.
- **Quem demorou:** o chamado some com um aviso, e o painel volta a ter "Rolar". Para essa pessoa e para quem não foi chamado, os dados caem na caixa da Jogar, como sempre.
- **Conexão:** passa a valer com a ficha aberta em qualquer aba, uma por ficha. Os dados comuns continuam aparecendo só na Jogar.
- **Recarregar a página** depois de "Pronto" perde o preparo, que só existe na memória da ficha: os dados caem na caixa, mas não voltam ao painel.

## Review Focus

- O valor sorteado não chega a ninguém, nem ao mestre, antes da hora (eventos, respostas, lista do dia).
- Cair a rede entre "Pronto" e a queda: a pessoa reconecta e ainda vê os dados.
- Soltar, cancelar e ficar pronto no mesmo instante: uma queda só, e ninguém preso na espera.
- O custo só é cobrado no "Confirmar" de sempre, uma vez.
- Dados já na mesa daquele teste quando o chamado chega.

## Tarefas

1. **API** · `apps/api/**`, `apps/web/rede/rede.test.ts`, `docs/ficha-digital/arquitetura.md`.
2. **Chamado e caixa** · `apps/web/telas/conjunto/**` (nova), `telas/rolagem/{Rolagens.tsx,index.ts}`, `telas/jogar/{useAmigos.ts,MesaRitual.tsx,jogar.css}`, `telas/ficha/Ficha.tsx`, e a peça `ProntosDaRolagem` em `packages/ui/src/dossie/rolagem`.
3. **Pronto nos painéis** · `telas/rolagem/{partes.tsx,PainelDoTeste.tsx,PainelDaConjuracao.tsx,RolagemLivre.tsx,useTeste.ts,campanha.tsx}` e testes deles.
4. **Mesa do mestre** · `apps/web/telas/mesa/**`.
5. **Ponta a ponta** e 6. **Revisão**, depois.
