import { describe, expect, it } from 'vitest'
import { caminho, PARADA, pinos, PLUGUE } from './formas'
import { textoEnvio } from './tipos'

describe('avisos', () => {
  it('escreve a quantidade no singular e no plural', () => {
    expect(textoEnvio('pendente', 1)).toBe('1 alteração pendente')
    expect(textoEnvio('pendente', 128)).toBe('128 alterações pendentes')
    expect(textoEnvio('falhou', 3)).toBe('Não salvou')
  })
  it('esconde os pinos só quando o plugue está encaixado', () => {
    expect(pinos(PLUGUE.sem)).toBe(1)
    expect(pinos(PLUGUE.reconectando)).toBe(1)
    expect(pinos(PLUGUE.conectado)).toBe(0)
  })
  it('leva a ponta do cabo junto do plugue e deixa o fim no aparelho', () => {
    const solto = caminho('largo', 0), posto = caminho('largo', PLUGUE.conectado)
    expect(posto.startsWith(`M${680 + PLUGUE.conectado} 227`)).toBe(true)
    expect(posto.endsWith('1120 252')).toBe(true)
    expect(solto.endsWith('1120 252')).toBe(true)
  })
  it('para a cápsula antes da mesa enquanto há pendência', () => {
    expect(PARADA.pendente).toBeLessThan(PARADA.salvo)
  })
})
