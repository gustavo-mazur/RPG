# Rolagens, defesa e recursos da ficha digital

[Plano](plano.md) · [Matriz de cálculos](calculos.md) · [Habilidades](habilidades.md)

## Critério de fidelidade

O livro é a referência para a mecânica. As escolhas de interface e os esclarecimentos do autor na rodada 4 ficam documentados aqui, separados da transcrição. Quando uma recomendação aprovada diverge de uma passagem específica, registrar a diferença e priorizar a passagem para reproduzir a edição impressa. Para uma lacuna sem decisão, seguir o [ajuste manual identificado](../adr/0002-regras-incompletas.md).

## Q17 · Dados mantidos

**Livro, [pp. 15–16](../../regras/02_pericias/dados-mantidos.md).** Manter o d20. Consultar a [tabela de treinamento](../../regras/02_pericias/treinamento.md) e os [dados de atributo](../../regras/01_personagem/atributos.md) para formar a rolagem. No grau 1 ou 2, manter mais um dado. Nos graus 3 a 5, manter mais dois. Nos graus 6 a 8, manter mais três. Destreinado utiliza o dado de atributo quando ele existir. Considerar as exceções das habilidades e da Sobrecarga.

**Escolha aprovada para a ficha.** Pré-selecionar os maiores resultados elegíveis e somá-los ao d20. Permitir trocar a seleção antes de confirmar, respeitando o limite, os dados existentes e os que uma regra obriga a manter. Exibir a origem de cada dado, inclusive quando dois dados têm o mesmo número de faces.

## Q18 · Painel de teste

Ao tocar na perícia, exibir o atributo escolhido, alternativas compatíveis com a [p. 14](../../regras/02_pericias/base.md), dados a jogar, dados a manter, habilidades aplicáveis e ações de [Sobrecarga, p. 7](../../regras/01_personagem/atributo-de-sobrecarga.md). Permitir rolar digitalmente ou informar resultados dos dados físicos. Mostrar a soma e os custos antes de confirmar.

## Q19 · Empates

| Situação | Critério escrito | Exemplo |
| --- | --- | --- |
| [Ataque contra Defesa Passiva, p. 19](../../regras/03_recursos/defesa.md) | Ataque maior ou igual à Defesa | 14 contra 14 acerta. |
| [Manifestação com trajetória, p. 52](../../regras/08_conjuracao/resolucao.md) | Conjuração maior que a Defesa | 14 contra 14 falha. 15 contra 14 acerta. |
| [Efeito direto, p. 52](../../regras/08_conjuracao/resolucao.md) | Resistência maior que a Conjuração | 14 contra 14 não resiste. 15 contra 14 resiste. |

**Divergência da proposta.** A recomendação aprovada estendia o empate favorável ao atacante às manifestações com trajetória. Para seguir literalmente a p. 52, o quadro acima preserva a exigência de superar a Defesa nesse caso. Unificar os critérios alteraria o resultado do empate.

## Q20 · Defesa sem treinamento

A [p. 20](../../regras/03_recursos/defesa.md) usa a maior face do dado da perícia. A [p. 15](../../regras/02_pericias/treinamento.md) não atribui dado de perícia a destreinados. O autor definiu a contribuição desse dado ausente como zero. Assim, sem Reflexos treinado o bônus de esquiva é zero. Sem Resistência treinada o bloqueio reduz dano em valor igual ao Vigor.

## Q21 · Bloqueio Firme e Esquiva Instintiva

**Livro, [pp. 19–20](../../regras/03_recursos/defesa.md) e [p. 29](../../regras/05_habilidades/defesa.md).** O cálculo comum usa metade do valor máximo do maior dado da perícia. Cada habilidade menciona a soma da média dos dois dados e concede um dado mantido adicional no teste de Defesa Ativa da respectiva modalidade.

**Custo desde 23/12/2026 ([Q67](mudancas-habilidades.md)).** Cada ataque recebido custa a reação e 1 PE. Sem pagar, vale a defesa comum, sem o dado a mais. A ficha mostra os dois valores.

**Interpretação aprovada pelo autor.** Usar a média dos valores máximos dos dois dados da perícia no lugar da parcela comum. A p. 29 usa “soma” e não especifica se a média substitui ou acumula com a parcela comum. Preservar a distinção entre o bônus numérico e o dado mantido adicional. Manter o Vigor na redução por bloqueio.

| Perícia de grau 2 com d4 e d6 | Sem habilidade | Com a habilidade correspondente |
| --- | --- | --- |
| Bônus de esquiva | 6 ÷ 2 = 3 | (4 + 6) ÷ 2 = 5 |
| Redução por bloqueio com Vigor 3 | 3 + 3 = 6 | 3 + 5 = 8 |

A participação de um personagem destreinado que possua a habilidade exige esclarecimento porque não há dois dados para a média. Aplicar Q20 ao cálculo comum e sinalizar a parcela indefinida.

## Ataques desde 23/12/2026

| Técnica | Na rolagem |
| --- | --- |
| [Artes Marciais](mudancas-habilidades.md) | No ataque desarmado, retirar o menor dado de perícia e, se acertar, rolar o dano duas vezes. |
| Acuidade com Armas Brancas | No corpo a corpo com arma, rerrolar um dado de perícia, uma vez por ataque. |
| Precisão Aumentada | Em arma de fogo ou de disparo, subir um passo no menor dado de perícia. Teto d12. Gasta a ação de movimento. |
| Ataque Poderoso | Em qualquer ataque, menos manifestações: +1 dado de dano por 2 PE ou sem o maior dado de perícia. |

Primeiro se retiram dados, depois sobe o menor dos que restam.

## Q22 · Controles de sessão

- Registrar dano e cura em [PV](../../regras/03_recursos/pv.md), gasto e recuperação em [PE](../../regras/03_recursos/pe.md) e acúmulo e redução de [Sobrecarga](../../regras/04_sobrecarga/recuperacao.md).
- Mostrar o saldo antes e depois. Confirmar o consumo automático e impedir gasto acima dos PE disponíveis. Abrir, editar ou cancelar uma prévia deixa os recursos intactos.
- Permitir consultar o histórico e desfazer a última alteração. Alertar ao chegar a zero PV e ao ultrapassar o limite de Sobrecarga. Preservar o excesso e evitar aplicar consequências sem regra definida.

## Cenários para a implementação

| Situação | Resultado esperado |
| --- | --- |
| Destreza 3 e Reflexos grau 2. Resultados 12 no d20, 5 no d6 de atributo, 3 no d4 e 6 no d6 de perícia | Prévia de 18. Ao selecionar 5 em vez de 6, a soma passa a 17. |
| Mesmo teste em esquiva ativa com Esquiva Instintiva, paga com 1 PE | Manter o d20 e mais dois dados. A prévia sugere 12 + 6 + 5 = 23. |
| Perícia destreinada e atributo 1 | Apenas o d20. |
| Personagem com 4 PE considera gastar 3 | Cancelar conserva 4. Confirmar uma vez deixa 1. Desfazer restaura 4. |
| Sobrecarga atual 3 com limite 3, seguida de uma rerrolagem válida pelo atributo de Sobrecarga | Mostrar 4 de 3, com 1 ponto de excesso. |
