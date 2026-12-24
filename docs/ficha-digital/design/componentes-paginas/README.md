# Peças especiais das outras páginas

**Situação: aprovadas pelo dono em 24/12/2026.** Em código: 19 a 30, 32, 35, 36 e 42. Em andamento: 31, 33, 34, 37, 38, 39 e 41. Folhas geradas com o Codex em 24/12/2026, no estilo aprovado da [Tela A](../componentes-tela-a/README.md). O modo de fazer está em [Estilo de arte](../estilo-de-arte.md). [Abrir a página](index.html).

Valem forma, material, estados e mecanismo. Textos, números e contas podem ter erro: o conteúdo certo vem das [regras](../../../../regras/_index.md) e do [wireframe](../../prototipos/TELAS.md). Só codificar a peça que o dono aprovar.

**Reaproveite antes de criar.** PV, PE, Sobrecarga, Defesa, crachá, foto, condições, botões e cartas já existem em `packages/ui/src/dossie`. Se uma folha mostrar outra versão deles, vale a peça pronta.

## Personagem

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [19-roda-final](19-roda-final.webp) | Roda de aspectos. A roda original em peça grossa. O aspecto escolhido salta na cor dele e puxa uma placa com o número em rolete e os botões. | Roda A escolhida pelo dono, com a placa da opção B. No estado normal, o pedaço do anel fica escuro e sem placa. A placa desliza inteira de trás da roda. Os botões só aparecem quando dá para editar. Máximo de 2 pontos no nível 1; o limite cresce. |
| [20-habilidades-do-aspecto](20-habilidades-do-aspecto.webp) | Estante de habilidades. A pasta desliza no mouse em cima, a presilha fecha quando é aprendida e o cadeado cai quando libera. |  |

## Essência

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [21-nucleo-da-essencia](21-nucleo-da-essencia.webp) | Roleta da Essência. Dois anéis que giram, formas por dentro e efeitos por fora, em volta do sinal do personagem. | O livro tem cinco formas. A quantidade de efeitos conhecidos cresce com o nível. |
| [22-formas-e-efeitos](22-formas-e-efeitos.webp) | Cartuchos de forma e efeito. O cartucho salta do encaixe e mostra os pinos. | Usar os mesmos ícones na roleta, na bancada e na janela de escolha. |
| [23-bancada-de-manifestacao](23-bancada-de-manifestacao.webp) | Bancada de manifestação. Os cartuchos se ligam por cabos, os cursores travam nos dentes e o custo sai impresso. | O cabo também liga os efeitos adicionais. Conta e DT vêm das regras. Faltam na imagem: descrição, resolução, dano e excluir. |
| [24-baralho](24-baralho.webp) | Caixa do baralho. Um compartimento por naipe. Naipe que o personagem não domina fica atrás de uma persiana. | Traçado e cor dos naipes são os da folha 14-cartas. |

## Mochila

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [25-carga](25-carga.webp) | Estojo de carga. Acima do limite, a fivela arrebenta e os blocos saltam para fora. | Um item de dois espaços é um bloco só. O limite muda por personagem. |
| [26-itens](26-itens.webp) | Itens. A cinta abre e o objeto sai da espuma. Em uso, fica só o recorte. | Os itens são escritos pelo jogador: precisa de um desenho por tipo (arma, armadura, escudo, kit, item), e não por nome. |
| [27-equipado](27-equipado.webp) | Suporte do que está em uso. Os ganchos abrem no mouse em cima e fecham quando o equipamento entra. |  |
| [28-implantes](28-implantes.webp) | Baia de implantes. O módulo encaixa e cobre a Sobrecarga. Ao remover, um cabo estica e o outro arrebenta. | As divisões da Sobrecarga seguem o limite do personagem e só ficam amarelas quando usadas. |
| [29-dinheiro](29-dinheiro.webp) | Caixa de dinheiro. A alavanca confirma, os roletes giram e sai o recibo. | O "Faltam 10" da imagem não bate com 140 e 25: o aviso só aparece quando falta mesmo. |

## Perfil e Anotações

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [30-credencial](30-credencial.webp) | Credencial. Abre em duas partes. Ao subir de nível, a plaquinha vira. | O "ECEE" usa a letra de estêncil. Descrição e História ganham mais espaço na tela. |
| [31-fichario](31-fichario.webp) | Fichário. Divisórias por área, prendedor na nota fixada, e a nota excluída rasga nos furos. |  |

## Personagens e Criação

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [36-arquivo-de-personagens](36-arquivo-de-personagens.webp) | Gaveta de personagens. O crachá sobe e mostra Duplicar e Excluir. Excluir passa pelo triturador. | Mostrar também PV, PE e Sobrecarga, como no wireframe. A roda pequena mostra os aspectos. |
| [33-trilho-de-etapas](33-trilho-de-etapas.webp) | Trilho de etapas. O carro anda até a etapa e o pino afunda quando ela termina. No fim, a prensa carimba. |  |
| [34-falta-preencher](34-falta-preencher.webp) | Falta preencher. A ordem resolvida cai do gancho. Sem pendência, o quadro vira e mostra "Tudo pronto". |  |
| [35-distribuir-atributos](35-distribuir-atributos.webp) | Distribuir atributos. Cada ponto é um peso que cai na coluna e faz o número girar. | O número de pesos é sempre igual ao valor. O desenho dos dados é o da folha 18-icones. |

## Campanhas

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [38-pasta-de-campanha](38-pasta-de-campanha.webp) | Pasta de campanha. A capa abre no mouse em cima. Ao sair da campanha, a foto é arrancada da presilha. |  |
| [37-convocacao](37-convocacao.webp) | Convocação e código. O lacre parte ao meio e o canhoto se destaca. O código entra em roletes. |  |
| [32-cartao-do-mestre](32-cartao-do-mestre.webp) | Cartão do painel do mestre. Montado em código com as peças aprovadas: foto, Defesa, PV, PE, Sobrecarga e condições. A única novidade é o vidro que trinca em condição crítica. | Já existe em packages/ui/src/dossie/mestre. A foto é da galeria, com retratos de exemplo. |

## Compartilhar, Entrada e Avisos

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [39-chave-de-leitura](39-chave-de-leitura.webp) | Chaves de leitura. Cada link é uma chave no gancho. Revogar corta a chave. | O endereço do link só aparece na sessão em que foi criado. |
| [41-avisos](41-avisos.webp) | Avisos. Cabo arrancado da tomada, gaveta emperrada e cápsula que leva as mudanças. | Conectado mostra o cabo inteiro. A cápsula só fica amarela quando está parada. |

## Todas as telas

| Imagem | O que é | Cuidado ao codificar |
| --- | --- | --- |
| [42-campos-e-escolha](42-campos-e-escolha.webp) | Campos e janela de escolha. As travas abrem ao escrever. Excluir fica embaixo de uma tampa de segurança. | A janela de escolha usa os ícones dos cartuchos da folha 22. |
