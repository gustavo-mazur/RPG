import { attributes } from '@rpg/catalog';
import type { Sheet } from '@rpg/schemas';
import { calculate, has, type Part } from './calculate';

export type NumberParts = {
  /** O valor que a ficha usa. */
  total: number;
  /** A soma das parcelas. Só difere de `total` quando a soma é negativa e o valor para em zero. */
  sum: number;
  parts: Part[];
};

/** De onde vem um número da ficha: PV, PE, Defesa, Sobrecarga, Esquiva, Bloqueio, deslocamento, dano ou bônus de perícia. */
export function numberParts(s: Sheet, target: string): NumberParts {
  const c = calculate(s);
  const parts = c.parts.filter(p => p.target === target);
  const sum = parts.reduce((n, p) => n + p.value, 0);
  const totals: Partial<Record<string, number>> = { pv: c.maxPv, pe: c.maxPe, movement: c.movement };
  return { total: totals[target] ?? sum, sum, parts };
}

export type Formula = { id: 'pv' | 'pe' | 'defense' | 'overload' | 'ser'; label: string; total: number; text: string };

/** As fórmulas dos valores derivados, com os números da ficha. */
export function formulas(s: Sheet): Formula[] {
  const c = calculate(s), a = s.attributes;
  const stress = attributes.find(x => x.id === s.overloadAttribute)?.name || s.overloadAttribute || 'Atributo a escolher';
  return [
    { id: 'pv', label: 'PV', total: c.maxPv, text: '5 + 4 × Vigor (' + a.vigor + ') · p. 17' },
    { id: 'pe', label: 'PE', total: c.maxPe, text: '2 + 2 × Ser (' + c.attributes.ser + ') · p. 18' },
    { id: 'defense', label: 'Defesa', total: c.defense, text: '10 + Destreza (' + a.destreza + ') + equipamentos + modificador · p. 19' },
    { id: 'overload', label: 'Sobrecarga', total: c.maxOverload, text: stress + ' ' + (has(s, 'limite-expandido') ? '× 2 ' : '') +
      '+ Adaptação (' + s.aspects.adaptacao + ') − implantes · pp. 22–23' },
    { id: 'ser', label: 'Ser', total: c.attributes.ser, text: '(Brio (' + a.brio + ') + Cognição (' + a.cognicao +
      ') + maior atributo físico (' + Math.max(a.forca, a.destreza, a.vigor) + ')) ÷ 3, arredondado para cima' },
  ];
}
