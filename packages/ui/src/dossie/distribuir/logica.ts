// Só o que a tela precisa saber para ligar as teclas e escrever o motivo. Os limites vêm por props.
export type Limites = { minimo: number; maximo: number; livres: number }

/** Por que cada tecla está desligada. Vazio quer dizer ligada. */
export function motivos(valor: number, { minimo, maximo, livres }: Limites) {
  return {
    menos: valor <= minimo ? 'No mínimo' : '',
    mais: valor >= maximo ? 'No máximo' : livres <= 0 ? 'Sem pontos livres' : '',
  }
}

/** Vagas do poço: o máximo, sem nunca esconder um peso. */
export const vagas = (valor: number, maximo: number) => Math.max(0, valor, maximo)
