import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EstanteDeHabilidades } from './EstanteDeHabilidades'
import { PastaDeHabilidade, type PropsPastaDeHabilidade } from './PastaDeHabilidade'
import { paragrafos, textoDoCadeado } from './texto'

const base: PropsPastaDeHabilidade = { nome: 'No Limite', nivel: 3, texto: 'Primeira linha.\nSegunda linha.' }
const pasta = (p: Partial<PropsPastaDeHabilidade> = {}) => renderToStaticMarkup(<PastaDeHabilidade {...base} {...p} />)

describe('texto', () => {
  it('só grava o cadeado quando faltam pontos', () => { expect([textoDoCadeado(1), textoDoCadeado(0), textoDoCadeado()]).toEqual(['falta 1', undefined, undefined]) })
  it('uma linha, um parágrafo', () => { expect(paragrafos('a\n\n b ')).toEqual(['a', 'b']) })
})

describe('PastaDeHabilidade', () => {
  it('bloqueada escreve o que falta e não oferece aprender', () => {
    const html = pasta({ estado: 'bloqueada', falta: 'Falta Defesa 3', faltam: 1, aoAprender: () => {} })
    expect(html).toContain('Falta Defesa 3')
    expect(html).toContain('falta 1')
    expect(html).not.toContain('Aprender No Limite')
  })
  it('disponível tem o botão e o pré-requisito', () => {
    const html = pasta({ requisito: 'um kit', aoAprender: () => {} })
    expect(html).toContain('Aprender No Limite')
    expect(html).toContain('um kit')
    expect(html).not.toContain('Falta')
  })
  it('aprendida diz o estado por escrito', () => { expect(pasta({ estado: 'aprendida' })).toContain(', aprendida') })
})

describe('EstanteDeHabilidades', () => {
  it('avisa quando está vazia', () => { expect(renderToStaticMarkup(<EstanteDeHabilidades aspecto="defesa" valor={2} />)).toContain('Nenhuma habilidade') })
})
