import { describe, expect, it } from 'vitest';
import {
  attackDamage, calculate, confirmRoll, damageTotal, emptySheet, forcedThisRound, manifestationDamage, parseDamage, prepareRoll, rollStart,
} from './index';

describe('dano escrito', () => {
  it.each([
    ['1d6', [6], 0], ['d8', [8], 0], ['2d6 + 3', [6, 6], 3], ['1D10 − 1', [10], -1], ['1d8+1d4+2', [8, 4], 2], [' 1d6+2-1 ', [6], 1],
  ])('lê %s', (texto, dice, bonus) => expect(parseDamage(texto)).toEqual({ dice, bonus }));
  it.each(['', undefined, '4', '1d6 cortante', '1d6/1d8', '1d6x2', '1d3', '0d6', '11d6', '2d6-1d4', 'a definir', '1d6 +', '1d6 2'])(
    'não adivinha %s', texto => expect(parseDamage(texto)).toBeNull());
});

describe('dano da rolagem', () => {
  it('soma o bônus da arma e o dado do mesmo tipo de Ataque Poderoso (p. 28)', () => {
    const arma = { damage: '1d6+1', damageBonus: 2 };
    expect(attackDamage(arma)).toEqual({ dice: [{ faces: 6, source: 'base' }], bonus: 3 });
    for (const forma of ['pe', 'die'] as const) {
      const dano = attackDamage(arma, forma)!;
      expect(dano).toEqual({ dice: [{ faces: 6, source: 'base' }, { faces: 6, source: 'power' }], bonus: 3 });
      expect(damageTotal(dano, [4, 5])).toBe(12);
    }
  });
  it('com dados diferentes, o livro não diz qual dado repetir', () => {
    expect(attackDamage({ damage: '1d8+1d4', damageBonus: 0 })?.dice).toHaveLength(2);
    expect(attackDamage({ damage: '1d8+1d4', damageBonus: 0 }, 'pe')).toBeNull();
  });
  it('o atributo e a condição já vêm no bônus do ataque', () => {
    const s = emptySheet();
    s.attributes.forca = 3;
    s.items = [{ id: 'a', name: 'Machadinha', description: '', kind: 'weapon', prepared: true, equipped: true, quantity: 1, spaces: 1, melee: true, damage: '1d6' }];
    s.conditions = [{ id: 'c', name: 'Fúria', description: '', origin: '', target: 'damage', value: 1, duration: 'round', remaining: 1 }];
    expect(attackDamage(calculate(s).attacks[0])?.bonus).toBe(4);
  });
  it('a manifestação usa só o que está escrito nela', () => {
    expect(manifestationDamage({ damage: '2d6' })).toEqual({ dice: [{ faces: 6, source: 'base' }, { faces: 6, source: 'base' }], bonus: 0 });
    expect(manifestationDamage({ damage: 'o mesmo da arma' })).toBeNull();
  });
  it('recusa valor que não existe no dado', () => {
    expect(() => damageTotal({ dice: [{ faces: 6, source: 'base' }], bonus: 0 }, [7])).toThrow();
    expect(() => damageTotal({ dice: [{ faces: 6, source: 'base' }], bonus: 0 }, [])).toThrow();
  });
});

describe('Forçar Limites, uma vez por rodada (p. 33)', () => {
  const s = { ...emptySheet(), attributes: { ...emptySheet().attributes, forca: 2 }, overloadAttribute: 'forca', abilities: [{ id: 'forcar-limites' }], round: 3 };
  const teste = { id: 'luta' };
  const rolada = (rerolls: number) => {
    const inicio = rollStart('luta', 'forca');
    return { ...inicio, values: [10, 2], rerolls, shape: prepareRoll(s, teste, inicio).shape };
  };
  it('a segunda rerrolagem gasta o uso da rodada, e a primeira não', () => {
    expect(confirmRoll(s, teste, rolada(1)).forced).toBeNull();
    const { sheet, forced } = confirmRoll(s, teste, rolada(2));
    expect(forced).toEqual({ round: 3, overload: 2 });
    expect(prepareRoll(sheet, teste, rolada(0), forced).can.rerollAttribute).toBe(true);
    expect(prepareRoll(sheet, teste, rolada(1), forced).can.rerollAttribute).toBe(false);
    expect(prepareRoll(sheet, teste, rolada(1)).can.rerollAttribute).toBe(true);
  });
  it('volta na rodada seguinte e quando a rolagem é desfeita', () => {
    const { sheet, forced } = confirmRoll(s, teste, rolada(2));
    expect(forcedThisRound(sheet, forced)).toBe(true);
    expect(forcedThisRound({ ...sheet, round: 4 }, forced)).toBe(false);
    expect(forcedThisRound(s, forced)).toBe(false);
  });
});
