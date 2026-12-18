# A Convergência RPG · Ficha digital

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

PWA instalável com Next.js App Router, TypeScript, Tailwind CSS, React Hook Form, Zod e TanStack Query. API REST com NestJS, TypeORM e SQLite. Monorepo pnpm com motor de regras compartilhado. Testes em Vitest e Playwright. Antes da implementação, o design system é demonstrado em HTML e CSS locais.

## Users

Jogadores do primeiro playtest criam e consultam recrutas no celular durante as sessões. Cada jogador pode ter várias fichas. O mestre pode consultar as fichas por link de leitura revogável, sem cadastro.

## Product Purpose

Orientar a criação de personagens de nível 1 e deixar os cálculos verificáveis durante a sessão. Permitir dados físicos ou digitais. Consumir recursos somente com confirmação. Identificar ajustes manuais de regras ainda indefinidas.

## Constraints

Aplicação online em português do Brasil, com ícone próprio e abertura independente. O salvamento automático preserva mudanças pendentes durante quedas de conexão. A [ficha impressa](Inserir%20um%20t%C3%ADtulo_20261218_114223_0000.pdf) é a referência visual das duas modalidades, criação guiada e jogo. O [livro](livro-completo.md) fundamenta as fórmulas. A evolução entra em uma etapa posterior.

## Open decisions

Política de cadastro, recuperação de acesso, validade dos links, exceções do livro e hospedagem seguem em discussão no [plano](docs/ficha-digital/plano.md).
