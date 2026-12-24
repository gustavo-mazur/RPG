import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BancadaDeManifestacao, type PropsBancada } from './BancadaDeManifestacao'
import { colunas } from './tipos'

const nada = () => {}
const props: PropsBancada = {
  tecnica: { nome: 'Absorver', descricao: '', forma: null, efeitos: ['protecao', null, null], tempo: 'padrao', alcance: 'pessoal', resolucao: 'passive', dano: '', complexa: false, subtotal: 2 },
  formas: [], efeitos: [[{ id: 'protecao', nome: 'Proteção', icone: 'protecao' }], [], []],
  tempos: [{ id: 'padrao', nome: 'Padrão', modificador: '0' }], alcances: [{ id: 'pessoal', nome: 'Pessoal', modificador: '0' }],
  resolucoes: [{ id: 'passive', nome: 'Passiva' }], sinal: 'M4 4L20 20', custo: 2, dt: 12, conta: [{ rotulo: 'Tempo', valor: '0' }],
  aoMudar: nada, aoUsar: nada, aoExcluir: nada,
}
const desenhar = (p: Partial<PropsBancada> = {}) => renderToStaticMarkup(<BancadaDeManifestacao {...props} {...p} />)

describe('bancada', () => {
  it('mantém duas fileiras de encaixes', () => {
    expect([1, 4, 5, 6, 7].map(colunas)).toEqual([2, 2, 3, 3, 4])
  })

  it('escreve custo e DT, liga só o que está encaixado e nomeia os encaixes', () => {
    const html = desenhar()
    expect(html).toContain('Custo 2 PE, DT 12')
    expect(html.match(/data-ligado/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Trocar Proteção, efeito principal"')
    expect(html).toContain('aria-label="Adicionar forma"')
  })

  it('sem custo, mostra o motivo e não deixa usar; excluir pede confirmação', () => {
    const html = desenhar({ custo: null, erros: ['Falta o efeito principal.'] })
    expect(html).toContain('Falta o efeito principal.')
    expect(html).toMatch(/disabled=""[^>]*data-tipo="secundario"/)
    expect(desenhar({ confirmando: true })).toContain('Confirmar exclusão')
  })
})
