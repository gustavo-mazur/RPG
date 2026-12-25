import { calculate } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { DadosCredencial, Enquadramento, FotoCracha, PropsCracha, PropsCredencial } from '@rpg/ui/src/dossie'
import type { ProfileView } from '../app/client'
import type { Crop } from '../app/image'
import { imagemInteira } from '../rede/perfil'
import { ouNada, retratoDe } from './texto'

const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
/** Seis casas na API são quatro na peça: menos que um pixel da imagem, e sem sobra de ponto flutuante. */
const casas = (v: number, n: number) => +v.toFixed(n)

/** Da API (0 a 1) para a peça (0 a 100). */
export const enquadramentoDaPeca = ({ x, y, zoom }: Crop): Required<Enquadramento> =>
  ({ x: casas(x * 100, 4), y: casas(y * 100, 4), zoom })
/** Da peça para a API, que recusa valores fora de 0 a 1 e zoom fora de 1 a 4. Sem valor, é o centro. */
export const enquadramentoDaApi = ({ x = 50, y = 50, zoom = 1 }: Enquadramento): Crop =>
  ({ x: casas(entre(x / 100, 0, 1), 6), y: casas(entre(y / 100, 0, 1), 6), zoom: entre(zoom, 1, 4) })

/** A imagem inteira do Perfil. `src` troca o endereço, para a leitura por link, que baixa a imagem à parte. */
export const fotoInteira = (id: string, retrato: ProfileView['portrait'], nome: string, src?: string): FotoCracha | null =>
  retrato && { src: src ?? imagemInteira(id, retrato.version), alt: retratoDe(nome), enquadramento: enquadramentoDaPeca(retrato.crop) }

/** Sem `insignia`: a ficha não guarda uma, e a peça mostra a vaga. */
export const cracha = (s: Sheet, foto?: FotoCracha | null): Omit<PropsCracha, 'aoEscolherFoto' | 'insignia' | 'nivelTitulo'> => ({
  nome: s.name, nivel: s.level, patente: ouNada(s.rank), esquadrao: ouNada(s.squad), foto, defesa: calculate(s).defense,
})

const NA_FICHA = { nome: 'name', jogador: 'player', patente: 'rank', esquadrao: 'squad', motivacao: 'motivation' } as const
const NO_PERFIL = { descricao: 'description', historia: 'history' } as const satisfies
  Record<Exclude<keyof DadosCredencial, keyof typeof NA_FICHA>, 'description' | 'history'>
type Textos = Pick<ProfileView, 'description' | 'history'>

export const credencial = (s: Sheet, perfil: Textos): Pick<PropsCredencial, 'dados' | 'nivel'> => ({
  nivel: s.level,
  dados: {
    nome: s.name, jogador: s.player, patente: s.rank, esquadrao: s.squad, motivacao: s.motivation,
    descricao: perfil.description, historia: perfil.history,
  },
})
/** Um campo editado: parte vai para a ficha, parte para o Perfil, que é salvo à parte. */
export function mudarCredencial(campo: keyof DadosCredencial, valor: string): { ficha: Partial<Sheet> } | { perfil: Partial<Textos> } {
  return campo in NA_FICHA
    ? { ficha: { [NA_FICHA[campo as keyof typeof NA_FICHA]]: valor } }
    : { perfil: { [NO_PERFIL[campo as keyof typeof NO_PERFIL]]: valor } }
}
