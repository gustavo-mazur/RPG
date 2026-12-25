import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { arcos } from './arcos'
import { Carta } from './Carta'
import { FichaDeConjuracao, type PropsFichaDeConjuracao } from './FichaDeConjuracao'
import { descreverLaudo } from './Laudo'
import { leque, vizinha } from './leque'
import { MaoDeCartas } from './MaoDeCartas'
import { Manifestacao, type PropsManifestacao } from './Manifestacao'
import { fios } from './naipes'
import { etapaDe } from './texto'

const nada = () => {}
const M = 'M5 5L19 19'
const base: PropsManifestacao = { nome: 'Absorver', frase: 'Puxa para si.', motivo: M, custo: 2, campos: [{ rotulo: 'Alcance', valor: 'Pessoal' }], aoEscolher: nada }
const bilhete = (p: Partial<PropsManifestacao> = {}) => renderToStaticMarkup(<Manifestacao {...base} {...p} />)

describe('selo', () => {
  it.each(Array.from({ length: 12 }, (_, i) => i + 1))('tem %i arcos, um por PE', n => { expect(arcos(n)).toHaveLength(n) })
  it('segura valores fora da faixa', () => { expect([arcos(0).length, arcos(20).length, arcos(NaN).length]).toEqual([1, 12, 1]) })
  it('só o arco de 1 PE passa de meia volta', () => {
    expect(arcos(1)[0]).toContain('A44 44 0 1 1')
    expect(arcos(2)[0]).toContain('A44 44 0 0 1')
  })
})

describe('Manifestação', () => {
  it('diz tudo em texto', () => {
    expect(bilhete({ falta: 'Faltam 2 PE' })).toContain('aria-pressed="false" aria-label="Absorver, Puxa para si, Alcance Pessoal, 2 PE, Faltam 2 PE"')
  })
  it('mantém o mesmo sinal em todos os estados', () => {
    for (const p of [{}, { escolhida: true }, { usada: true }, { falta: 'Falta 1 PE' }, { compacta: true }]) expect(bilhete(p)).toContain(`d="${M}"`)
  })
  it('sem PE ainda pode ser escolhida', () => { expect(bilhete({ falta: 'Faltam 2 PE' })).not.toContain('disabled') })
  it('o grampo trava a escolhida e a que não dá para pagar, mas não a usada', () => {
    expect([{}, { escolhida: true }, { falta: 'x' }, { escolhida: true, usada: true }].map(p => bilhete(p).includes('dv-bilhete-grampo'))).toEqual([false, true, true, false])
  })
})

describe('mão', () => {
  it('abre o leque dos dois lados do meio', () => {
    expect(leque(0, 1)).toEqual({ giro: 0, desce: 0 })
    expect(leque(0, 4).giro).toBe(-leque(3, 4).giro)
  })
  it('as setas param nas pontas', () => {
    expect([vizinha('ArrowLeft', 0, 4), vizinha('ArrowRight', 3, 4), vizinha('End', 0, 4), vizinha('a', 1, 4)]).toEqual([0, 3, 3, null])
  })
  it('é uma parada só do Tab, e nunca em carta não conhecida', () => {
    const s = renderToStaticMarkup(<MaoDeCartas motivo={M} aoEscolher={nada} cartas={[
      { id: 'a', nome: 'A', naipe: 'paus', custo: 1, conhecida: false }, { id: 'b', nome: 'B', naipe: 'copas', custo: 1 }, { id: 'c', nome: 'C', naipe: 'ouros', custo: 2 },
    ]} />)
    expect(s.match(/tabindex="0"/gi)).toHaveLength(1)
    expect(s).toMatch(/<button[^>]*tabindex="0"[^>]*aria-label="B, 1 PE, Copas"/i)
  })
  it('a usada mostra o verso e avisa', () => {
    const s = renderToStaticMarkup(<Carta nome="Erosão" naipe="paus" custo={1} motivo={M} usada />)
    expect(s).toContain('Erosão, 1 PE, Paus, usada')
    expect(s).toContain('dv-carta-verso')
  })
  it('os fios voltam ao mesmo desenho', () => { expect(fios(0)).toEqual(fios(0)); expect(fios(1)).not.toEqual(fios(0)) })
})

describe('ficha', () => {
  const ficha: PropsFichaDeConjuracao = { nome: 'Absorver', dt: 12, parcelas: [{ nome: 'Técnica', valor: 2 }], total: 2, desfecho: 'sucesso', aoMudarDesfecho: nada, pe: { antes: 5, depois: 3 }, aoRolar: nada, aoConjurar: nada, aoVoltar: nada }
  const html = (p: Partial<PropsFichaDeConjuracao>) => renderToStaticMarkup(<FichaDeConjuracao {...ficha} {...p} />)
  it('desce o cursor conforme a etapa', () => {
    const e = { laudo: false, falta: false, carimbo: false, cartas: 0 }
    expect([e, { ...e, cartas: 1 }, { ...e, cartas: 1, carimbo: true }, { ...e, carimbo: true, falta: true }, { ...e, falta: true, laudo: true }].map(etapaDe)).toEqual([0, 1, 2, 3, 1])
  })
  it('sem PE desliga só o botão de conjurar e anuncia o motivo', () => {
    const s = html({ falta: 'Faltam 2 PE' })
    expect(s.match(/ disabled=""/g)).toHaveLength(1)
    expect(s).toMatch(/role="status">Faltam 2 PE</)
  })
  it('com `principal="rolar"` o botão grande rola, e conjurar sem rolar é a segunda ação', () => {
    const s = html({ principal: 'rolar' })
    expect(s).toMatch(/dv-ficha-acao-tampa.*Rolar Conjuração/)
    expect(s).toMatch(/dv-ligacao-texto">Conjurar sem rolar/)
    expect(s).not.toContain('Conjurar por')
    expect(html({ principal: 'rolar', falta: 'Faltam 2 PE' }).match(/ disabled=""/g)).toHaveLength(2)
  })
  it('anuncia o laudo inteiro', () => {
    const laudo = { id: 1, nome: 'Determinação', dados: [{ faces: 20, valor: 15, conta: true }, { faces: 4, valor: 1, conta: false }] as const, ajuste: -2, total: 13, veredito: 'Passou na DT 12' }
    expect(descreverLaudo(laudo)).toBe('Determinação: total 13. contam 15 no d20. não contam 1 no d4. ajuste −2. Passou na DT 12')
    expect(html({ laudo })).toContain('Voltar à conjuração')
  })
})
