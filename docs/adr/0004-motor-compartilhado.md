# Um motor de regras em TypeScript para a ficha e o servidor

A ficha precisa reagir a cada toque durante a distribuição de pontos. O servidor também deve conferir cada alteração antes de gravá-la. Para manter as duas avaliações consistentes, o navegador e o NestJS usarão o mesmo pacote de regras no monorepo pnpm.

Guardar as escolhas e os saldos que originam cada resultado. O servidor recalcula os derivados e valida as ações. Uma mudança no máximo de um recurso preserva o saldo atual, salvo uma regra específica.
