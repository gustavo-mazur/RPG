# Catálogo das telas

> **Regra do dono, 23/12/2026: trate estas telas como wireframes.** Siga as ideias, a posição dos componentes e o conteúdo de cada tela. Estilo, arte, componentes e ícones mudam todos: não copie cores, fontes, formas, molduras, cartões nem desenhos daqui. O site terá visual próprio, descrito em [Estilo de arte](../design/estilo-de-arte.md). Onde este arquivo mandar seguir o estilo do protótipo ou usar os ícones dele, vale esta regra. O código daqui também não serve de base: as telas são feitas de novo em `apps/web` e `packages/ui`, em componentes separados.

[Página com as fotos](catalogo.html) · [Decisões](README.md) · [Inventário de funções](inventario.md) · [Guia de estilo](telas/GUIA.md)

Fotos em 1919 × 909, refeitas com `node testes/fotos.cjs`. A página sai de `node testes/catalogo.cjs`. Os endereços completam `index.html`. Na barra amarela, "Outras telas" troca de tela e a lista ao lado troca a situação.

# Conta

## Entrar

![Entrar](fotos/entrada.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=entrada` | `telas/entrada.js` | T01 a T05 |

Situações (`&sit=`): `entrar`, `criar`, `recuperar`, `nova`, `enviado`, `atualizada`, `invalido`, `errada`, `emuso`, `muitas`, `aguarde`, `abrindo`, `falha`.

## Personagens

![Personagens](fotos/personagens.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=personagens` | `telas/personagens.js` | T06, T07 |

Situações: `tudo`, `muitas`, `uma`, `vazia`, `procurando`, `erro`, `acao`.

## Sem conexão

![Sem conexão](fotos/avisos-conexao.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=avisos&sit=semconexao` | `telas/avisos.js` | T35 |

Situações: `semconexao`, `instalar`, `instalado`, `erro`.

## Instalar o aplicativo

![Instalar o aplicativo](fotos/avisos-instalar.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=avisos&sit=instalar` | `telas/avisos.js` | T35 |

Mostra o passo a passo de iPhone e Android.

# Criação de personagem

## Revisão, com o que falta preencher

![Revisão, com o que falta preencher](fotos/criacao.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=criacao&sit=quase` | `telas/criacao.js` | T15 a T22 |

Sete etapas: Perfil, Atributos e aspectos, Perícias, Habilidades, Essência e cartas, Equipamentos, Revisão. Situações: `comeco`, `meio`, `quase`, `pronta`, `abrindo`, `erro`, `limite`.

## Atributos e aspectos

![Atributos e aspectos](fotos/criacao-atributos.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=criacao&sit=pronta` | `telas/criacao.js` | T17 |

Segunda etapa, clicando em 2 no progresso.

# Campanhas

## Campanhas

![Campanhas](fotos/campanhas.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=campanhas` | `telas/campanhas.js` | T08 |

Situações: `tudo`, `muitas`, `vazia`, `procurando`, `erro`.

## Convite

![Convite](fotos/convite.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=convite` | `telas/convite.js` | T09 |

Situações: `tudo`, `abrindo`, `invalido`, `falha`, `mestre`, `entrando`, `longo`.

## Campanha do jogador

![Campanha do jogador](fotos/campanha.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=campanha` | `telas/campanha.js` | T10 |

Situações: `tudo`, `semficha`, `rascunho`, `grande`, `ninguem`, `semlevar`, `abrindo`, `erro`, `fora`.

## Painel do mestre

![Painel do mestre](fotos/mestre.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?v=m` | `mestre.js` | T11, T38 |

As situações ficam na lista da barra amarela: grupo grande, campanha nova, conflito em texto, notas que não abriram, abrindo, não abriu e campanha removida.

## Ficha lida pelo mestre

![Ficha lida pelo mestre](fotos/leitura.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?ler=1` | `mestre.js` | T37 e T34 |

A leitura por link é a mesma tela em `?ler=link`, sem a volta para a campanha.

# Ficha

Cada aba aceita `&nivel=5` e `&nivel=10`, e `&situacao=` com `pendente`, `falha`, `texto`, `local`, `abrindo`, `erro` ou `textos`. Topo, pendências e atalhos ficam em `moldura.js`.

## Jogar

![Jogar](fotos/jogar.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=jogar` | `jogar.js`, `usos.js` | T24 a T26, T31 |

## Personagem

![Personagem](fotos/personagem.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=personagem` | `personagem.js` | T24, T25, T32 |

## Essência

![Essência](fotos/essencia.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=essencia` | `essencia.js` | T20, T27 |

## Mochila

![Mochila](fotos/mochila.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=mochila` | `mochila.js` | T21, T28 |

## Perfil

![Perfil](fotos/perfil.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=perfil` | `perfil.js` | T29 |

## Anotações

![Anotações](fotos/anotacoes.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?aba=anotacoes` | `abas.js` | T30 |

## Compartilhar

![Compartilhar](fotos/compartilhar.png)

| Endereço | Arquivo | Inventário |
| --- | --- | --- |
| `?tela=compartilhar&sit=gerado` | `telas/compartilhar.js` | T13 |

Situações: `tudo`, `nenhum`, `gerado`, `muitos`, `gerando`, `erro`. O histórico (T14) é um popup do topo da ficha.
