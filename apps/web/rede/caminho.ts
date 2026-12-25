/** Monta o caminho da API, com cada parte codificada: `caminho('characters', id)` → `/characters/<id>`. */
export const caminho = (...partes: string[]) => '/' + partes.map(encodeURIComponent).join('/')
export type Ok = { ok: true }
