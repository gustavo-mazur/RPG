# Rolagens da campanha

[Montagem](montagem.md) · [Arquitetura](arquitetura.md) · [Linguagem](CONTEXT.md)

Decisões do dono em 25/12/2026. Os dados de quem joga junto caem na caixa da tela Jogar, em tempo real. A entrega tem três partes: caixa e cores, tela do mestre, rolagem em conjunto.

**Estado em 25/12/2026** — a parte 1 está no ar. Para voltar, as imagens antigas têm a etiqueta `antes-rolagens`, e o backup é `*-antes-rolagens.sqlite`. Falta conferir numa mesa de verdade, pelo link do ngrok e em celular real. A parte 2 está no ar desde 26/12/2026; para voltar, etiqueta `antes-mesa-do-mestre` e backup `*-antes-mesa-do-mestre.sqlite`. A parte 3 está pronta e testada desde 26/12/2026, conforme o [plano](../superpowers/plans/2026-12-26-rolagem-em-conjunto.md), mas ainda não foi publicada.

## Caixa e cores (parte 1)

| Assunto | Decisão |
| --- | --- |
| O que aparece | Todas as rolagens feitas com a ficha: perícia, ataque, defesa, conjuração, dano, habilidade, livre e dados físicos digitados |
| Onde | Na caixa da tela Jogar, no lugar do selo. O painel de rolagem mostra só os próprios dados, sem aviso dos outros. Nas outras abas nada aparece |
| Várias ao mesmo tempo | Todas à vista, sem limite de jogadores na fila. Cada personagem tem seu espaço na caixa, e os dados encolhem conforme chega mais gente. Um botão amplia a caixa |
| Texto | Personagem, teste e total, como "Ana · Luta · 18". O total só aparece quando os dados param. Nada de PV, PE ou alvo |
| Duração | 10 segundos depois de parar. A nova rolagem do mesmo personagem troca a antiga. Com a caixa vazia, o selo volta |
| Rerrolagem e dano | Na rerrolagem só aquele dado cai de novo. O dano é uma rolagem nova, no lugar da anterior |
| Rolagem oculta | "Rolar em segredo": só o mestre vê, marcada. Os amigos não recebem nem aviso. A rerrolagem e o dano de uma oculta também são ocultos |
| Cores | Oito, para o Circuito e o Astrolábio, ao lado da escolha do conjunto. No Astrolábio a cor vai na gema e nas arestas. Cada participante escolhe a sua, o mestre também, sem repetir na campanha. Quem não escolhe recebe uma livre. Com mais de oito pessoas, as cores podem repetir. O dado que não conta fica apagado, num tom da mesma cor |
| Depois | Virão mais conjuntos de dados: conjunto e cor são listas, fáceis de ampliar |

## Tela do mestre (parte 2)

| Assunto | Decisão |
| --- | --- |
| Acompanhar | Uma tela só para isso: bandeja grande com os dados de todos, inclusive os ocultos, e a lista das rolagens do dia com nome, teste, dados e total |
| Rolar | O mestre monta a rolagem como na livre: dados, bônus e um nome opcional, como "Guarda · Ataque". Pode repetir até 6 vezes de uma vez, cada grupo com seu total. Fichas de NPC ficam para outro projeto |
| Secreta ou pública | Dois botões lado a lado, "Rolar em segredo", em destaque, e "Rolar para todos" |
| Suspense | Os jogadores não sabem que houve uma secreta. "Fazer suspense" mostra a eles só "O mestre rolou em segredo...", mesmo sem rolagem nenhuma |
| Revelar | Cada secreta da lista tem "Revelar": os dados caem na caixa de todos com o mesmo resultado. Não dá para esconder de novo |
| Quem revela o quê | O mestre só revela as próprias secretas. A oculta de um jogador fica entre os dois |
| "Do dia" | As últimas 12 horas, para a sessão que passa da meia-noite não perder a lista. Fica na memória da API: reiniciá-la esvazia a lista |
| Endereço | `/campanhas/:id/rolagens`, pelo botão "Mesa de rolagens" da campanha |

## Rolagem em conjunto (parte 3)

| Assunto | Decisão |
| --- | --- |
| Regra | O livro não traz uma. O site mostra os dados e o mestre decide |
| Começo | O mestre escolhe os jogadores e a perícia, ou deixa livre. O chamado aparece em qualquer aba |
| Preparo | Cada um prepara o teste no painel e toca em "Pronto". O painel fecha e a caixa abre ampliada |
| Lance | Os dados esperam todos e caem juntos. O mestre pode soltar sem quem demora |
| Depois | Cada um volta ao painel para trocar dados ou confirmar os custos |

## Como funciona

- **Conexão** · uma conexão aberta por tela Jogar (`text/event-stream`), e não consultas repetidas: o ngrok gratuito dá 20 mil requisições por mês. A API guarda as rolagens só na memória e reenvia as dos últimos segundos a quem acaba de abrir a tela.
- **Espaço na caixa** · cada lance é calculado sozinho, como se tivesse a caixa inteira, e depois encolhido para um círculo só dele. Medido em 25/12/2026: jogar 20 dados juntos leva 3 s e 30 não assentam; separados, cada jogador leva centésimos de segundo.
- **Aparelho lento** · o total aparece em no máximo 4 segundos, mesmo com os dados ainda caindo.
- **Fora de campanha** · a cor fica no aparelho, e quem não escolheu vê os dados originais.
- **Tamanho** · numa caixa de 545 × 262, com 5 dados cada, o d20 tem perto de 34 px com 2 jogadores, 28 px com 4 e 23 px com 6.
