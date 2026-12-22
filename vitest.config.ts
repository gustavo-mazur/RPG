import { configDefaults, defineConfig } from 'vitest/config'

// Sem isso, `vitest run packages` no diretório principal também roda as cópias em .claude/worktrees.
export default defineConfig({
  test: { exclude: [...configDefaults.exclude, '**/.claude/**'] },
})
