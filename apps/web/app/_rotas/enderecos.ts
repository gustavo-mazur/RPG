export const ABAS = ['jogar', 'personagem', 'essencia', 'mochila', 'perfil', 'anotacoes'] as const
export type Aba = typeof ABAS[number]
/** As sete etapas da criação, na ordem do servidor (`step`). */
export const ETAPAS = 7

/** Uma tela do site com o que ela precisa para abrir. */
export type Lugar =
  | { tela: 'personagens' | 'campanhas' }
  | { tela: 'campanha' | 'rolagens'; id: string }
  | { tela: 'mestre'; campanha: string; ficha: string; aba?: Aba }
  | { tela: 'convite'; codigo: string }
  | { tela: 'ficha'; id: string; aba?: Aba; etapa?: number }
  | { tela: 'entrar'; volta?: string }
  /** O segredo vai sempre depois do `#`, que o navegador não envia ao servidor. */
  | { tela: 'ler' | 'nova-senha'; segredo?: string }

const parte = encodeURIComponent
const fragmento = (segredo?: string) => segredo ? '#' + parte(segredo) : ''

/** O endereço de uma tela. */
export function endereco(lugar: Lugar): string {
  switch (lugar.tela) {
    case 'personagens': case 'campanhas': return '/' + lugar.tela
    case 'campanha': return '/campanhas/' + parte(lugar.id)
    case 'rolagens': return '/campanhas/' + parte(lugar.id) + '/rolagens'
    case 'mestre': return '/campanhas/' + parte(lugar.campanha) + '/ficha/' + parte(lugar.ficha) + (lugar.aba ? '?aba=' + lugar.aba : '')
    case 'convite': return '/convite/' + parte(lugar.codigo)
    case 'ficha': return '/ficha/' + parte(lugar.id)
      + (lugar.etapa ? '/criacao?etapa=' + lugar.etapa : lugar.aba ? '?aba=' + lugar.aba : '')
    case 'entrar': return '/entrar' + (lugar.volta ? '?volta=' + parte(lugar.volta) : '')
    case 'ler': case 'nova-senha': return '/' + lugar.tela + fragmento(lugar.segredo)
  }
}

/** Qual tela um `#` do site antigo abria. Nulo quando ele não abria nenhuma, ou veio com algo estranho. */
export function lerAntigo(hash: string): Lugar | null {
  const [, nome, valor = ''] = /^#?([^=]*)=?(.*)$/s.exec(hash)!
  // Identificadores, códigos e segredos usam só estes caracteres.
  const simples = /^[\w-]+$/.test(valor)
  switch (nome) {
    case '': return hash.includes('=') ? null : { tela: 'personagens' }
    case 'campanhas': return { tela: 'campanhas' }
    case 'ficha': case 'campanha': return simples ? { tela: nome, id: valor } : null
    case 'convite': return simples ? { tela: 'convite', codigo: valor } : null
    case 'ler': return simples ? { tela: 'ler', segredo: valor } : null
    case 'reset': return simples ? { tela: 'nova-senha', segredo: valor } : null
    case 'mestre': {
      const partes = /^([\w-]+)\/([\w-]+)$/.exec(valor)
      return partes && { tela: 'mestre', campanha: partes[1], ficha: partes[2] }
    }
    default: return null
  }
}

/** Para onde um link antigo (`/#…`) vai. O que não se reconhece leva a Personagens. */
export const traduzirAntigo = (hash: string) => endereco(lerAntigo(hash) ?? { tela: 'personagens' })

/**
 * Para onde ir depois de entrar. Aceita só um caminho deste site; qualquer outra coisa vira nulo.
 * O valor vem do endereço, então pode ter sido escrito por outra pessoa.
 */
export function destinoInterno(valor: string | null | undefined): string | null {
  if (!valor?.startsWith('/')) return null
  const base = 'https://interno.invalid'
  let url: URL
  try { url = new URL(valor, base) } catch { return null }
  // O navegador lê `//site` e `/\site` como outro endereço, e `/./` some ao resolver o caminho.
  if (url.origin !== base || url.pathname.startsWith('//')) return null
  if (/^\/(api|entrar)(\/|$)/.test(url.pathname)) return null
  return url.pathname + url.search + url.hash
}
