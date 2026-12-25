import { abilities, aspects, combatSkills, defenseSkills, skills } from '@rpg/catalog';
import type { Sheet } from '@rpg/schemas';
import { aspectLimit, attributeValues, calculate } from './calculate';

// Painéis editáveis com a ficha em jogo. O nome da seção é o que aparece no histórico.
export const sectionNames = {
  attributes: 'Atributos editados', aspects: 'Aspectos editados',
  skills: 'Perícias editadas', abilities: 'Habilidades editadas',
  character: 'Personagem editado',
} as const;
// `Section` é um painel. `character` é a aba Personagem: os quatro painéis salvos de uma vez.
export type SavedSection = keyof typeof sectionNames;
export type Section = Exclude<SavedSection, 'character'>;
export const sectionIds = Object.keys(sectionNames) as SavedSection[];

const panelFields: Record<Section, (keyof Sheet)[]> = {
  attributes: ['attributes', 'overloadAttribute'],
  aspects: ['aspects', 'chosenAspects'],
  skills: ['skills', 'chosenAspects'],
  abilities: ['abilities'],
};
const panels = Object.keys(panelFields) as Section[];
const sectionFields: Record<SavedSection, (keyof Sheet)[]> = {
  ...panelFields, character: [...new Set(Object.values(panelFields).flat())],
};
const pick = (sheet: Sheet, section: SavedSection) =>
  Object.fromEntries(sectionFields[section].map(key => [key, sheet[key]])) as Partial<Sheet>;

// O dano sofrido e os PE gastos continuam valendo sobre o novo máximo.
export const remaining = (max: number, oldMax: number, now: number) =>
  Math.max(0, max - Math.max(0, oldMax - now));

/** Ficha em jogo com os campos de uma seção trocados pelos de `next`. O resto continua como em `previous`. */
export function applySection(previous: Sheet, section: SavedSection, next: Sheet): Sheet {
  const sheet: Sheet = { ...previous, ...pick(next, section) };
  sheet.attributes = attributeValues(sheet);
  const before = calculate(previous), after = calculate(sheet);
  const keep = (max: number, oldMax: number, now: number) => max === oldMax ? now : remaining(max, oldMax, now);
  return { ...sheet, pv: keep(after.maxPv, before.maxPv, previous.pv), pe: keep(after.maxPe, before.maxPe, previous.pe) };
}

// Quanto cada limite do próprio painel está estourado. Vagas em aberto não entram.
function excess(s: Sheet, section: Section) {
  const found = new Map<string, { amount: number; message: string }>();
  const over = (key: string, amount: number, message: string) => {
    if (amount > 0) found.set(key, { amount: (found.get(key)?.amount ?? 0) + amount, message });
  };
  const c = calculate(s);
  if (section === 'attributes')
    over('pontos', -c.attributesLeft, 'Há pontos de atributo a mais que os disponíveis.');
  if (section === 'aspects') {
    over('pontos', -c.aspectsLeft, 'Há pontos de aspecto a mais que os disponíveis.');
    for (const a of aspects)
      over(a.id, s.aspects[a.id] - aspectLimit, a.name + ' passa do máximo de ' + aspectLimit + ' pontos.');
  }
  if (section === 'skills') {
    const count = (source: string) => s.skills.filter(x => x.source === source).length;
    over('combat', count('combat') - 1, 'Há mais de uma perícia na vaga de Combate.');
    over('defense', count('defense') - 1, 'Há mais de uma perícia na vaga de Defesa.');
    over('aspect', count('aspect') - 5, 'Há perícias a mais que as vagas de aspecto.');
    over('free', count('free') - s.attributes.cognicao, 'Há perícias livres a mais que as vagas pela Cognição.');
    over('grade', s.skills.filter(x => x.grade === 2).length - 2, 'Só duas perícias começam em grau 2.');
    const pools: Partial<Record<string, string[]>> = { combat: combatSkills, defense: defenseSkills, aspect: c.eligibleSkills };
    for (const x of s.skills) {
      if (pools[x.source] && !pools[x.source]!.includes(x.id))
        over(x.source + ':' + x.id, 1, skills.find(v => v.id === x.id)!.name + ' não cabe nesta vaga.');
    }
    for (const id of s.chosenAspects) {
      if (!c.requiredAspects.includes(id) && !c.optionalAspects.includes(id))
        over('escolha:' + id, 1, 'Confira os aspectos de treinamento.');
    }
  }
  if (section === 'abilities') {
    over('vagas', s.abilities.length - 3, 'Escolha no máximo três habilidades.');
    for (const [i, entry] of s.abilities.entries()) {
      const ability = abilities.find(x => x.id === entry.id)!;
      if (s.aspects[ability.aspect] < ability.level)
        over('nivel:' + entry.id, 1, 'Aspecto insuficiente para ' + ability.name + '.');
      const earlier = s.abilities.slice(0, i).filter(a => a.id === entry.id);
      if (!ability.repeatable && earlier.length)
        over('repetida:' + entry.id, 1, ability.name + ' não permite repetição.');
      if (entry.id === 'afinidade' && entry.target && earlier.some(a => a.target === entry.target))
        over('afinidade', 1, 'Escolha uma carta diferente para cada aquisição de Afinidade.');
    }
  }
  return found;
}

/**
 * Motivos que impedem gravar a edição de um painel. Um excesso que já existia (causado por outro painel
 * ou por uma regra antiga) não bloqueia enquanto não piorar, para poder ser corrigido aos poucos.
 * Na aba inteira, cada painel é conferido sobre os outros já editados. Assim ela aceita e recusa o mesmo
 * que os painéis salvos um a um: o que um painel quebra em outro vira pendência.
 */
export function sectionErrors(previous: Sheet, next: Sheet, section: SavedSection): string[] {
  if (section === 'character')
    return panels.flatMap(panel => sectionErrors({ ...next, ...pick(previous, panel) }, next, panel));
  const before = excess(previous, section);
  return [...excess(next, section)]
    .filter(([key, { amount }]) => amount > (before.get(key)?.amount ?? 0))
    .map(([, { message }]) => message);
}
