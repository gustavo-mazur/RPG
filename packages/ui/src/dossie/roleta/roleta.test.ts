import { describe, expect, it } from 'vitest'
import { cabeNoDisco, curto, discoDe, giroPara, maisPerto, raioDe, vizinho } from './formas'

describe('roleta', () => {
  it('leva o item escolhido ao ponteiro pelo caminho mais curto', () => {
    expect(giroPara(1, 5)).toBe(-72)
    expect(giroPara(-1, 5)).toBe(0)
    expect(curto(giroPara(0, 8) - giroPara(7, 8))).toBe(-45)
  })

  it('ao soltar, escolhe o conhecido mais perto e nunca uma vaga', () => {
    expect(maisPerto(-70, 5, 5)).toBe(1)
    expect(maisPerto(80, 5, 5)).toBe(4)
    // Cinco lugares, dois conhecidos: a vaga do ponteiro não vale.
    expect(maisPerto(-200, 5, 2)).toBe(1)
    expect(maisPerto(0, 5, 0)).toBe(-1)
  })

  it('anda na lista dando a volta', () => {
    expect([vizinho(0, -1, 3), vizinho(2, 1, 3), vizinho(-1, 1, 3), vizinho(-1, -1, 3)]).toEqual([2, 0, 0, 2])
  })

  it.each([3, 8, 10, 17, 20])('com %i efeitos, os discos não se encostam', n => {
    expect(discoDe('efeito', n)).toBeLessThan(2 * raioDe('efeito', n) * Math.sin(Math.PI / n))
  })

  it('só escreve o nome na ficha quando cabe com 12 px', () => {
    expect(cabeNoDisco(['Proteção', 'Movimentação'], discoDe('efeito', 8))).toBe(true)
    expect(cabeNoDisco(['Proteção', 'Movimentação'], discoDe('efeito', 17))).toBe(false)
  })
})
