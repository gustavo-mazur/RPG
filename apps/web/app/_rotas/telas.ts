export type Tela =
  | 'personagens' | 'campanhas' | 'campanha' | 'mestre' | 'convite'
  | 'ficha' | 'ler' | 'entrar' | 'nova-senha'

/**
 * As telas novas que já estão no ar. **Este é o único lugar a mudar para trocar uma tela.**
 *
 * - `true`: o endereço novo mostra a tela nova, e os links antigos (`#ficha=…`) levam a ela.
 * - `false`: em produção, o endereço novo leva ao lugar equivalente do site antigo. Em desenvolvimento
 *   ele mostra a tela nova, para construí-la, e os links antigos continuam no site antigo.
 *
 * `entrar` precisa estar no ar antes de qualquer tela que exija conta: o site antigo não sabe voltar a elas.
 */
export const TROCADAS: Readonly<Record<Tela, boolean>> = {
  personagens: false,
  campanhas: false,
  campanha: false,
  /** Ficha de um jogador, lida pelo mestre. */
  mestre: false,
  convite: false,
  /** Todas as abas e também a criação por etapas. */
  ficha: false,
  /** Ficha aberta pelo link de leitura. */
  ler: false,
  entrar: false,
  'nova-senha': false,
}

/** Telas que abrem sem conta. */
export const PUBLICAS: readonly Tela[] = ['ler', 'entrar', 'nova-senha']

export const mostraNova = (tela: Tela) => TROCADAS[tela] || process.env.NODE_ENV !== 'production'
