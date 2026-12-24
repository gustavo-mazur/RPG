import { describe, expect, it } from 'vitest'
import { descreverLugar, textoDasMaos } from './texto'

const lugar = { id: 'a', tipo: 'arma', rotulo: 'Arma' } as const

describe('suporte do equipado', () => {
  it('descreve o lugar vazio e o desligado', () => {
    expect(descreverLugar(lugar)).toBe('Arma: vazio, escolher equipamento')
    expect(descreverLugar({ ...lugar, desligado: 'Mãos ocupadas' })).toBe('Arma: vazio, Mãos ocupadas')
  })
  it('descreve o que está em uso, com a falta de proficiência', () => {
    expect(descreverLugar({ ...lugar, item: { id: 'm', nome: 'Machadinha', dados: '1d6 + 2 cortante', semProficiencia: true } }))
      .toBe('Arma: Machadinha, 1d6 + 2 cortante, em uso, sem proficiência')
    expect(descreverLugar({ ...lugar, encaixando: true, item: { id: 'm', nome: ' ' } })).toBe('Arma: Sem nome, encaixando')
  })
  it('escreve as mãos', () => expect(textoDasMaos({ ocupadas: 1, total: 2 })).toBe('Mãos ocupadas: 1 de 2'))
})
