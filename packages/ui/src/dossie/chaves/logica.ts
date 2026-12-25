// O que a peça decide sozinha: texto da data e onde fica a chave que está sendo cortada.
export type LinkAtivo = { id: string; /** Data e hora de criação, em ISO. */ criadoEm: string }
/** O endereço só existe para o link criado nesta sessão. */
export type Endereco = { id: string; url: string }
export type ChaveNoQuadro = LinkAtivo & { saindo?: boolean }

const DIA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function partesDaData(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? { dia: '', hora: '' } : { dia: DIA.format(d), hora: HORA.format(d) }
}
export function quando(iso: string) {
  const { dia, hora } = partesDaData(iso)
  return `${dia}, ${hora}`
}

/** Um gancho do quadro: a chave que está nele, ou nada. */
export type Vaga = ChaveNoQuadro | null
export const GANCHOS = 4

/**
 * Ninguém muda de gancho. A chave que saiu da lista fica onde estava, marcada, até o corte terminar;
 * a nova ocupa o primeiro gancho livre, ou um novo no fim.
 */
export function arrumar(antes: readonly Vaga[], atuais: readonly LinkAtivo[]): Vaga[] {
  const porId = new Map(atuais.map(l => [l.id, l]))
  const vagas: Vaga[] = antes.map(v => v && (porId.get(v.id) ?? { ...v, saindo: true }))
  const penduradas = new Set(antes.map(v => v?.id))
  for (const l of atuais) if (!penduradas.has(l.id)) {
    const livre = vagas.indexOf(null)
    vagas[livre < 0 ? vagas.length : livre] = l
  }
  return completar(vagas)
}

/** O gancho da chave cortada fica vazio; só somem os vazios que sobram no fim. */
export const soltar = (vagas: readonly Vaga[], id: string) => completar(vagas.map(v => v?.id === id ? null : v))

function completar(vagas: Vaga[]) {
  while (vagas.length > GANCHOS && !vagas.at(-1)) vagas.pop()
  while (vagas.length < GANCHOS) vagas.push(null)
  return vagas
}

/** Só vale o endereço de um link que ainda está ativo. */
export const enderecoValido = (links: readonly LinkAtivo[], endereco?: Endereco) =>
  endereco && links.some(l => l.id === endereco.id) ? endereco : undefined
