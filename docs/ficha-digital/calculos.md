# Ficha digital · Regras de cálculo e pontos de decisão

[Plano](plano.md) · [Glossário](CONTEXT.md) · [Ressalvas do livro](../../notas-de-leitura.md)

Os links levam às transcrições do primeiro playtest. As decisões abaixo resolvem ambiguidades para a ficha digital. A transcrição conserva a redação original.

## Decisões aprovadas na rodada 3

| Decisão | Comportamento da ficha de nível 1 |
| --- | --- |
| Q11 · Pontos de Esforço | Usar a [fórmula da p. 18](../../regras/03_recursos/pe.md). Os PE sempre usam o Ser ([regra atualizada em 21/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Não há atributo para escolher. |
| Q12 · Aspectos | Selecionar exatamente três aspectos para as cinco vagas de perícia. Incluir os que superam o terceiro maior valor e deixar o jogador completar as vagas entre os empatados nesse valor, inclusive quando for zero. |
| Q13 · Perícias distintas | Selecionar cinco perícias dos três aspectos, tantas livres quanto o valor de Cognição e duas obrigatórias extras, uma ofensiva e uma defensiva. Cada perícia ocupa uma única vaga. Das `7 + Cognição` distintas, duas começam em grau 2 e as demais em grau 1. |
| Q14 · Associações | Acrescentar Acrobacia a Combate e Adaptação. Atribuir Destreza como base de Furtividade. Preservar a possibilidade de outro atributo apropriado à situação, conforme a [p. 14](../../regras/02_pericias/base.md). |
| Q15 · Sobrecarga atual | Iniciar em zero. Somar o desgaste ao forçar limites. Permitir exceder o máximo e mostrar o excesso. A redução depende de recuperação ou efeito que a autorize. |
| Q16 · Limite Expandido | Sem a habilidade, somar o atributo escolhido uma vez. Com ela, somar duas vezes no total. Em ambos os casos somar Adaptação e descontar as penalidades dos implantes. |

## Rodada 4

Consultar [rolagens, defesa e recursos](rolagens.md) para as decisões Q17 a Q22 e a diferença entre o empate da Defesa Passiva e o da manifestação com trajetória.

## Criação e progressão

### Casos de empate no nível 1

Ao enumerar todas as distribuições válidas, mantendo a identidade de cada atributo e aspecto, aparece um caso importante para o teste da ficha. As contagens descrevem combinações possíveis, sem atribuir probabilidades às escolhas dos jogadores.

| Distribuição | Resultado | Caso de teste |
| --- | --- | --- |
| Seis aspectos entre 0 e 3 com soma 6 | 196 das 336 distribuições empatam na passagem do terceiro para o quarto maior valor. | Com 2, 2, 1, 1, 0, 0, duas opções disputam a terceira vaga. Com 3, 3, 0, 0, 0, 0, o empate é entre quatro aspectos zerados. |

### Regras e dependências

| Campo | O que o livro permite calcular ou validar | Ponto em aberto |
| --- | --- | --- |
| [Atributos, pp. 4–6](../../regras/01_personagem/atributos.md) | Força, Destreza, Vigor, Cognição e Brio começam em 1 e recebem 4 pontos, total 9. Máximo 3 na criação. Ser é a média entre Brio, Cognição e o maior atributo físico, arredondada para cima ([regra atualizada em 21/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Valores 1, 2, 3 e 5 dão, respectivamente, nenhum dado, d4, d6 e d10. | A linha de d8 traz “a”. Confirmar 4 e como o atributo pode aumentar. |
| [Aspectos, pp. 8–10](../../regras/01_personagem/aspectos.md) | Seis valores iniciais de 0, mais 5 pontos, máximo 2 no nível 1 ([regra atualizada em 18/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Mais 2 pontos por avanço. | Desempate definido em Q12. O teto dos níveis seguintes segue em aberto. |
| [Perícias, pp. 10–13](../../regras/02_pericias/escolha.md) | Cinco escolhas dos três maiores aspectos iniciais, mais Cognição escolhas livres, mais uma entre Luta, Conjuração e Pontaria e uma entre Determinação, Reflexos e Resistência. Duas perícias começam em grau 2. | Aplicar Q13 e Q14 na ficha digital. A vaga obrigatória de Combate admite Conjuração mesmo que a tabela a coloque em Introspecção. |
| [Atributos de teste, p. 14](../../regras/02_pericias/base.md) | Listar os atributos da perícia e permitir outro que faça sentido para a situação. | Q14 complementa a tabela com Furtividade vinculada a Destreza. |
| [Progressão, pp. 15–16](../../regras/02_pericias/treinamento.md) | Três pontos nos níveis ímpares de 3 até 19. Grau máximo 8 no nível 15. As duas perícias que começam no grau 2 não sobem no nível 3. | Definir como corrigir escolhas passadas que invalidem avanços. |
| [Dados, p. 16](../../regras/02_pericias/dados-mantidos.md) | d20 mais os dados do grau e do atributo quando existirem. Além do d20, manter 1 nos graus 1–2, 2 nos graus 3–5 e 3 nos graus 6–8. Destreinado mantém somente o atributo se houver. | Q17 e Q18 definem pré-seleção, soma e revisão dos dados. |
| [Habilidades, pp. 26–34](../../regras/05_habilidades/aquisicao.md) | Três iniciais e uma por avanço. Conferir aspecto, patente ou designação quando aplicável e demais pré-requisitos. Identificar aquisições repetíveis e o alvo escolhido para cada uma. | Falta catálogo de habilidades de esquadrão. |

## Valores da ficha

| Campo | Regra | Exceções ou lacunas |
| --- | --- | --- |
| [PV, p. 17](../../regras/03_recursos/pv.md) | Inicial `5 + 4 × Vigor`. Ganho por avanço `3 + Vigor`. | Falta decidir retroatividade se Vigor mudar. A condição de zero PV está incompleta. |
| [PE, p. 18](../../regras/03_recursos/pe.md) | Inicial `2 + 2 × Ser`. Ganho por nível igual ao Ser. Gastos exigem saldo suficiente. | A menção a “por turno” não estabelece uma regra de regeneração. |
| [Defesa, pp. 19–20](../../regras/03_recursos/defesa.md) | `10 + Destreza + equipamentos`. Mostrar separadamente a base sem equipamento e os bônus dos itens. O campo “Modificador de Defesa” (aba Combate e etapa Equipamentos) soma um valor livre, positivo ou negativo, enquanto os itens não são catalogados. | O PDF tem “Outros” e “Penalidade de Armadura”. Aplicar Q31 para bônus e penalidades configuráveis. Para empates, consultar Q19. |
| [Esquiva e bloqueio, p. 20](../../regras/03_recursos/defesa.md) | Esquiva soma à Defesa metade da maior face do maior dado de Reflexos. Bloqueio reduz dano em Vigor mais metade da maior face do maior dado de Resistência. | Sem treinamento, falta o dado. [Bloqueio Firme e Esquiva Instintiva, p. 29](../../regras/05_habilidades/defesa.md) mencionam média de dois dados. Aplicar Q20 e Q21. A média sem dados de perícia continua pendente. |
| [Deslocamento, p. 21](../../regras/03_recursos/movimento.md) | 6 m por ação de movimento. Terreno desfavorável reduz de 2 a 4 m. | Falta o fim da frase no livro. Aclimatação altera a desvantagem depois de uma rodada. |
| [Sobrecarga, pp. 22–25](../../regras/04_sobrecarga/limite.md) | Limite igual ao atributo escolhido mais Adaptação menos 2 por implante. O excesso é possível. [Atributo, p. 7](../../regras/01_personagem/atributo-de-sobrecarga.md) permite combinar rerrolagem (+1), aumento (+1 ou +2) e manutenção (+1). | Aplicar Q15 e Q16. Faltam piso do limite, valores de recuperação e penalidades por excesso. |
| [Ataques, p. 4](../../regras/01_personagem/atributos.md) e [inventário, p. 35](../../regras/03_recursos/inventario.md) | Somar ao dano corpo a corpo o atributo escolhido na arma, Força ou Destreza ([regra atualizada em 21/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Classificar itens em preparados e carregados. | Faltam fórmulas gerais de crítico, capacidade e espaços por item, catálogo de equipamentos, o dano desarmado e o tamanho da dificuldade sem proficiência ([proficiências de 23/12/2026](mudancas-habilidades.md#proficiências)). |

## Inventário e condições

### Decisões aprovadas na rodada 6

| Decisão | Regra e comportamento da ficha |
| --- | --- |
| Q29 · Inventário | Separar [itens preparados e carregados, p. 35](../../regras/03_recursos/inventario.md). Permitir mover itens, editar quantidades e informar espaços por unidade. Somar quantidade × espaços por unidade em cada grupo e exibir o total. A capacidade máxima é configurável. Identificar parcelas pendentes quando faltar um valor. |
| Q30 · Armas | Cadastrar nome, categoria, perícia, atributo, dano base, crítico, tipo de dano, alcance, espaços e descrição. Uma arma equipada aparece em Ataques. Na arma corpo a corpo, o jogador escolhe [Força ou Destreza, p. 4](../../regras/01_personagem/atributos.md): o atributo vale para o teste e soma uma vez ao dano ([regra atualizada em 21/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Sem escolha, ou com outro valor salvo antes, vale a Força. Arma à distância não soma atributo ao dano. Manter o crítico informado pela mesa. |
| Q31 · Proteção | Recalcular [Defesa, p. 19](../../regras/03_recursos/defesa.md) ao equipar, trocar ou retirar armadura e escudo. Exibir 10, Destreza, contribuições equipadas e outros modificadores separadamente. Só aplicar penalidade de armadura ao valor configurado pela mesa. |
| Q32 · Implantes | Registrar nome, descrição, efeitos, tipo e tempo de implantação em dias de jogo. Cada [implante instalado, p. 23](../../regras/04_sobrecarga/limite.md) reduz o limite em 2. Com [Implantes Adaptados, p. 33](../../regras/05_habilidades/adaptacao.md), reduzir em 1 apenas para os cibernéticos com mais de sete dias. Recalcular o máximo ao instalar ou remover sem apagar o desgaste atual. |
| Q33 · Condições e efeitos | Registrar [efeitos temporários, p. 21](../../regras/03_recursos/movimento.md) com nome, descrição, origem, alvo, modificador e duração em rodadas, cenas ou até remoção manual. O jogador avança as rodadas. Aplicar somente os efeitos em vigor e retirar sua contribuição ao encerrar. |
| Q34 · Dinheiro e proficiências | Manter saldo e histórico de entradas e saídas, além de uma lista editável de proficiências. A ficha impressa inclui esses campos. O livro não estabelece bônus automáticos para as proficiências. Desde 23/12/2026 há [sete categorias marcáveis](mudancas-habilidades.md#proficiências); a lista livre vira “Outras”. |

### Exemplos de teste com valores fictícios

| Ação | Resultado esperado |
| --- | --- |
| Mover dois itens de um espaço da mochila para preparados, com outro item de três espaços na mochila | Preparados 2, carregados 3, total 5. Se o máximo estiver pendente, não presumir sobrecarga de inventário. |
| Equipar arma corpo a corpo de dano 1d8 com Força 2, Destreza 3 e teste de Destreza | Dano 1d8 + 3. Reabrir a ficha mantém uma única entrada do ataque e um único bônus de Destreza. Trocando para Força, 1d8 + 2. |
| Destreza 3, armadura +4, escudo +2 e efeito temporário +2 na Defesa | Defesa 19 antes do efeito e 21 durante. Retirar o escudo durante o efeito resulta em 19. Encerrar o efeito resulta em 17. |
| Limite 5 antes de implantes, Implantes Adaptados e dois implantes cibernéticos com 7 e 8 dias | Limite 2 após descontar 2 e 1. Remover o implante mais recente resulta em limite 4. |
| Saldo inicial 0, entrada de 50 e saída de 12 | Saldo 38 e duas movimentações registradas. |

## Essência, cartas e manifestações

### Decisões aprovadas na rodada 5

| Decisão | Comportamento da ficha |
| --- | --- |
| Q23 · Criação de Essência | Registrar elemento ou conceito, descrição, forma primária, efeito primário, formas de manifestação e efeitos conhecidos. Oferecer as opções dos [catálogos de formas](../../regras/06_essencia/formas.md) e [efeitos](../../regras/07_efeitos/CONTEXT.md). Distinguir a aparência da Essência da forma usada para executar cada técnica. |
| Q24 · Montagem da técnica | Registrar nome, descrição, forma de manifestação, efeito principal, até dois adicionais, tempo e alcance. Cada aplicação ocupa um espaço, inclusive uma repetição gratuita. Consultar a regra de replicação do efeito. Se a tabela indicar “Não se Aplica”, não sugerir repetição automática. |
| Q25 · Custo | O subtotal dos efeitos já inclui o custo inicial de 1 PE. Somar os modificadores de tempo e alcance e aplicar o piso final de 1 PE. Mostrar as parcelas. Para um preço necessário ainda desconhecido, indicar a pendência e permitir [informar o valor](../adr/0002-regras-incompletas.md). Desde 21/12/2026, o subtotal dos efeitos, a replicação e o custo das cartas não pedem justificativa. |
| Q26 · Cartas | Permitir cadastrar cartas personalizadas nos quatro naipes da ficha. Espadas corresponde a Ataque, copas a Controle, paus a Efeitos e ouros a Utilidade ([corrigido pelo autor em 21/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Mostrar separadamente naipes conhecidos, cartas conhecidas e cartas transportadas. Aplicar as [habilidades de Introspecção](../../regras/05_habilidades/introspeccao.md) adquiridas. |
| Q27 · Conjurar | Abrir a técnica, selecionar as modificações, conferir o custo e o saldo de PE, resolver a conjuração e confirmar o consumo uma única vez. Sucesso e falha após conclusão consomem o custo integral. Interrupção antes da conclusão consome metade arredondada para cima. Cancelar a prévia deixa o saldo intacto. |
| Q28 · Quantidade | Permitir cadastrar uma sétima manifestação e outras posteriores em lista expansível. Preservar o máximo de três espaços de efeito dentro de cada técnica. |

### Casos para a implementação

| Situação | Resultado esperado |
| --- | --- |
| Subtotal dos efeitos de 1 PE, ação padrão e alcance curto | Custo final de 1 PE. O valor inicial já está incluído. |
| Subtotal de 2 PE, ação livre e alcance médio | 2 + 2 + 1 = 5 PE. Se a manifestação for passiva, DT 15. |
| Técnica ativa complexa apta à conjuração prolongada, subtotal de 1 PE, duas rodadas e alcance curto | 1 − 2 + 0 resulta em custo final de 1 PE pelo piso. |
| Manifestação passiva em conjuração prolongada | Impedir essa combinação conforme a [p. 49](../../regras/08_conjuracao/prolongada.md). |
| 8 PE disponíveis e técnica ativa prolongada com custo final de 5 PE | Após interrupção, restam 5 PE. Após conclusão com sucesso ou falha, restam 3 PE. Se apenas fechar a prévia, restam 8 PE. |
| Repetição paga com preço ausente | Indicar qual parcela está faltando. Permitir informar o valor antes de calcular o total, sem justificativa. |

### Regras do livro e lacunas

| Campo | Regra | Exceções ou lacunas |
| --- | --- | --- |
| [Essência, pp. 36–40](../../regras/06_essencia/manifestacoes.md) | Distinguir elemento ou conceito, aparência da Essência e forma de manifestação. Registrar nome, descrição e componentes de cada técnica. | Confirmar significado de “Cast”, “Forma Primária” e “Efeito Primário” na ficha. Quantidade de formas por Ser em aberto. |
| [Efeitos, pp. 41–47](../../regras/07_efeitos/CONTEXT.md) | Um principal e até dois adicionais. Repetição também ocupa espaço. Consultar a replicação de cada um dos 17 efeitos. | Preços, dano, limites de intensidade, replicação parcial e relação entre Área e Espaço. |
| [Tempo, p. 48](../../regras/08_conjuracao/tempo.md) | Livre +2, movimento +1, padrão 0, completa −1, duas rodadas −2 PE. | [Conjuração prolongada, p. 49](../../regras/08_conjuracao/prolongada.md) exige classificação da técnica e restringe passivas e algumas aplicações simples. |
| [Alcance, p. 50](../../regras/08_conjuracao/alcance.md) | Pessoal, toque e curto (6 m) sem acréscimo. Médio (10 m) +1, longo (14 m) +2, extremo (20 m) +3 PE. | A região afetada é distinta da distância até o ponto escolhido. |
| [Custo, p. 51](../../regras/08_conjuracao/custo.md) | Com o subtotal dos efeitos conhecido, `máx(1, PEefeitos + PEtempo + PEalcance)`. | Q25 inclui o valor inicial em PEefeitos. Os custos ausentes continuam pendentes. |
| [Resolução, pp. 51–53](../../regras/08_conjuracao/resolucao.md) | Trajetória usa Defesa. Efeito direto usa a resistência apropriada. Passivo usa DT igual a 10 + custo final. Sucesso e falha concluída custam o valor integral. Interrupção custa metade arredondada para cima. | Aumento de DT por interferência sem valor numérico. Ver Q19 para trajetória e efeitos diretos. |
| [Cartas, p. 9](../../regras/01_personagem/aspectos.md) e [Introspecção, p. 30](../../regras/05_habilidades/introspeccao.md) | Introspecção determina a quantidade básica de cartas conhecidas. O limite de transportadas é o dobro da Introspecção ([regra atualizada em 18/12/2026](../../notas-de-leitura.md#regras-atualizadas-depois-do-pdf)). Ser influencia os naipes conhecidos. | Q26 permite cadastro personalizado. Os efeitos conhecidos são no máximo 5, ou 7 com Domínio Aprimorado ([23/12/2026](mudancas-habilidades.md)). O livro ainda não fornece a tabela de naipes por Ser, custos individuais e limites de combinação. |

## Como reconhecer modificadores

Proposta para revisão. Para cada habilidade, registrar origem, alvo, gatilho, duração, custo e interação com o cálculo. Exibir como texto as partes que exigem interpretação da cena.

| Aspecto | Exemplo de comportamento que a ficha precisa distinguir |
| --- | --- |
| [Combate, p. 28](../../regras/05_habilidades/combate.md) | Ataque Poderoso exige escolher como pagar pelo dado extra. Precisão Aumentada depende da categoria da arma. |
| [Defesa, p. 29](../../regras/05_habilidades/defesa.md) | Guardião usa reação ou 1 PE. Bloqueio Firme e Esquiva Instintiva custam reação e 1 PE. Primeiro Socorros exige Medicina treinada e kit. |
| [Introspecção, p. 30](../../regras/05_habilidades/introspeccao.md) | Afinidade e Eficiência podem ser adquiridas novamente. Versatilidade cobra 1 PE adicional por carta desconhecida ou 2 se o naipe também for desconhecido. |
| [Manipulação, p. 31](../../regras/05_habilidades/manipulacao.md) | Sorrateiro aumenta os dados mantidos em Furtividade. Lábia Aprimorada exige reconhecer um teste social. |
| [Criação, p. 32](../../regras/05_habilidades/criacao.md) | Limite de gambiarras igual à Cognição. Dado de uso d6. Modulador tem duração ligada ao conflito. |
| [Adaptação, p. 33](../../regras/05_habilidades/adaptacao.md) | Implantes Adaptados reduz a penalidade individual para 1 depois de mais de uma semana. Com Limite Expandido, aplicar Q16 antes de descontar as penalidades individuais. |
