/** O que vai gravado no cadeado quando faltam pontos no aspecto. */
export const textoDoCadeado = (faltam?: number) => faltam && faltam > 0 ? `falta ${faltam}` : undefined
/** Cada linha do texto da regra vira um parágrafo. */
export const paragrafos = (texto: string) => texto.split('\n').map(t => t.trim()).filter(Boolean)
