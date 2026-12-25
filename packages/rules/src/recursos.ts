import { sheetSchema, type Sheet } from '@rpg/schemas';
import { calculate } from './calculate';

export function applyResources(s: Sheet, delta: Partial<Pick<Sheet, 'pv'|'pe'|'money'|'overload'>>): Sheet {
  const { maxPv, maxPe } = calculate(s);
  const change = (key: 'pv'|'pe', max: number) => {
    const amount = delta[key] ?? 0;
    const value = s[key] + amount;
    // Reduzir o máximo por um efeito não apaga pontos atuais ao tentar recuperar.
    return amount > 0 ? Math.max(s[key], Math.min(max, value)) : Math.max(0, value);
  };
  if (s.pe + (delta.pe ?? 0) < 0) throw new Error('PE insuficientes.');
  const money = delta.money === undefined ? s.money : Math.round((s.money + delta.money) * 100) / 100;
  if (money < 0) throw new Error('Dinheiro insuficiente.');
  return sheetSchema.parse({
    ...s, money, pv: change('pv', maxPv), pe: change('pe', maxPe),
    overload: Math.max(0, s.overload + (delta.overload ?? 0)),
  });
}

export type Resource = 'pv' | 'pe' | 'overload';
/** Prévia de um ajuste manual. Nula quando faltam PE ou o valor passa do limite da ficha. */
export function previewResource(s: Sheet, key: Resource, delta: number): Sheet | null {
  if (key === 'pe' && s.pe + delta < 0 || s[key] + delta > 1_000_000) return null;
  return applyResources(s, { [key]: delta });
}

/** Condição crítica: nenhum Ponto de Vida (p. 17). O livro remete as consequências à mesa. */
export const isCritical = ({ pv }: { pv: number }) => pv <= 0;
