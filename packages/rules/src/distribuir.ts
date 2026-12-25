import type { Sheet } from '@rpg/schemas';
import { aspectChoices, aspectLimit, attributeValues, calculate } from './calculate';

/** P. 6: máximo de um atributo na criação. */
export const attributeLimit = 3;

/** Muda um atributo e recalcula o Ser, que é derivado e não recebe pontos. */
export const setAttribute = (s: Sheet, id: string, value: number): Pick<Sheet, 'attributes'> =>
  ({ attributes: attributeValues({ attributes: { ...s.attributes, [id]: value } }) });

/** Muda um aspecto e refaz os três de treinamento (Q12), mantendo os desempates que ainda valem. */
export function setAspect(s: Sheet, id: string, value: number): Pick<Sheet, 'aspects' | 'chosenAspects'> {
  const aspects = { ...s.aspects, [id]: value };
  const { requiredAspects: required, optionalAspects: tied } = aspectChoices({ ...s, aspects });
  const kept = s.chosenAspects.filter(a => tied.includes(a) && !required.includes(a));
  return { aspects, chosenAspects: [...required, ...kept].slice(0, 3) };
}

/** Até onde cada valor pode subir com os pontos que restam. */
export const attributeCeiling = (s: Sheet, id: string) => {
  const c = calculate(s);
  return Math.min(attributeLimit, c.attributes[id] + c.attributesLeft);
};
export const aspectCeiling = (s: Sheet, id: string) => Math.min(aspectLimit, s.aspects[id] + calculate(s).aspectsLeft);

/** Aspectos de treinamento: os fixos, os empatados na última vaga e os que valem agora. */
export function trainingAspects(s: Sheet) {
  const { requiredAspects, optionalAspects } = aspectChoices(s);
  const selected = [...new Set([...requiredAspects, ...s.chosenAspects.filter(id => optionalAspects.includes(id))])];
  return {
    fixed: requiredAspects, tied: optionalAspects, selected, open: Math.max(0, 3 - selected.length),
    /** Só os empatados mudam, e só entram enquanto houver vaga. */
    canToggle: (id: string) => optionalAspects.includes(id) && !requiredAspects.includes(id) &&
      (selected.includes(id) || selected.length !== 3),
  };
}
