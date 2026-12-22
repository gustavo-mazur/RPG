import { readdirSync, readFileSync } from 'node:fs'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { abas, acoes, aspectos, lateral, carta, catalogo, recurso, selos } from './geometria.mjs'
import {
  Carta, Dado, Emblema, Icone, Marcador, Pe, Pv, Rotulo, Salvar, Simbolo, TrilhaSobrecarga,
  type Faces, type Grau, type Naipe, type NomeIcone, type Palavra,
} from '.'
import { arquivos, folha } from '../../../../scripts/icones.mjs'

const html = (e: ReactElement) => renderToStaticMarkup(e)
const fixos = Object.keys({ ...acoes, ...abas, ...lateral, ...selos }) as NomeIcone[]
const naipes: Naipe[] = ['espadas', 'copas', 'paus', 'ouros']
const palavras: Palavra[] = ['For', 'Des', 'Vig', 'Cog', 'Brio', 'Ser', 'Ataque', 'Controle', 'Efeitos', 'Utilidade']
const faces: Faces[] = [4, 6, 8, 10, 12, 20]
const graus: Grau[] = [0, 1, 2]

const todos = (): ReactElement[] => [
  ...fixos.map(nome => <Icone key={nome} nome={nome} />),
  ...(['salvo', 'salvando', 'falhou'] as const).map(estado => <Salvar key={estado} estado={estado} />),
  ...[0, 5, 10].flatMap(atual => [<Pv key={atual} atual={atual} maximo={10} />, <Pe key={atual} atual={atual} maximo={10} />]),
  ...naipes.flatMap(n => [<Carta key={n} naipe={n} />, <Carta key={n} naipe={n} conhecida={false} />, <Simbolo key={n} naipe={n} />]),
  ...faces.map(f => <Dado key={f} faces={f} valor={f} selecionado />),
  ...graus.map(grau => <Marcador key={grau} grau={grau} />),
  <TrilhaSobrecarga key="s" atual={12} limite={10} />,
  ...palavras.map(palavra => <Rotulo key={palavra} palavra={palavra} />),
  <Emblema key="e" />, <Emblema key="p" valores={[2, 1, 0, 1, 2, 1]} />,
]

describe('ícones autorais', () => {
  it('renderiza todos como SVG inline, sem ids, referências ou valores inválidos', () => {
    const pagina = html(<div>{todos()}</div>)
    expect(pagina.match(/<svg /g)).toHaveLength(todos().length)
    expect(pagina).not.toMatch(/ id=|url\(|NaN|Infinity|undefined|<image|<script|<text/)
    // Mesma entrada, mesma saída: servidor e cliente não divergem na hidratação.
    expect(html(<div>{todos()}</div>)).toBe(pagina)
  })

  it('é decorativo por padrão e nomeado só quando significativo', () => {
    const fechar = html(<Icone nome="fechar" />)
    expect(fechar).toContain('aria-hidden="true"')
    expect(fechar).not.toContain('<title>')
    expect(html(<Icone nome="fechar" titulo="Fechar" />)).toMatch(/role="img".*<title>Fechar<\/title>/)
    expect(html(<Pv atual={3} maximo={10} />)).not.toContain('<title>')
    expect(html(<Pv atual={3} maximo={10} titulo />)).toContain('<title>Pontos de Vida, 3 de 10</title>')
    expect(html(<Carta naipe="copas" titulo />)).toContain('<title>Copas</title>')
    expect(html(<Rotulo palavra="For" />)).toContain('<title>Força</title>')
    expect(html(<Rotulo palavra="For" titulo={false} />)).toContain('aria-hidden="true"')
    expect(html(<Dado faces={6} titulo="Seu dado" />).match(/<title>/g)).toHaveLength(1)
  })

  it('segue a cor do texto e a proporção do desenho no tamanho pedido', () => {
    expect(html(<Icone nome="menu" tamanho={19} />)).toMatch(/fill="currentColor" width="19" height="19"/)
    expect(html(<Carta naipe="paus" tamanho={150} />)).toMatch(/width="100" height="150"/)
    expect(html(<Rotulo palavra="Ser" tamanho="23px" />)).toMatch(/width="[\d.]+px" height="23px"/)
    expect(html(<Icone nome="sair" />)).toMatch(/width="1em" height="1em"/)
  })

  it('usa a grade 20 de PV e PE nos tamanhos pequenos', () => {
    for (const C of [Pv, Pe]) {
      expect(html(<C atual={1} maximo={2} tamanho={17} />)).toContain('viewBox="0 0 20 20"')
      expect(html(<C atual={1} maximo={2} tamanho={46} />)).toContain('viewBox="0 0 32 32"')
      expect(html(<C atual={1} maximo={2} tamanho={46} variante={20} />)).toContain('viewBox="0 0 20 20"')
    }
  })

  it('enche PV e PE conforme atual e máximo, inclusive nos limites', () => {
    const preenchido = (xml: string) => /<path d="[^"]*" fill="currentColor"/.test(xml)
    for (const tipo of ['pv', 'pe'] as const) for (const variante of [20, 32] as const) {
      const desenho = (atual: number, maximo = 100) => recurso({ tipo, variante, atual, maximo })
      expect(preenchido(desenho(1))).toBe(true)
      expect(preenchido(desenho(100))).toBe(true)
      // Fora da faixa o desenho satura, sem coordenadas inválidas.
      const forma = (atual: number) => desenho(atual).replace(/<title>.*<\/title>/, '')
      expect(forma(500)).toBe(forma(100))
      for (const [atual, maximo] of [[0, 0], [5, 0], [-3, 10], [NaN, 10], [1, NaN]])
        expect(desenho(atual, maximo).replace(/<title>.*<\/title>/, '')).not.toMatch(/NaN|Infinity/)
    }
  })

  it('parte o coração só com 0 PV', () => {
    for (const variante of [20, 32] as const) {
      const quebra = variante === 20 ? 'M10 5L8 10H12L10 17' : 'M16 8L12 16H19L15 24'
      expect(html(<Pv atual={0} maximo={0} variante={variante} />)).toContain(quebra)
      expect(html(<Pv atual={0} maximo={10} variante={variante} />)).toContain(quebra)
      expect(html(<Pv atual={1} maximo={10} variante={variante} />)).not.toContain(quebra)
      expect(html(<Pe atual={0} maximo={10} variante={variante} />)).not.toContain(quebra)
    }
  })

  it('inclina a superfície do PV grande para não se confundir com o batimento', () => {
    // A 75%, a superfície passa por (3, 12) à esquerda e sobe até o topo à direita.
    const cheio = recurso({ tipo: 'pv', atual: 75, maximo: 100 }).match(/<path d="([^"]*)" fill="currentColor"/)![1]
    expect(cheio.split('Z')[0]).toContain('M3 12L')
    expect(cheio.split('Z')[0]).not.toContain('L3 9')
    // Na grade 20, sem batimento, o nível continua horizontal.
    expect(recurso({ tipo: 'pv', variante: 20, atual: 50, maximo: 100 })).toContain('M17.5 10.5L10 18L2.5 10.5Z')
  })

  it('desenha um segmento por ponto do limite, até 20, e marca o excesso', () => {
    const trilha = (atual: number, limite: number) => html(<TrilhaSobrecarga atual={atual} limite={limite} />)
    const cheios = (s: string) => (s.match(/fill="(var\(--|color-mix)/g) ?? []).length
    expect(cheios(trilha(0, 10))).toBe(0)
    expect(cheios(trilha(6, 10))).toBe(6)
    expect(cheios(trilha(12, 10))).toBe(10)
    expect(cheios(trilha(30, 50))).toBe(20)
    expect(cheios(trilha(1, 0))).toBe(1)
    expect(trilha(12, 10)).toContain('M220 4H233')
    expect(trilha(10, 10)).not.toContain('M220 4H233')
    expect(trilha(0, 0)).not.toMatch(/NaN|Infinity/)
  })

  it('distingue carta conhecida, grau, dado e valores da roda', () => {
    for (const naipe of naipes) expect(carta({ naipe })).not.toBe(carta({ naipe, conhecida: false }))
    expect(new Set(graus.map(grau => html(<Marcador grau={grau} />))).size).toBe(3)
    for (const f of faces) for (let valor = 1; valor <= f; valor++) expect(html(<Dado faces={f} valor={valor} />)).not.toContain('NaN')
    expect(() => html(<Dado faces={6} valor={7} />)).toThrow('Resultado inválido')
    const valores = aspectos.map(() => 0)
    expect(html(<Emblema valores={valores} />)).not.toBe(html(<Emblema />))
  })

  it('mantém os arquivos versionados iguais ao gerador', () => {
    const pasta = new URL('../../../../docs/ficha-digital/design/icones/', import.meta.url)
    const gerados = arquivos()
    expect(readdirSync(pasta).sort()).toEqual(Object.keys(gerados).sort())
    for (const [nome, conteudo] of Object.entries(gerados))
      expect(readFileSync(new URL(nome, pasta), 'utf8').replaceAll('\r', ''), nome).toBe(conteudo)
    expect(readFileSync(new URL('../icones.css', pasta), 'utf8').replaceAll('\r', '')).toBe(folha())
    for (const { id, xml } of catalogo())
      if (gerados[id + '.svg'] && !id.startsWith('trilha')) expect(gerados[id + '.svg']).toBe(xml + '\n')
  })
})
