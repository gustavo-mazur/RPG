import { abilities, combatSkills, defenseSkills } from '@rpg/catalog';
import { sheetSchema, type Sheet } from '@rpg/schemas';
import { calculate } from './calculate';
import { castCost } from './actions';

export * from './calculate';
export * from './actions';

export function validateCreation(sheet: Sheet): string[] {
  const parsed = sheetSchema.safeParse(sheet);
  if (!parsed.success) return parsed.error.issues.map(i => i.path.join('.') + ' — ' + i.message);
  const s = parsed.data;
  const errors: string[] = [];
  const result = calculate(s);
  if (!s.name.trim()) errors.push('Informe o nome do personagem.');
  if (result.attributesLeft !== 0) errors.push('Distribua exatamente 5 pontos de atributo.');
  if (result.aspectsLeft !== 0) errors.push('Distribua exatamente 6 pontos de aspecto.');
  if (!result.peAttribute) errors.push('Escolha o atributo de PE entre os empatados.');
  if (!s.overloadAttribute) errors.push('Escolha o atributo de Sobrecarga.');
  if (result.selectedAspects.length !== 3 ||
      s.chosenAspects.some(id => !result.selectedAspects.includes(id)))
    errors.push('Escolha os três maiores aspectos e confira o desempate.');

  const bySource = (source: Sheet['skills'][number]['source']) => s.skills.filter(x => x.source === source);
  const combat = bySource('combat'), defense = bySource('defense');
  if (combat.length !== 1 || !combatSkills.includes(combat[0].id))
    errors.push('Escolha uma perícia obrigatória de Combate.');
  if (defense.length !== 1 || !defenseSkills.includes(defense[0].id))
    errors.push('Escolha uma perícia obrigatória de Defesa.');
  if (bySource('aspect').length !== 5 || bySource('aspect').some(x => !result.eligibleSkills.includes(x.id)))
    errors.push('Escolha cinco perícias dos três aspectos selecionados.');
  if (bySource('free').length !== s.attributes.cognicao)
    errors.push('Escolha ' + s.attributes.cognicao + ' perícia(s) livre(s) pela Cognição.');
  if (s.skills.filter(x => x.grade === 2).length !== 2) errors.push('Eleve duas perícias ao grau 2.');

  if (s.abilities.length !== 3) errors.push('Escolha três habilidades.');
  for (const [i, entry] of s.abilities.entries()) {
    const ability = abilities.find(x => x.id === entry.id)!;
    if (s.aspects[ability.aspect] < ability.level) errors.push('Aspecto insuficiente para ' + ability.name + '.');
    if (!ability.repeatable && s.abilities.findIndex(x => x.id === entry.id) !== i)
      errors.push(ability.name + ' não permite repetição.');
    if (entry.id === 'primeiro-socorros' &&
        (!s.skills.some(x => x.id === 'medicina') || !s.items.some(x => x.kind === 'kit')))
      errors.push('Primeiro Socorros exige Medicina treinada e kit de primeiros socorros.');
    if (entry.id === 'eficiencia' && !s.cards.some(c => c.known && c.id === entry.target))
      errors.push('Vincule Eficiência a uma carta conhecida.');
    if (entry.id === 'afinidade') {
      const card = s.cards.find(c => c.known && c.id === entry.target);
      if (!card || !s.essence.suits.includes(card.suit))
        errors.push('Vincule Afinidade a uma carta conhecida de um naipe que domina.');
      else if (s.abilities.slice(0, i).some(a => a.id === entry.id && a.target === entry.target))
        errors.push('Escolha uma carta diferente para cada aquisição de Afinidade.');
    }
    if (entry.id === 'despertar-simples' && !s.manifestations.some(m => m.id === entry.target))
      errors.push('Vincule Despertar Simples a uma manifestação.');
  }
  const e = s.essence;
  if (!e.concept.trim() || !e.primaryForm.trim() || !e.primaryEffect.trim())
    errors.push('Complete o conceito, a forma primária e o efeito primário da Essência.');
  if (s.cards.filter(x => x.known).length > result.maxCards)
    errors.push('O número de cartas conhecidas supera o limite.');
  if (s.cards.filter(x => x.carried).length > result.maxCarried)
    errors.push('O número de cartas transportadas supera a Introspecção.');
  for (const card of s.cards) {
    if (!card.name.trim() || !card.suit) errors.push('Informe o nome e o naipe de cada carta.');
    if (card.known && !e.suits.includes(card.suit)) errors.push('Naipe desconhecido em ' + card.name + '.');
  }
  for (const tech of s.manifestations) {
    if (!tech.name.trim()) errors.push('Dê um nome à manifestação.');
    if (!e.forms.includes(tech.form) || tech.effects.some(id => !e.effects.includes(id)))
      errors.push('Confira formas e efeitos conhecidos para ' + tech.name + '.');
    for (const error of castCost(s, tech).errors) errors.push(tech.name + ' — ' + error);
  }
  for (const kind of ['armor', 'shield']) {
    if (s.items.filter(x => x.kind === kind && x.equipped).length > 1)
      errors.push('Equipe no máximo uma armadura e um escudo.');
  }
  if ([...s.implants, ...s.items].some(x => !x.name.trim())) errors.push('Nomeie cada item e implante.');
  if (s.adjustments.some(x => !x.reason.trim() || !x.target.trim()))
    errors.push('Todo ajuste precisa de alvo e motivo.');
  return [...new Set(errors)];
}

export function startGame(s: Sheet): Sheet {
  const errors = validateCreation(s);
  if (errors.length) throw new Error(errors.join(' '));
  const { peAttribute, selectedAspects, maxPv, maxPe } = calculate(s);
  return {
    ...s, peAttribute, chosenAspects: selectedAspects,
    pv: maxPv, pe: maxPe, overload: 0, round: 1,
  };
}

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
