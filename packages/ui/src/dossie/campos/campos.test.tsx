import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BotaoExcluir, CampoDeEscolha, CampoDeTexto, CampoLongo, filtrarOpcoes, JanelaDeEscolha } from '.'

describe('campos', () => {
  it('busca sem ligar para acento e maiúscula, no nome e na frase', () => {
    const lista = [{ nome: 'Proteção', frase: 'reduz ataques' }, { nome: 'Dano', frase: 'fere um alvo' }]
    expect(filtrarOpcoes(lista, ' PROTECAO ').map(o => o.nome)).toEqual(['Proteção'])
    expect(filtrarOpcoes(lista, 'alvo').map(o => o.nome)).toEqual(['Dano'])
    expect(filtrarOpcoes(lista, '')).toHaveLength(2)
  })

  it('liga rótulo, erro e contador ao campo', () => {
    const html = renderToStaticMarkup(<CampoDeTexto id="n" rotulo="Nome" erro="Preencha o nome" maxLength={40} name="nome" />)
    expect(html).toContain('for="n"')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('aria-describedby="n-erro n-contador"')
    expect(html).toContain('name="nome"')
  })

  it('escreve o motivo de estar desligado', () => {
    const html = renderToStaticMarkup(<CampoLongo id="d" rotulo="Descrição" disabled motivo="Só o mestre edita" />)
    expect(html).toContain('aria-describedby="d-motivo"')
    expect(html).toContain('Só o mestre edita')
  })

  it('dá nome ao campo de escolha com rótulo e valor', () => {
    const html = renderToStaticMarkup(<CampoDeEscolha id="p" rotulo="Perícia" valor="Luta" />)
    expect(html).toContain('aria-labelledby="p-rotulo p-valor"')
  })

  it('começa com a tampa baixada e sem o botão de excluir', () => {
    const html = renderToStaticMarkup(<BotaoExcluir nome="Machadinha" aoExcluir={() => {}} />)
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('Cancelar')
    expect(renderToStaticMarkup(<JanelaDeEscolha aberta={false} titulo="x" opcoes={[]} aoEscolher={() => {}} aoFechar={() => {}} />)).not.toContain('Cancelar')
  })
})
