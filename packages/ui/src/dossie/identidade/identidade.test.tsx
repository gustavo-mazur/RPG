import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Atributo } from './Atributo'
import { Cracha } from './Cracha'
import { marcas, parte, passoDaEscala } from './escala'
import { MAXIMO_FUSIVEIS, MedidorPE } from './MedidorPE'
import { MedidorPV } from './MedidorPV'
import { MedidorSobrecarga } from './MedidorSobrecarga'
import { tamanhoDoNome } from './nome'

const html = renderToStaticMarkup
const texto = (s: string) => s.replace(/<[^>]+>/g, '')
const conta = (s: string, t: string) => s.split(t).length - 1

describe('escala', () => {
  it('a parte cheia fica entre 0 e 1, mesmo com máximo 0', () => {
    expect([parte(9, 18), parte(-3, 10), parte(12, 10), parte(2, 0)]).toEqual([.5, 0, 1, 0])
  })
  it('as marcas ficam mais espaçadas quando o máximo cresce', () => {
    expect([17, 21, 71, 140, 500].map(m => passoDaEscala(m, 20))).toEqual([1, 2, 5, 10, 50])
    expect(marcas(71, 20)).toHaveLength(14)
    expect([marcas(1, 20), marcas(0, 20)]).toEqual([[], []])
  })
})

describe('medidores', () => {
  it('dizem valor e máximo em um único texto anunciado', () => {
    const s = html(<MedidorPV valor={3} maximo={17} baixo />)
    expect(conta(s, 'role="status"')).toBe(1)
    expect(texto(s)).toBe('PV 3 de 17, baixo')
  })
  it('só mostram botões quando há ação, e desligam no limite da tela', () => {
    expect(html(<MedidorPV valor={3} maximo={17} />)).not.toContain('<button')
    const s = html(<MedidorPE valor={6} maximo={6} aoDiminuir={() => {}} aoAumentar={() => {}} podeAumentar={false} />)
    expect(s).toMatch(/disabled="" aria-label="Aumentar PE"/)
    expect(s).not.toMatch(/disabled="" aria-label="Diminuir PE"/)
  })
  it('PV: a trinca do zero vence a do baixo', () => {
    expect(texto(html(<MedidorPV valor={0} maximo={17} baixo />))).toBe('PV 0 de 17')
  })
  it('PE: um fusível por ponto até o limite; depois, um só comprido', () => {
    const s = html(<MedidorPE valor={2} maximo={6} />)
    expect([conta(s, 'class="dv-fusivel"'), conta(s, 'data-queimado')]).toEqual([6, 4])
    expect(conta(html(<MedidorPE valor={20} maximo={MAXIMO_FUSIVEIS + 1} />), 'class="dv-fusivel"')).toBe(1)
  })
  it('Sobrecarga: rasga só acima do limite e diz o excesso', () => {
    expect(html(<MedidorSobrecarga valor={3} maximo={3} />)).not.toContain('dv-rasgo')
    const s = html(<MedidorSobrecarga valor={4} maximo={3} />)
    expect(texto(s)).toBe('Sobrecarga 4 de 3, 1 acima do limite+1')
  })
  it('Sobrecarga: com limite 0, tampa fechada ou fita rasgada', () => {
    expect(html(<MedidorSobrecarga valor={0} maximo={0} />)).toContain('dv-tampa-limite')
    expect(html(<MedidorSobrecarga valor={2} maximo={0} />)).toContain('+2')
  })
})

describe('crachá e atributo', () => {
  it('o nome diminui conforme cresce', () => {
    expect(['Ana Sá', 'Nivaldo Epaminondas', 'Maximiliana Vasconcelos de Albuquerque', 'Wolfeschlegelsteinhausenbergerdorff'].map(n => tamanhoDoNome(n, 190)))
      .toEqual(['grande', 'grande', 'pequeno', 'minimo'])
  })
  it('sem foto, só convida a escolher quando há ação', () => {
    expect(html(<Cracha nome="Ana" nivel={1} />)).toContain('Sem foto')
    expect(html(<Cracha nome="" nivel={1} aoEscolherFoto={() => {}} />)).toContain('Escolher foto')
    expect(html(<Cracha nome="  " nivel={1} />)).toContain('Sem nome')
  })
  it('atributo é botão só com ação, e diz o dado', () => {
    expect(html(<Atributo atributo="forca" valor={2} dado={4} aoEscolher={() => {}} />)).toContain('aria-label="Força 2, dado d4"')
    const s = html(<Atributo atributo="destreza" valor={1} dado={null} />)
    expect(s).not.toContain('<button')
    expect(s).toContain('Destreza 1, sem dado')
  })
})
