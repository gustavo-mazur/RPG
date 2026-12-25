<div align="center">

<img src="docs/ficha-digital/design/icones/marca-emblema-roda.svg" alt="Roda dos seis aspectos de A Convergência" width="150">

# A Convergência RPG

**Um RPG de mesa autoral, com livro de regras e ficha digital para computador e celular.**

[Conhecer a ficha](#a-ficha-digital) · [Ler o livro](livro-completo.md) · [Buscar uma regra](regras/_index.md) · [Rodar no PC](#rodar-no-seu-pc)

<img src="docs/imagens/jogar.webp" alt="Aba Jogar no computador: crachá do personagem, perícias, ataques, manifestações e cartas na mesma tela" width="100%">

</div>

---

## Sobre o projeto

**A Convergência** é um sistema de RPG autoral criado por **João Filipe Praxedes Bonifacio Fernandes**, idealizador do projeto. O universo, as regras e o livro são dele.

Este repositório reúne duas coisas:

- **O livro de regras** do primeiro playtest, em PDF e em texto pesquisável.
- **A ficha digital**, um site feito por [gustavo-mazur](https://github.com/gustavo-mazur) para criar o personagem e jogar no computador ou no celular, com as contas feitas a partir das regras do livro.

> [!NOTE]
> O sistema está em **fase de playtest**. Nomes, números e fórmulas ainda podem mudar.

## O jogo

Os personagens são agentes do **ECEE**, organizados em dez esquadrões de contenção. Todo mundo começa como recruta e passa pela **Missão de Desígnio**, que define o esquadrão de cada um.

No centro do sistema está a **Essência**:

> A Essência representa aquilo que uma pessoa verdadeiramente é, a essência é a expressão da sua própria existência na realidade.
>
> — [Livro, p. 36](livro-completo.md#p-36)

| Na mesa | Como funciona |
| --- | --- |
| **Seis aspectos** | Combate, Defesa, Criação, Introspecção, Manipulação e Adaptação abrem [habilidades](regras/05_habilidades/CONTEXT.md) próprias. |
| **Manifestações** | O jogador monta a própria técnica combinando [forma](regras/06_essencia/formas.md), [efeitos](regras/07_efeitos/CONTEXT.md), alcance e tempo. |
| **Sobrecarga** | Implantes e esforço extra cobram um preço, com [limite e consequências](regras/04_sobrecarga/CONTEXT.md). |
| **Testes** | Um d20 somado aos melhores [dados de atributo e de perícia](regras/02_pericias/dados-mantidos.md). |

## A ficha digital

O visual se chama **Dossiê vivo**: cada personagem é um arquivo militar do ECEE, com crachá, carimbos e circuitos, e a magia aparece por baixo do papel.

### No computador

<table>
  <tr>
    <td width="50%"><img src="docs/imagens/personagens.webp" alt="Lista de personagens em crachás, com um rascunho ao lado"><br><b>Personagens</b>: um crachá para cada ficha</td>
    <td width="50%"><img src="docs/imagens/criacao.webp" alt="Etapa de atributos e aspectos da criação"><br><b>Criação</b>: sete etapas, com o que falta em cada uma</td>
  </tr>
  <tr>
    <td><img src="docs/imagens/personagem.webp" alt="Aba Personagem, com aspectos, perícias e habilidades"><br><b>Personagem</b>: atributos, aspectos, perícias e habilidades</td>
    <td><img src="docs/imagens/essencia.webp" alt="Aba Essência, com manifestações e baralho"><br><b>Essência</b>: manifestações e baralho</td>
  </tr>
  <tr>
    <td><img src="docs/imagens/mochila.webp" alt="Aba Mochila, com itens, equipamento em uso e implantes"><br><b>Mochila</b>: carga, itens, implantes e dinheiro</td>
    <td><img src="docs/imagens/campanha.webp" alt="Painel do mestre com os personagens da campanha"><br><b>Campanha</b>: o painel do mestre</td>
  </tr>
</table>

### Dados 3D

<table>
  <tr>
    <td width="50%"><img src="docs/imagens/dados.webp" alt="Bandeja com os dados amarelos do conjunto Circuito"><br><b>Circuito</b></td>
    <td width="50%"><img src="docs/imagens/dados-astrolabio.webp" alt="Bandeja com os dados roxos do conjunto Astrolábio Arcano"><br><b>Astrolábio Arcano</b></td>
  </tr>
</table>

Os dados caem na bandeja com física de verdade, em dois conjuntos à escolha: **Circuito** e **Astrolábio Arcano**. A **rolagem livre** joga até dez dados de uma vez, em qualquer aba, sem mudar a ficha.

### No celular

<table>
  <tr>
    <td align="center"><img src="docs/imagens/celular-personagens.webp" alt="Lista de personagens no celular" width="200"><br><b>Personagens</b></td>
    <td align="center"><img src="docs/imagens/celular-jogar.webp" alt="Aba Jogar no celular" width="200"><br><b>Jogar</b></td>
    <td align="center"><img src="docs/imagens/celular-personagem.webp" alt="Aba Personagem no celular" width="200"><br><b>Personagem</b></td>
    <td align="center"><img src="docs/imagens/celular-essencia.webp" alt="Aba Essência no celular" width="200"><br><b>Essência</b></td>
  </tr>
</table>

### O que ela faz

- **Cria o personagem em 7 etapas**, confere os requisitos e explica cada cálculo. O rascunho reabre onde você parou.
- **Joga a cena em uma tela**: testes, ataques, reações, conjuração, rodada e condições, com o custo em PE e a Sobrecarga já descontados.
- **Guarda o histórico** das ações e desfaz as últimas, uma a uma.
- **Salva sozinha**: se a internet cair, a mudança fica no aparelho e é enviada quando a conexão voltar.
- **Reúne a mesa em campanhas**, com convite por link ou código. O mestre acompanha PV, PE, Sobrecarga, Defesa e condições de cada personagem e guarda as próprias notas.
- **Tem Perfil e Anotações**: imagem, descrição e história do personagem, e notas que só o dono vê.
- **Compartilha a ficha por um link de leitura**, sem exigir conta, que pode ser revogado.
- **Instala no celular** como aplicativo (PWA).

## Rodar no seu PC

Você precisa do [Docker Desktop](https://www.docker.com/products/docker-desktop/) aberto.

```bash
git clone https://github.com/gustavo-mazur/RPG.git
cd RPG
docker compose up -d --build
```

Abra `http://127.0.0.1:3000` e crie uma conta. As fichas ficam guardadas no seu computador.

Para jogar pelo celular, configurar o e-mail ou fazer cópia de segurança, siga o [guia de operação](docs/ficha-digital/operacao.md).

<details>
<summary><b>Para quem vai mexer no código</b></summary>

<br>

| Pasta | Conteúdo |
| --- | --- |
| [`apps/web`](apps/web) | Site em Next.js e React |
| [`apps/api`](apps/api) | API em NestJS com banco SQLite |
| [`packages/rules`](packages/rules) | Motor com as fórmulas do livro |
| [`packages/catalog`](packages/catalog) | Perícias, habilidades e efeitos |
| [`packages/schemas`](packages/schemas) | Validação dos dados da ficha |
| [`packages/ui`](packages/ui) | Peças visuais do Dossiê vivo e dados 3D |
| [`regras`](regras/CONTEXT.md) | Livro dividido por assunto |
| [`tests`](tests) | Testes de ponta a ponta |

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

Com `pnpm dev`, a vitrine das peças fica em `http://127.0.0.1:3000/dossie/pecas`.

Leia também a [montagem do site](docs/ficha-digital/montagem.md), a [arquitetura](docs/ficha-digital/arquitetura.md), o [estilo de arte](docs/ficha-digital/design/estilo-de-arte.md), o [plano](docs/ficha-digital/plano.md), a [manutenção do livro](CONTEXT.md) e o [guia para agentes de IA](AGENTS.md).

</details>

## O livro

| Quero… | Comece por |
| --- | --- |
| Criar um personagem | [Missão de Desígnio](regras/01_personagem/recrutas.md), [atributos](regras/01_personagem/atributos.md), [aspectos](regras/01_personagem/aspectos.md) e [perícias](regras/02_pericias/escolha.md) |
| Jogar uma cena | [Testes](regras/02_pericias/dados-mantidos.md), [defesa](regras/03_recursos/defesa.md), [PV e PE](regras/03_recursos/CONTEXT.md) e [Sobrecarga](regras/04_sobrecarga/CONTEXT.md) |
| Criar uma manifestação | [Estrutura](regras/06_essencia/manifestacoes.md), [efeitos](regras/07_efeitos/CONTEXT.md) e [conjuração](regras/08_conjuracao/CONTEXT.md) |
| Ler os originais | [Livro em PDF](Efeitos_20261218_002329_0000.pdf) e [ficha em PDF](Inserir%20um%20t%C3%ADtulo_20261218_114223_0000.pdf) |

Algumas frases do livro ainda estão incompletas. Elas estão listadas nas [notas de leitura](notas-de-leitura.md).

## Créditos

- **João Filipe Praxedes Bonifacio Fernandes** — idealizador e autor do sistema A Convergência.
- **[gustavo-mazur](https://github.com/gustavo-mazur)** — desenvolvimento do site e da ficha digital.

A organização do livro em arquivos segue o modelo do [ICM Architect](https://github.com/RinDig/icm-architect), sob [licença MIT](_tools/LICENSE-icm-architect).

Este é um projeto autoral e ainda não tem uma licença de uso definida. Para usar, adaptar ou redistribuir o sistema, fale antes com os autores.
