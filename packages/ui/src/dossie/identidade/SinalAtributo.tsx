/** Nome inteiro e sigla de cada atributo. */
export const ATRIBUTOS = {
  forca: { nome: 'Força', sigla: 'For' }, destreza: { nome: 'Destreza', sigla: 'Des' }, vigor: { nome: 'Vigor', sigla: 'Vig' },
  cognicao: { nome: 'Cognição', sigla: 'Cog' }, brio: { nome: 'Brio', sigla: 'Brio' }, ser: { nome: 'Ser', sigla: 'Ser' },
} as const
export type NomeAtributo = keyof typeof ATRIBUTOS

// Traço de espessura única com um nó vazado, como na folha 03. `no` é [x, y, raio] de cada nó.
type Sinal = { d: string; nos: readonly (readonly [number, number, number])[] }
const SINAIS: Record<NomeAtributo, Sinal> = {
  forca: { d: 'M17.6 6.6C21.6 13.6 15.4 21 6 21.4', nos: [[16, 4.2, 2.6]] },
  destreza: { d: 'M6.9 19.2C14.6 17.8 9.6 7.6 17 5.6', nos: [[4.4, 19.4, 2.6], [19.6, 5, 2.6]] },
  vigor: { d: 'M3.4 21.4V3.2H21.4M8.4 21.4V8.2H21.4', nos: [[16.6, 16.4, 2.9]] },
  cognicao: { d: 'M17.4 20.6A9.6 9.6 0 0 1 1.6 12A8.4 8.4 0 0 1 18.4 12A6.1 6.1 0 0 1 6.2 12A4 4 0 0 1 14.2 12A2.1 2.1 0 0 1 10 12', nos: [[19.8, 19, 2.6]] },
  brio: { d: 'M9.3 20.8C5.6 20 3.4 17.2 3.6 14C3.9 9.6 9.8 7.2 11 1.6C13.6 3.8 14.8 6.4 15.6 9.2L17.4 7C19.4 9.4 20.6 11.6 20.4 14.4C20.2 17.6 18 20 14.7 20.8', nos: [[12, 20.8, 2.5]] },
  ser: { d: 'M1.8 10.2C6.8 2.8 17.2 2.8 22.2 10.2M1.8 13.8C6.8 21.2 17.2 21.2 22.2 13.8', nos: [[12, 12, 3.1]] },
}

/** Sinal do atributo na cor da magia. É enfeite: o nome vai sempre em texto. */
export const SinalAtributo = ({ atributo, tamanho = 28 }: { atributo: NomeAtributo; tamanho?: number }) =>
  <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} className="dv-sinal" aria-hidden>
    <path d={SINAIS[atributo].d} />
    {SINAIS[atributo].nos.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
  </svg>
