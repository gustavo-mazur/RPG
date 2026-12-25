import { emptySheet, type Attack } from '@rpg/rules'
import type { Manifestation } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import { contaDoDano, danoDaManifestacao, danoDoAtaque, formulaDoDano, origemDoDado, totalDoDano } from './dano'
import { conjuracaoFeita, conjurada, FEITA } from './feita'
import { FORCAR, ultimoUso, usadaEmOutro } from './forcar'

const arma = (damage: string, damageBonus = 2) => ({ id: 'a', name: 'Machadinha', damage, damageBonus, damageType: 'Cortante', critical: '19/x2' }) as unknown as Attack

describe('dano na mesa', () => {
  it('Ataque Poderoso entra como um dado a mais, com o nome dele', () => {
    const d = danoDoAtaque(arma('1d6'), 'pe')!
    expect(formulaDoDano(d)).toBe('2d6 + 2')
    expect([0, 1].map(i => origemDoDado(d, i))).toEqual(['Dano', 'Ataque Poderoso'])
    expect(contaDoDano(d, [4, 6])).toBe('4 + 6 + 2')
    expect(totalDoDano(d, [4, 6])).toBe(12)
    expect(d).toMatchObject({ tipo: 'Cortante', critico: '19/x2' })
  })
  it('sem o poder, só os dados da arma', () => expect(formulaDoDano(danoDoAtaque(arma('1d8'), 'none')!)).toBe('1d8 + 2'))
  it('texto que não é conta não vira dado', () => {
    expect(danoDoAtaque(arma('a definir'), 'none')).toBeNull()
    expect(danoDaManifestacao({ name: 'Eco', damage: 'metade' } as Manifestation)).toBeNull()
  })
})

describe('o que a sessão guarda', () => {
  it('Forçar Limites em outro teste aberto conta para a rodada', () => {
    const espera = { luta: { rolagem: { rerolls: 2 } }, reflexos: { rolagem: { rerolls: 1 } }, [FORCAR]: { round: 1, overload: 2 } }
    expect(usadaEmOutro(espera, 'reflexos')).toBe(true)
    expect(usadaEmOutro(espera, 'luta')).toBe(false)
    expect(ultimoUso(espera)).toEqual({ round: 1, overload: 2 })
  })
  it('a conjuração feita some quando os PE mudam', () => {
    const feita = conjurada({ id: 't', desfecho: 'success', cartas: [], total: 2, antes: 6, depois: 4 })(undefined)
    expect(feita.vez).toBe(1)
    expect(conjuracaoFeita({ [FEITA]: feita }, { ...emptySheet(), pe: 4 })).toEqual(feita)
    expect(conjuracaoFeita({ [FEITA]: feita }, { ...emptySheet(), pe: 6 })).toBeNull()
  })
})
