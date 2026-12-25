import { z } from 'zod';
import {
  abilities, aspects, attributes, effects, forms, proficiencies, ranges, skills, suits, times,
  type ProficiencyId,
} from '@rpg/catalog';

type Catalog = { id: string }[];
const text = z.string().max(8000);
const label = z.string().max(240);
const id = label.regex(/^[a-zA-Z0-9_-]+$/);
const int = z.int().min(-1_000_000).max(1_000_000);
const count = int.nonnegative();
const cash = z.number().min(0).max(1_000_000_000);
const names = (list: Catalog) => list.map(entry => entry.id);
const choice = (list: Catalog) => z.enum(names(list));
const pending = (list: Catalog) => z.union([choice(list), z.literal('')]);
const target = z.enum(['', 'pv', 'pe', 'defense', 'overload', 'dodge', 'block',
  'movement', 'damage', ...names(skills)] as string[]);
const distinct = (list: Catalog) => z.array(choice(list)).max(list.length)
  .refine(values => new Set(values).size === values.length, 'Opções repetidas.');
const scores = (list: Catalog, min: number) => z.record(choice(list), z.int().min(min).max(3));
const byId = <T extends z.ZodType<{ id: string }>>(schema: T) => z.array(schema).max(500)
  .refine(entries => new Set(entries.map(x => x.id)).size === entries.length, 'Identificador repetido.');

const proficiency = z.enum(proficiencies.map(p => p.id) as [ProficiencyId, ...ProficiencyId[]]);

export const cardSchema = z.strictObject({
  id, name: label, description: text, suit: pending(suits), cost: count.nullable(),
  known: z.boolean(), carried: z.boolean(), reason: text.optional(),
});

export const manifestationSchema = z.strictObject({
  id, name: label, description: text, form: pending(forms),
  effects: z.array(choice(effects)).max(3), time: pending(times), range: pending(ranges),
  resolution: z.enum(['passive', 'direct', 'trajectory']), complex: z.boolean(),
  // `reason` não é mais pedido nem exibido. Continua aceito para abrir fichas salvas com ele.
  subtotal: count.positive().nullable(), reason: text.optional(), damage: label,
});

export const itemSchema = z.strictObject({
  id, name: label, description: text,
  kind: z.enum(['item', 'weapon', 'armor', 'shield', 'kit']),
  prepared: z.boolean(), equipped: z.boolean(), quantity: count.positive(),
  spaces: z.number().min(0).max(10000).nullable(), defense: int.optional(),
  penalty: int.optional(), penaltyTarget: target.optional(), category: label.optional(),
  melee: z.boolean().optional(), skill: pending(skills).optional(), attribute: pending(attributes).optional(),
  damage: label.optional(), critical: label.optional(), damageType: label.optional(), range: label.optional(),
  proficiency: z.union([proficiency, z.literal('')]).optional(),
});

export const implantSchema = z.strictObject({
  id, name: label, description: text, cybernetic: z.boolean(), days: count, installed: z.boolean(),
});

export const conditionSchema = z.strictObject({
  id, name: label, description: text, origin: label, target, value: int,
  duration: z.enum(['round', 'scene', 'manual']), remaining: count,
});

// Rascunhos podem estar incompletos. A conclusão aplica as regras entre campos no motor.
export const sheetSchema = z.strictObject({
  name: label, player: label, motivation: text, rank: label, squad: label, level: z.literal(1),
  attributes: scores(attributes, 1), aspects: scores(aspects, 0),
  // Os PE sempre usam o Ser. O campo só existe para abrir fichas salvas pela regra anterior.
  peAttribute: z.enum(['', 'brio', 'vigor', 'ser'] as string[]),
  overloadAttribute: pending(attributes), chosenAspects: distinct(aspects),
  skills: byId(z.strictObject({
    id: choice(skills), source: z.enum(['combat', 'defense', 'aspect', 'free']),
    grade: z.union([z.literal(1), z.literal(2)]),
  })),
  abilities: z.array(z.strictObject({ id: choice(abilities), target: label.optional() })).max(100),
  essence: z.strictObject({
    concept: label, description: text, primaryForm: label, primaryEffect: label,
    forms: distinct(forms), effects: distinct(effects), suits: distinct(suits),
  }),
  cards: byId(cardSchema), manifestations: byId(manifestationSchema), items: byId(itemSchema),
  implants: byId(implantSchema), conditions: byId(conditionSchema),
  adjustments: z.array(z.strictObject({ target, value: int, reason: text })).max(500),
  // Opcional: fichas salvas antes deste campo continuam válidas.
  defenseModifier: int.optional(),
  capacity: z.number().min(0).max(1_000_000).nullable(),
  // `proficiencies` é o texto livre, hoje "Outras". As categorias marcadas ficam em `trained`.
  proficiencies: z.array(label).max(500),
  trained: z.array(proficiency).max(proficiencies.length)
    .refine(values => new Set(values).size === values.length, 'Opções repetidas.').optional(),
  pv: count, pe: count, overload: count, money: cash, round: count,
});

// Cores e conjuntos de dados. A ordem das cores é a de distribuição a quem ainda não escolheu.
export const diceColors = ['amarelo', 'azul', 'vermelho', 'verde', 'roxo', 'ciano', 'rosa', 'branco'] as const;
export type DiceColor = typeof diceColors[number];
export const diceSets = ['circuito', 'astrolabio'] as const;
export type DiceSet = typeof diceSets[number];

export type Sheet = z.infer<typeof sheetSchema>;
export type Manifestation = z.infer<typeof manifestationSchema>;
export type Card = z.infer<typeof cardSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Condition = z.infer<typeof conditionSchema>;
export type Implant = z.infer<typeof implantSchema>;
