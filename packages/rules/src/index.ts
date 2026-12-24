import { abilities, aspects, combatSkills, defenseSkills } from '@rpg/catalog';
import { sheetSchema, type Sheet } from '@rpg/schemas';
import { aspectLimit, aspectPoints, attributePoints, calculate } from './calculate';
import { castCost } from './actions';
import { remaining, type Section } from './section';

export * from './calculate';
export * from './actions';
export * from './section';

// Onde a pendência se resolve: um painel editável em jogo ou outra parte da ficha. `cards` são os
// limites de cartas, que a mudança de um painel pode estourar.
export type Place = Section | 'identity' | 'essence' | 'cards' | 'items' | 'adjustments' | 'proficiencies' | 'effects';
export type Issue = { place: Place; message: string };

// `playing` é a ficha já em jogo, em que o mestre pode conceder proficiências além das 2 iniciais.
export function creationIssues(sheet: Sheet, playing = false): Issue[] {
  const parsed = sheetSchema.safeParse(sheet);
  if (!parsed.success)
    return parsed.error.issues.map(i => ({ place: 'identity', message: i.path.join('.') + ' — ' + i.message }));
  const s = parsed.data;
  const errors: Issue[] = [];
  const issue = (place: Place, message: string) => errors.push({ place, message });
  const result = calculate(s);
  if (!s.name.trim()) issue('identity', 'Informe o nome do personagem.');
  if (result.attributesLeft !== 0) issue('attributes', 'Distribua exatamente ' + attributePoints + ' pontos de atributo.');
  if (result.aspectsLeft !== 0) issue('aspects', 'Distribua exatamente ' + aspectPoints + ' pontos de aspecto.');
  for (const a of aspects)
    if (s.aspects[a.id] > aspectLimit) issue('aspects', 'Reduza ' + a.name + ' para no máximo ' + aspectLimit + ' pontos.');
  if (!s.overloadAttribute) issue('attributes', 'Escolha o atributo de Sobrecarga.');
  if (result.selectedAspects.length !== 3 ||
      s.chosenAspects.some(id => !result.selectedAspects.includes(id)))
    issue('skills', 'Escolha os três maiores aspectos e confira o desempate.');

  const bySource = (source: Sheet['skills'][number]['source']) => s.skills.filter(x => x.source === source);
  const combat = bySource('combat'), defense = bySource('defense');
  if (combat.length !== 1 || !combatSkills.includes(combat[0].id))
    issue('skills', 'Escolha uma perícia obrigatória de Combate.');
  if (defense.length !== 1 || !defenseSkills.includes(defense[0].id))
    issue('skills', 'Escolha uma perícia obrigatória de Defesa.');
  if (bySource('aspect').length !== 5 || bySource('aspect').some(x => !result.eligibleSkills.includes(x.id)))
    issue('skills', 'Escolha cinco perícias dos três aspectos selecionados.');
  if (bySource('free').length !== s.attributes.cognicao)
    issue('skills', 'Escolha ' + s.attributes.cognicao + ' perícia(s) livre(s) pela Cognição.');
  if (s.skills.filter(x => x.grade === 2).length !== 2) issue('skills', 'Eleve duas perícias ao grau 2.');

  if (s.abilities.length !== 3) issue('abilities', 'Escolha três habilidades.');
  for (const [i, entry] of s.abilities.entries()) {
    const ability = abilities.find(x => x.id === entry.id)!;
    if (s.aspects[ability.aspect] < ability.level) issue('abilities', 'Aspecto insuficiente para ' + ability.name + '.');
    if (!ability.repeatable && s.abilities.findIndex(x => x.id === entry.id) !== i)
      issue('abilities', ability.name + ' não permite repetição.');
    if (entry.id === 'primeiro-socorros' &&
        (!s.skills.some(x => x.id === 'medicina') || !s.items.some(x => x.kind === 'kit')))
      issue('abilities', 'Primeiro Socorros exige Medicina treinada e kit de primeiros socorros.');
    if (entry.id === 'eficiencia' && !s.cards.some(c => c.known && c.id === entry.target))
      issue('abilities', 'Vincule Eficiência a uma carta conhecida.');
    if (entry.id === 'afinidade') {
      const card = s.cards.find(c => c.known && c.id === entry.target);
      if (!card || !s.essence.suits.includes(card.suit))
        issue('abilities', 'Vincule Afinidade a uma carta conhecida de um naipe que domina.');
      else if (s.abilities.slice(0, i).some(a => a.id === entry.id && a.target === entry.target))
        issue('abilities', 'Escolha uma carta diferente para cada aquisição de Afinidade.');
    }
    if (entry.id === 'despertar-simples' && !s.manifestations.some(m => m.id === entry.target))
      issue('abilities', 'Vincule Despertar Simples a uma manifestação.');
  }
  const e = s.essence;
  if (!e.concept.trim() || !e.primaryForm.trim() || !e.primaryEffect.trim())
    issue('essence', 'Complete o conceito, a forma primária e o efeito primário da Essência.');
  if (e.effects.length > result.maxEffects)
    issue('effects', 'O número de efeitos conhecidos supera o limite de ' + result.maxEffects + '.');
  const trained = s.trained?.length ?? 0;
  if (playing ? trained < 2 : trained !== 2)
    issue('proficiencies', 'Escolha ' + (playing ? 'pelo menos' : 'exatamente') + ' 2 proficiências.');
  if (s.cards.filter(x => x.known).length > result.maxCards)
    issue('cards', 'O número de cartas conhecidas supera o limite.');
  if (s.cards.filter(x => x.carried).length > result.maxCarried)
    issue('cards', 'O número de cartas transportadas supera o dobro da Introspecção.');
  for (const card of s.cards) {
    if (!card.name.trim() || !card.suit) issue('essence', 'Informe o nome e o naipe de cada carta.');
    if (card.known && !e.suits.includes(card.suit)) issue('essence', 'Naipe desconhecido em ' + card.name + '.');
  }
  for (const tech of s.manifestations) {
    if (!tech.name.trim()) issue('essence', 'Dê um nome à manifestação.');
    if (!e.forms.includes(tech.form) || tech.effects.some(id => !e.effects.includes(id)))
      issue('essence', 'Confira formas e efeitos conhecidos para ' + tech.name + '.');
    for (const error of castCost(s, tech).errors) issue('essence', tech.name + ' — ' + error);
  }
  for (const kind of ['armor', 'shield']) {
    if (s.items.filter(x => x.kind === kind && x.equipped).length > 1)
      issue('items', 'Equipe no máximo uma armadura e um escudo.');
  }
  if ([...s.implants, ...s.items].some(x => !x.name.trim())) issue('items', 'Nomeie cada item e implante.');
  if (s.adjustments.some(x => !x.reason.trim() || !x.target.trim()))
    issue('adjustments', 'Todo ajuste precisa de alvo e motivo.');
  return errors.filter((x, i) => errors.findIndex(y => y.message === x.message) === i);
}

export const validateCreation = (sheet: Sheet): string[] => creationIssues(sheet).map(i => i.message);

// Ao concluir a edição de uma ficha já jogada, `played` é a ficha de antes da edição: o dano sofrido,
// os PE gastos, a Sobrecarga e a rodada continuam valendo sobre os novos máximos.
export function startGame(s: Sheet, played?: Sheet): Sheet {
  const errors = validateCreation(s);
  if (errors.length) throw new Error(errors.join(' '));
  const { attributes, selectedAspects, maxPv, maxPe } = calculate(s);
  const before = played && calculate(played);
  return {
    ...s, attributes, peAttribute: 'ser', chosenAspects: selectedAspects,
    pv: before ? remaining(maxPv, before.maxPv, played.pv) : maxPv,
    pe: before ? remaining(maxPe, before.maxPe, played.pe) : maxPe,
    overload: played?.overload ?? 0, round: played?.round ?? 1,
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
