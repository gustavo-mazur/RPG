import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, Headers,
  NotFoundException, Param, Patch, Post, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { EntityManager, Not } from 'typeorm';
import { z } from 'zod';
import {
  advanceRound, applySection, calculate, castCost, castSpend, emptySheet, sectionErrors, sectionIds, sectionNames,
  startGame, validateCreation, type Section,
} from '@rpg/rules';
import { sheetSchema, type Sheet } from '@rpg/schemas';
import { owned } from './access';
import { Database } from './db';
import { Character, CharacterView, Operation, Share } from './entities';
import { copyProfile, portraitFile, portraitVersions, profileOf } from './profiles';
import { Account, digest, parse, profile, secret, SignedIn } from './security';

type Owner = ReturnType<typeof profile>;
const operation = z.strictObject({ revision: z.int().nonnegative(), operationId: z.string().uuid() });
const edit = operation.extend({ sheet: sheetSchema });
const cast = z.strictObject({
  id: z.string().min(1).max(240), cardIds: z.array(z.string().max(240)).max(500),
  awaken: z.boolean(), interrupted: z.boolean(),
});
const gameAction = edit.extend({
  action: z.string().trim().min(1).max(2000), cast: cast.optional(),
  // Edição de um painel da ficha em jogo. Só os campos da seção podem mudar.
  section: z.enum(sectionIds as [Section, ...Section[]]).optional(),
}).refine(data => !(data.section && data.cast), 'Conjurar e editar um painel são ações separadas.');
type Mutation =
  | { kind: 'edit'; data: z.infer<typeof edit> }
  | { kind: 'action'; data: z.infer<typeof gameAction> }
  | { kind: 'cancel'; data: z.infer<typeof operation> }
  | { kind: 'complete'; data: z.infer<typeof operation> }
  | { kind: 'undo'; data: z.infer<typeof operation>; actionId: string };

// Lista explícita de campos. A leitura pública nunca inclui dados da conta ou credenciais.
export function view({ id, version, revision, active, sheet, updatedAt }: Character): CharacterView {
  return { id, name: sheet.name, version, revision, active, sheet, updatedAt };
}

function validateCast(previous: Sheet, sheet: Sheet, info: z.infer<typeof cast>) {
  const technique = previous.manifestations.find(t => t.id === info.id);
  if (!technique) throw new BadRequestException('Manifestação não encontrada.');
  const cost = castCost(previous, technique, info.cardIds, info.awaken);
  if (cost.errors.length || cost.total === null) {
    throw new BadRequestException(cost.errors[0] || 'Defina os custos desta manifestação.');
  }
  if (cost.total > previous.pe) throw new BadRequestException('PE insuficientes para conjurar.');
  const paid = castSpend(cost.total, info.interrupted);
  const expected = { ...previous, pe: previous.pe - paid, overload: previous.overload + cost.overload };
  if (!isDeepStrictEqual(expected, sheet)) {
    throw new BadRequestException('O resultado não corresponde ao custo da manifestação.');
  }
}

// O resultado enviado precisa ser exatamente o que as regras produzem com os campos daquela seção.
function validateSection(previous: Sheet, sheet: Sheet, section: Section) {
  if (!isDeepStrictEqual(applySection(previous, section, sheet), sheet)) {
    throw new BadRequestException('A edição do painel não corresponde ao recálculo da ficha.');
  }
  const issues = sectionErrors(previous, sheet, section);
  if (issues.length) throw new BadRequestException({ message: issues[0], issues });
}

function validateBalances(previous: Sheet, next: Sheet, editing: boolean) {
  const creation = ['level', 'attributes', 'aspects', 'peAttribute', 'overloadAttribute',
    'chosenAspects', 'skills', 'abilities'] as const;
  if (creation.some(key => !isDeepStrictEqual(previous[key], next[key]))) {
    throw new BadRequestException('As escolhas iniciais estão bloqueadas após a criação.');
  }
  if (editing && (['pv', 'pe', 'overload', 'money', 'round'] as const).some(k => previous[k] !== next[k])) {
    throw new BadRequestException('Registre a alteração de recursos como ação.');
  }
  if (next.round !== previous.round && !isDeepStrictEqual(advanceRound(previous), next)) {
    throw new BadRequestException('Avance uma rodada por vez e atualize as condições em vigor.');
  }
  // O esquema rejeita valores negativos. Preservar o saldo ao diminuir o máximo por edição.
  const { maxPv, maxPe } = calculate(next);
  if (next.pv > Math.max(previous.pv, maxPv) || next.pe > Math.max(previous.pe, maxPe)) {
    throw new BadRequestException('A recuperação ultrapassa o máximo de PV ou PE.');
  }
}

// Compatibilidade: fichas que ficaram reabertas pela antiga edição nas etapas de criação. A última
// operação registrada, fora as edições, é a reabertura, e ela ainda pode ser concluída ou cancelada.
async function reopening(em: EntityManager, characterId: string) {
  const [last] = await em.find(Operation, {
    where: { characterId, kind: Not('edit') }, order: { revision: 'DESC' }, take: 1,
  });
  return last?.kind === 'reopen' ? last.before : null;
}

async function mutate(em: EntityManager, owner: string, id: string, change: Mutation) {
  const current = await owned(em, owner, id);
  const { operationId, revision } = change.data;
  const key = { characterId: id, id: operationId };
  const fingerprint = digest(JSON.stringify(change));
  const replay = await em.findOneBy(Operation, key);
  if (replay) {
    if (replay.digest !== fingerprint) throw new ConflictException('Esta operação já foi usada com outros dados.');
    return replay.result;
  }
  if (current.revision !== revision) {
    throw new ConflictException('A ficha mudou em outra sessão. Confira a versão mais recente.');
  }

  let action: string;
  let sheet: Sheet;
  let undoes: string | null = null;
  let active = current.active || change.kind === 'complete';
  if (change.kind === 'complete') {
    if (current.active) throw new ConflictException('A criação já foi concluída.');
    const issues = validateCreation(current.sheet);
    if (issues.length) throw new BadRequestException({ message: issues[0], issues });
    const played = await reopening(em, id);
    sheet = parse(sheetSchema, startGame(current.sheet, played ?? undefined));
    action = played ? 'Edição da ficha concluída' : 'Criação concluída';
  } else if (change.kind === 'cancel') {
    const played = current.active ? null : await reopening(em, id);
    if (!played) throw new ConflictException('Não há edição para cancelar.');
    sheet = played;
    active = true;
    action = 'Edição da ficha cancelada';
  } else if (change.kind === 'undo') {
    const target = await em.findOneBy(Operation, {
      characterId: id, id: change.actionId, revision, kind: 'action',
    });
    if (!target?.before) throw new ConflictException('Só a última ação sem alterações posteriores pode ser desfeita.');
    sheet = target.before;
    action = 'Desfeita · ' + target.action;
    undoes = target.id;
  } else {
    sheet = change.data.sheet;
    if (change.kind === 'action') {
      if (!current.active) throw new BadRequestException('Conclua a ficha antes de jogar.');
      const { section } = change.data;
      if (section) {
        validateSection(current.sheet, sheet, section);
        action = sectionNames[section];
      } else {
        validateBalances(current.sheet, sheet, false);
        if (change.data.cast) validateCast(current.sheet, sheet, change.data.cast);
        action = change.data.action;
      }
    } else {
      if (current.active) validateBalances(current.sheet, sheet, true);
      action = 'Ficha editada';
    }
  }

  const updatedAt = new Date().toISOString();
  const next = {
    sheet, revision: revision + 1, updatedAt, active,
  };
  const saved = await em.update(Character, { id, owner, revision }, next);
  if (saved.affected !== 1) throw new ConflictException('A ficha mudou em outra sessão.');
  const result = view({ ...current, ...next });
  await em.insert(Operation, {
    ...key, digest: fingerprint, revision: next.revision, kind: change.kind,
    action, createdAt: updatedAt, undoes, before: change.kind === 'action' ? current.sheet : null, result,
  });
  return result;
}

async function createCharacter(em: EntityManager, owner: string, sheet: Sheet, active = false) {
  const row: Character = {
    id: randomUUID(), owner, sheet, active, updatedAt: new Date().toISOString(),
    revision: 0, version: 'playtest-1',
  };
  await em.insert(Character, row);
  return view(row);
}

@Controller('characters')
@UseGuards(SignedIn)
export class CharactersController {
  constructor(private readonly db: Database) {}

  @Get()
  list(@Account() owner: Owner) {
    return this.db.read(async em => {
      const rows = await em.find(Character, { where: { owner: owner.id }, order: { updatedAt: 'DESC' } });
      const versions = await portraitVersions(em, rows.map(row => row.id));
      return rows.map(row => ({ ...view(row), portrait: versions.get(row.id) ?? null }));
    });
  }

  @Post()
  create(@Account() owner: Owner) {
    return this.db.write(em => createCharacter(em, owner.id, emptySheet()));
  }

  @Get(':id')
  get(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.read(async em => view(await owned(em, owner.id, id)));
  }

  @Post(':id/duplicate')
  duplicate(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async em => {
      const source = await owned(em, owner.id, id);
      const name = 'Cópia de ' + (source.sheet.name || 'Personagem').slice(0, 230);
      const copy = await createCharacter(em, owner.id, { ...source.sheet, name }, source.active);
      await copyProfile(em, id, copy.id);
      return copy;
    });
  }

  @Delete(':id')
  remove(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async em => {
      const deleted = await em.delete(Character, { owner: owner.id, id });
      if (!deleted.affected) throw new NotFoundException('Personagem não encontrado.');
      return { ok: true };
    });
  }

  @Patch(':id')
  save(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const data = parse(edit, body);
    return this.db.write(em => mutate(em, owner.id, id, { kind: 'edit', data }));
  }

  @Post(':id/complete')
  complete(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const data = parse(operation, body);
    return this.db.write(em => mutate(em, owner.id, id, { kind: 'complete', data }));
  }

  @Post(':id/reopen/cancel')
  cancel(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const data = parse(operation, body);
    return this.db.write(em => mutate(em, owner.id, id, { kind: 'cancel', data }));
  }

  @Post(':id/actions')
  action(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const data = parse(gameAction, body);
    return this.db.write(em => mutate(em, owner.id, id, { kind: 'action', data }));
  }

  @Get(':id/actions')
  actions(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.read(async em => {
      const row = await owned(em, owner.id, id);
      const logs = await em.find(Operation, {
        select: { id: true, action: true, createdAt: true, revision: true, kind: true },
        where: { characterId: id, kind: Not('edit') }, order: { revision: 'DESC' },
      });
      return logs.map(({ id, action, createdAt, kind, revision }, i) => ({
        id, action, createdAt, canUndo: kind === 'action' && row.revision === revision,
        editing: i === 0 && kind === 'reopen',
      }));
    });
  }

  @Post(':id/actions/:actionId/undo')
  undo(@Account() owner: Owner, @Param('id') id: string,
       @Param('actionId') actionId: string, @Body() body: unknown) {
    const data = parse(operation, body);
    return this.db.write(em => mutate(em, owner.id, id, { kind: 'undo', actionId, data }));
  }

  @Post(':id/shares')
  share(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async em => {
      await owned(em, owner.id, id);
      const token = secret();
      const shareId = randomUUID();
      await em.insert(Share, {
        id: shareId, digest: digest(token), characterId: id, createdAt: new Date().toISOString(),
      });
      return { id: shareId, token };
    });
  }

  @Get(':id/shares')
  shares(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.read(async em => {
      await owned(em, owner.id, id);
      return em.find(Share, {
        where: { characterId: id }, select: { id: true, createdAt: true }, order: { createdAt: 'DESC' },
      });
    });
  }

  @Delete(':id/shares/:shareId')
  revoke(@Account() owner: Owner, @Param('id') id: string, @Param('shareId') shareId: string) {
    return this.db.write(async em => {
      await owned(em, owner.id, id);
      const revoked = await em.delete(Share, { id: shareId, characterId: id });
      if (!revoked.affected) throw new NotFoundException('Compartilhamento não encontrado.');
      return { ok: true };
    });
  }
}

// A ficha que a credencial do link de leitura abre.
async function linked(em: EntityManager, authorization?: string) {
  const token = authorization?.match(/^Bearer ([\w-]{43})$/)?.[1];
  const share = token && await em.findOneBy(Share, { digest: digest(token) });
  const character = share && await em.findOneBy(Character, { id: share.characterId });
  if (!character) throw new NotFoundException('Link inválido ou revogado.');
  return character;
}

@Controller('shared')
export class SharedController {
  constructor(private readonly db: Database) {}

  @Get('character')
  get(@Headers('authorization') authorization?: string) {
    return this.db.read(async em => {
      const character = await linked(em, authorization);
      return { ...view(character), profile: await profileOf(em, character.id) };
    });
  }

  @Get('portrait/full')
  portrait(@Res({ passthrough: true }) res: Response, @Headers('authorization') authorization?: string) {
    return this.db.read(async em => portraitFile(em, (await linked(em, authorization)).id, 'image', res));
  }
}
