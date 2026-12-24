<div align="center">

<img src="docs/ficha-digital/design/icones/marca-emblema-roda.svg" alt="Roda dos seis aspectos de A Convergência" width="180">

# A Convergência RPG

**Um sistema de RPG de mesa autoral, com livro de regras e ficha digital para celular.**

[Ler o livro](livro-completo.md) · [Buscar uma regra](regras/_index.md) · [Ver a ficha](#a-ficha-digital) · [Rodar no PC](#rodar-no-seu-pc)

</div>

---

## Sobre o projeto

**A Convergência** é um sistema de RPG autoral criado por **João Filipe Praxedes Bonifacio Fernandes**, idealizador do projeto. O universo, as regras e o livro são dele.

Este repositório reúne duas coisas:

- **O livro de regras** do primeiro playtest, em PDF e em texto pesquisável.
- **A ficha digital**, um site feito por [gustavo-mazur](https://github.com/gustavo-mazur) para criar o personagem e jogar pelo celular, com as contas feitas a partir das regras do livro.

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

<table>
  <tr>
    <td align="center"><img src="docs/imagens/criacao.png" alt="Distribuição de pontos na roda de aspectos" width="200"><br><b>Criação guiada</b></td>
    <td align="center"><img src="docs/imagens/resumo.png" alt="Resumo com pontos de vida, esforço e Sobrecarga" width="200"><br><b>Resumo</b></td>
    <td align="center"><img src="docs/imagens/testes.png" alt="Lista de perícias com os dados de cada uma" width="200"><br><b>Testes</b></td>
    <td align="center"><img src="docs/imagens/essencia.png" alt="Essência e manifestações do personagem" width="200"><br><b>Essência</b></td>
  </tr>
</table>

- **Criação em 7 etapas**, com os requisitos conferidos e a explicação de cada cálculo.
- **Dados físicos ou digitais**: role na mesa e informe o resultado, ou role pela ficha.
- **Combate e conjuração** com custo em PE, Sobrecarga, histórico e opção de desfazer.
- **Salvamento automático**: se a internet cair, a mudança fica guardada no aparelho e é enviada quando a conexão voltar.
- **Perfil** com imagem, descrição e história, e **anotações** que só o dono vê.
- **Campanhas** com convite por link ou código: o mestre lê as fichas levadas pelos jogadores, num painel com PV, PE, Sobrecarga, Defesa e condições, e guarda as próprias anotações.
- **Link de leitura** para o mestre sem conta, que pode ser revogado.
- **Instalável no celular** como aplicativo (PWA).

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
| [`packages/ui`](packages/ui) | Telas e componentes da ficha |
| [`regras`](regras/CONTEXT.md) | Livro dividido por assunto |
| [`tests`](tests) | Testes de ponta a ponta |

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

Leia também o [plano](docs/ficha-digital/plano.md), a [arquitetura](docs/ficha-digital/arquitetura.md), o [design system](DESIGN.md), a [manutenção do livro](CONTEXT.md) e o [guia para agentes de IA](AGENTS.md).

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
