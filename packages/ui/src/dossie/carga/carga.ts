// Contas do estojo: quem cabe, quanto sobra e onde cada bloco fica. Nenhuma regra de jogo:
// o limite e os espaços de cada item vêm prontos da tela.

export type ItemCarregado = {
  id: string
  nome: string
  /** Total do item. Nulo quando ninguém informou. */
  espacos: number | null
  /** À mão. Sem isso, o item está carregado. */
  preparado?: boolean
}

/** Lugar na grade. `coluna`, `linha` e `largura` contam meios espaços na horizontal. */
export type Lugar = { coluna: number; linha: number; largura: number }

const centesimos = (n: number) => Math.round(n * 100)
const somar = (itens: readonly ItemCarregado[]) => itens.reduce((s, i) => s + centesimos(i.espacos ?? 0), 0) / 100
export const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
export const espacos = (n: number) => `${numero(n)} ${n > 0 && n <= 1 ? 'espaço' : 'espaços'}`
const meios = (n: number) => Math.max(1, Math.round(n * 2))

export function arrumar(itens: readonly ItemCarregado[], limite: number | null) {
  // Preparados primeiro: são os blocos claros, no alto.
  const ordem = [...itens].sort((a, b) => Number(!!b.preparado) - Number(!!a.preparado))
  const total = somar(itens)
  const dentro: ItemCarregado[] = [], fora: ItemCarregado[] = []
  let usado = 0
  for (const item of ordem) {
    const e = centesimos(item.espacos ?? 0)
    if (!e) continue
    if (limite === null || usado + e <= centesimos(limite)) { dentro.push(item); usado += e } else fora.push(item)
  }

  // Seis colunas, como na folha. Limite grande ou item comprido pedem mais, até doze.
  const maior = Math.max(0, ...dentro.map(i => Math.ceil(i.espacos!)))
  const colunas = Math.min(12, Math.max((limite ?? total) > 24 ? 10 : 6, maior))
  const U = colunas * 2
  const linhas: boolean[][] = []
  const ocupado = (l: number, c: number) => !!linhas[l]?.[c]
  const marcar = ({ linha, coluna, largura }: Lugar) => {
    const l = linhas[linha] ??= []
    for (let c = coluna; c < coluna + largura; c++) l[c] = true
  }
  /** Primeiro buraco em que o bloco cabe inteiro: um item nunca se divide. */
  const achar = (largura: number): Lugar => {
    for (let linha = 0; ; linha++) for (let coluna = 0; coluna + largura <= U; coluna++) {
      if (Array.from({ length: largura }, (_, i) => coluna + i).every(c => !ocupado(linha, c))) return { linha, coluna, largura }
    }
  }
  const blocos = dentro.map(item => {
    const lugar = achar(Math.min(U, meios(item.espacos!)))
    marcar(lugar)
    return { item, lugar }
  })

  const vagas: Lugar[] = []
  let livre = limite === null ? 0 : Math.max(0, Math.round((centesimos(limite) - usado) / 50))
  while (livre > 0) {
    const um = achar(1)
    const largura = livre > 1 && um.coluna + 1 < U && !ocupado(um.linha, um.coluna + 1) ? 2 : 1
    const vaga = { ...um, largura }
    marcar(vaga)
    vagas.push(vaga)
    livre -= largura
  }

  const excesso = limite === null ? 0 : Math.max(0, centesimos(total) - centesimos(limite)) / 100
  return {
    colunas, blocos, vagas, fora, total, excesso,
    cheia: limite !== null && !excesso && total > 0 && total === limite,
    preparados: somar(itens.filter(i => i.preparado)),
    carregados: somar(itens.filter(i => !i.preparado)),
    livres: limite === null ? null : Math.max(0, centesimos(limite) - centesimos(total)) / 100,
    semBloco: itens.filter(i => !i.espacos),
  }
}

const lista = (nomes: string[]) => new Intl.ListFormat('pt-BR').format(nomes)

/** Trechos da grade sem bloco nem vaga: passam da capacidade e ficam tampados. */
export function cegos(ocupados: readonly Lugar[], colunas: number): Lugar[] {
  const linhas = Math.max(1, ...ocupados.map(l => l.linha + 1))
  return Array.from({ length: linhas }, (_, linha) => {
    const fim = Math.max(0, ...ocupados.filter(l => l.linha === linha).map(l => l.coluna + l.largura))
    return { linha, coluna: fim, largura: colunas * 2 - fim }
  }).filter(l => l.largura > 0)
}

/** O que o leitor de tela ouve. */
export function frase(a: ReturnType<typeof arrumar>, limite: number | null) {
  const partes = [`Carga: ${numero(a.total)} ${limite === null ? 'espaços, sem limite definido' : `de ${espacos(limite)}`}`,
    `preparados ${numero(a.preparados)}`, `carregados ${numero(a.carregados)}`]
  if (a.excesso) partes.push(`${espacos(a.excesso)} acima do limite. Fora do estojo: ${lista(a.fora.map(i => i.nome))}`)
  else if (a.livres !== null) partes.push(`livres ${numero(a.livres)}`)
  if (a.semBloco.length) partes.push(`Sem ocupar bloco: ${lista(a.semBloco.map(i => i.nome))}`)
  return `${partes.join(', ')}.`
}
