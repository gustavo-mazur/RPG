import type { CampaignSummary } from '../app/client'
import { skills } from '@rpg/catalog'
import type { castOutcomes, EssenceSign } from '@rpg/rules'
import type { Condition, Item, Manifestation } from '@rpg/schemas'
import type { Aspecto, Desfecho, IconeDeArea, NomeAtributo, NomeIconeEssencia, NomeNaipe, PropsPastaDeCampanha, TipoDeItem } from '@rpg/ui/src/dossie'
import { MOTIVO_PADRAO } from '@rpg/ui/src/caixa-dados/selo'
import { SINAIS } from '../app/dossie/exemplosConjuracao'

/**
 * As palavras da ficha e as das peças, um par por linha. `para` leva à peça e `de` volta à ficha.
 * Palavra sem par é erro: os testes comparam cada tabela com o catálogo e com o formato da ficha.
 */
function tabela<A extends string, B extends string>(assunto: string, pares: Record<A, B>) {
  const ida = new Map(Object.entries(pares) as [string, B][])
  const volta = new Map([...ida].map(([a, b]) => [b as string, a as A]))
  if (volta.size !== ida.size) throw new Error('Tradução repetida em ' + assunto + '.')
  const achar = <V>(mapa: Map<string, V>, palavra: string) => {
    const achada = mapa.get(palavra)
    if (achada === undefined) throw new Error('Sem tradução em ' + assunto + ': ' + palavra)
    return achada
  }
  return {
    para: (palavra: string) => achar(ida, palavra), de: (palavra: string) => achar(volta, palavra),
    daFicha: [...ida.keys()] as A[], daPeca: [...ida.values()],
  }
}
/** Ids que são os mesmos dos dois lados. A tabela existe para acusar um que só um lado conheça. */
const iguais = <T extends string>(assunto: string, ids: Record<T, true>) =>
  tabela<T, T>(assunto, Object.fromEntries(Object.keys(ids).map(id => [id, id])) as Record<T, T>)

export const NAIPES = tabela<'ataque' | 'controle' | 'efeitos' | 'utilidade', NomeNaipe>('naipes', {
  ataque: 'espadas', controle: 'copas', efeitos: 'paus', utilidade: 'ouros',
})
export const TIPOS_DE_ITEM = tabela<Item['kind'], TipoDeItem>('tipos de item', {
  weapon: 'arma', armor: 'armadura', shield: 'escudo', kit: 'kit', item: 'item',
})
export const DESFECHOS = tabela<typeof castOutcomes[number], Desfecho>('desfechos', {
  Sucesso: 'sucesso', Falha: 'falha', 'Interrupção': 'interrupcao',
})
export const PAPEIS = tabela<CampaignSummary['role'], Exclude<PropsPastaDeCampanha['tipo'], 'nova'>>('papéis', {
  master: 'mestre', player: 'jogador',
})
export const ATRIBUTOS_DA_PECA = iguais<NomeAtributo>('atributos', {
  forca: true, destreza: true, vigor: true, cognicao: true, brio: true, ser: true,
})
export const ASPECTOS_DA_PECA = iguais<Aspecto>('aspectos', {
  combate: true, defesa: true, introspeccao: true, manipulacao: true, criacao: true, adaptacao: true,
})
type IconeDeForma = Extract<NomeIconeEssencia, 'emanacao' | 'fortificacao-revestimento' | 'conjuracao' | 'manipulacao' | 'transformacao'>
export const ICONES_DE_FORMA = iguais<IconeDeForma>('formas', {
  emanacao: true, 'fortificacao-revestimento': true, conjuracao: true, manipulacao: true, transformacao: true,
})
export const ICONES_DE_EFEITO = iguais<Exclude<NomeIconeEssencia, IconeDeForma>>('efeitos', {
  dano: true, recuperacao: true, protecao: true, condicao: true, movimentacao: true, construcao: true, fortificacao: true,
  transmutacao: true, percepcao: true, aceleracao: true, duracao: true, espaco: true, aprimoramento: true, acumulo: true,
  conversao: true, transferencia: true, interrupcao: true,
})

// Daqui para baixo, só nomes escritos na tela: não há volta.

export const RESOLUCOES: Record<Manifestation['resolution'], { nome: string; nota: string }> = {
  passive: { nome: 'Passiva', nota: 'Supere ou alcance a DT.' },
  trajectory: { nome: 'Trajetória', nota: 'Supere a Defesa do alvo.' },
  direct: { nome: 'Direta', nota: 'O alvo resiste se superar sua Conjuração.' },
}
/** Alvos de condição, penalidade e ajuste. O vazio é "só descrição". */
export const ALVOS: Readonly<Record<string, string>> = {
  '': '', pv: 'PV máximos', pe: 'PE máximos', overload: 'Limite de Sobrecarga', defense: 'Defesa', dodge: 'Esquiva',
  block: 'Bloqueio', movement: 'Deslocamento', damage: 'Dano', ...Object.fromEntries(skills.map(s => [s.id, s.name])),
}
export const DURACOES: Record<Condition['duration'], (restam: number) => string> = {
  round: n => n === 1 ? '1 rodada' : n + ' rodadas',
  scene: n => n === 1 ? 'Até o fim da cena' : n + ' cenas',
  manual: () => 'Até ser removida',
}
/** Uso da habilidade no catálogo → como a peça escreve. */
export const USOS: Readonly<Record<string, string>> = {
  'Contínua': 'Sempre ativa', 'Contínua e ativada': 'Sempre ativa e ativada', Ativada: 'Ativada', Condicional: 'Condicional',
  'Ativada e condicional': 'Ativada e condicional', 'Condicional e ativada': 'Condicional e ativada',
}
/** As áreas com que todo caderno começa. As outras ficam com a pasta. */
export const ICONES_DE_AREA: Readonly<Record<string, IconeDeArea>> = {
  'Sessões': 'sessoes', Pessoas: 'pessoas', Lugares: 'lugares', Pistas: 'pistas', 'Pendências': 'pendencias',
}

/**
 * Sinal da Essência → caminho de traço que o selo desenha. Só há três sinais prontos, os da galeria, e dois
 * têm efeito conhecido nos exemplos: Absorver (Proteção) e Bocejo (Condição). Os outros esperam desenho.
 * Os ícones dos cartuchos não servem: são figuras cheias, e o selo pede de um a três traços.
 */
const DESENHOS_DO_SINAL: Record<EssenceSign, string> = {
  protecao: SINAIS.absorver, condicao: SINAIS.bocejo,
  dano: MOTIVO_PADRAO, recuperacao: MOTIVO_PADRAO, movimentacao: MOTIVO_PADRAO, construcao: MOTIVO_PADRAO,
  fortificacao: MOTIVO_PADRAO, transmutacao: MOTIVO_PADRAO, percepcao: MOTIVO_PADRAO, aceleracao: MOTIVO_PADRAO,
  duracao: MOTIVO_PADRAO, espaco: MOTIVO_PADRAO, aprimoramento: MOTIVO_PADRAO, acumulo: MOTIVO_PADRAO,
  conversao: MOTIVO_PADRAO, transferencia: MOTIVO_PADRAO, interrupcao: MOTIVO_PADRAO, padrao: MOTIVO_PADRAO,
}
export const desenhoDoSinal = (sinal: EssenceSign) => DESENHOS_DO_SINAL[sinal]
export const SINAIS_SEM_DESENHO = (Object.keys(DESENHOS_DO_SINAL) as EssenceSign[])
  .filter(s => s !== 'padrao' && DESENHOS_DO_SINAL[s] === MOTIVO_PADRAO)
