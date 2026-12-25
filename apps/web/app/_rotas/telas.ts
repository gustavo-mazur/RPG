export type Tela =
  | 'personagens' | 'campanhas' | 'campanha' | 'mestre' | 'convite'
  | 'ficha' | 'ler' | 'entrar' | 'nova-senha'

/** Telas que abrem sem conta. */
export const PUBLICAS: readonly Tela[] = ['ler', 'entrar', 'nova-senha']
