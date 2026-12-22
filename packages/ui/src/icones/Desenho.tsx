import { createElement, type CSSProperties, type ReactNode } from 'react'

export type PropsIcone = {
  /** Altura em px ou medida CSS; a largura segue a proporção do desenho. */
  tamanho?: number | string
  className?: string
  style?: CSSProperties
}
export type PropsParametrico = PropsIcone & {
  /** Sem título o desenho é decorativo. `true` usa a descrição gerada; um texto a substitui. */
  titulo?: boolean | string
}

type No = { tag: string, attrs: Record<string, string>, filhos: (No | string)[] }

// Lê apenas o XML produzido por geometria.mjs: etiquetas simples, atributos entre aspas e sem entidades.
// Transformar em elementos React dispensa dangerouslySetInnerHTML e permite trocar título e tamanho.
function ler(xml: string): No {
  const raiz: No = { tag: '', attrs: {}, filhos: [] }
  const pilha = [raiz]
  for (const [, fecha, tag, attrs, sozinha, texto] of xml.matchAll(/<(\/)?([a-zA-Z]+)([^>]*?)(\/)?>|([^<]+)/g)) {
    const pai = pilha[pilha.length - 1]
    if (texto !== undefined) pai.filhos.push(texto)
    else if (fecha) pilha.pop()
    else {
      const no: No = { tag, attrs: {}, filhos: [] }
      for (const [, nome, valor] of attrs.matchAll(/([\w:-]+)="([^"]*)"/g)) no.attrs[nome] = valor
      pai.filhos.push(no)
      if (!sozinha) pilha.push(no)
    }
  }
  return raiz.filhos[0] as No
}

const prop = (nome: string) => nome.startsWith('aria-') ? nome : nome.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
const props = (attrs: Record<string, string>) => Object.fromEntries(Object.entries(attrs).map(([k, v]) => [prop(k), v]))
const elemento = (no: No | string, key: number): ReactNode =>
  typeof no === 'string' ? no : createElement(no.tag, { ...props(no.attrs), key }, ...no.filhos.map(elemento))

export function Desenho({ xml, titulo, tamanho = '1em', className, style }: PropsParametrico & { xml: string }) {
  const svg = ler(xml)
  const { viewBox, fill } = svg.attrs
  const [, , w, h] = viewBox.split(' ').map(Number)
  const proporcao = w / h
  const gerado = svg.filhos.find((f): f is No => typeof f !== 'string' && f.tag === 'title')
  const nome = titulo === true ? gerado?.filhos.join('') : titulo || undefined
  const largura = typeof tamanho === 'number' ? +(tamanho * proporcao).toFixed(2)
    : proporcao === 1 ? tamanho : `calc(${tamanho} * ${+proporcao.toFixed(4)})`
  return createElement('svg',
    {
      xmlns: 'http://www.w3.org/2000/svg', viewBox, fill, width: largura, height: tamanho, className, style, focusable: 'false',
      ...(nome ? { role: 'img' } : { 'aria-hidden': true }),
    },
    nome ? createElement('title', { key: 'titulo' }, nome) : null,
    ...svg.filhos.filter(f => f !== gerado).map(elemento))
}
