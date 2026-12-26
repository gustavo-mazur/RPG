import {
  Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Post,
  Req, UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { randomInt, randomUUID } from 'node:crypto';
import { EntityManager, In } from 'typeorm';
import { z } from 'zod';
import { calculate } from '@rpg/rules';
import { owned, participant, participantAs, readable } from './access';
import { view } from './characters';
import { Database } from './db';
import { Campaign, CampaignCharacter, CampaignDice, CampaignMember, Character, Note, User } from './entities';
import { Joints } from './joint';
import { portraitVersions, profileOf } from './profiles';
import { Rolls } from './rolls';
import { Account, Attempts, parse, profile, SignedIn } from './security';

export type Basic = { id: string; name: string; player: string; portrait: string | null; mine: boolean };
export type Vital = Basic & {
  active: boolean; pv: number; maxPv: number; pe: number; maxPe: number; overload: number; maxOverload: number;
  defense: number; conditions: string[]; memberId: string; // conta de quem joga, como em `members`
};
export type CampaignSummary = { id: string; name: string; role: 'master' | 'player' };
export type CampaignListed = CampaignSummary & { masterName: string; characters: Basic[] };
export type Invite = { id: string; name: string; masterName: string; role: 'master' | 'player' | null };
export type CampaignView =
  | { id: string; name: string; role: 'master'; code: string; members: { id: string; name: string }[]; characters: Vital[] }
  | { id: string; name: string; role: 'player'; masterName: string; characters: Basic[] };
type Owner = ReturnType<typeof profile>;

const named = z.strictObject({ name: z.string().trim().min(1).max(80) });
const invited = z.strictObject({ code: z.string().max(40) });
const brought = z.strictObject({ characterId: z.string().max(100) });

// Sem 0, 1, I, L e O, que se confundem quando o código é ditado.
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const newCode = () => Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join('');

async function invitation(em: EntityManager, typed: string) {
  const campaign = await em.findOneBy(Campaign, { code: typed.replace(/[\s-]/g, '').toUpperCase() });
  if (!campaign) throw new NotFoundException('Convite inválido ou trocado pelo mestre.');
  return campaign;
}

const summary = ({ id, name }: Campaign, role: 'master' | 'player'): CampaignSummary => ({ id, name, role });

async function userNames(em: EntityManager, ids: string[]) {
  const users = await em.find(User, { where: { id: In(ids) }, select: { id: true, name: true } });
  return new Map(users.map(user => [user.id, user.name]));
}

function numbers({ active, sheet }: Character) {
  const { maxPv, maxPe, maxOverload, defense } = calculate(sheet);
  return {
    active, pv: sheet.pv, maxPv, pe: sheet.pe, maxPe, overload: sheet.overload, maxOverload, defense,
    conditions: sheet.conditions.filter(c => c.duration === 'manual' || c.remaining > 0).map(c => c.name),
  };
}

// Fichas levadas às campanhas, na ordem de chegada, com o que qualquer participante pode ver.
async function broughtTo(em: EntityManager, userId: string, campaignIds: string[]) {
  const entries = await em.find(CampaignCharacter, {
    where: { campaignId: In(campaignIds) }, order: { joinedAt: 'ASC', characterId: 'ASC' },
  });
  const ids = entries.map(entry => entry.characterId);
  const rows = new Map((await em.findBy(Character, { id: In(ids) })).map(row => [row.id, row]));
  const names = await userNames(em, [...new Set([...rows.values()].map(row => row.owner))]);
  const versions = await portraitVersions(em, ids);
  return entries.map(({ campaignId, characterId }) => {
    const row = rows.get(characterId)!;
    const basic: Basic = {
      id: row.id, name: row.sheet.name, player: row.sheet.player || names.get(row.owner) || '',
      portrait: versions.get(row.id) ?? null, mine: row.owner === userId,
    };
    return { campaignId, row, basic };
  });
}

// Número fixo de consultas, quantas forem as fichas: o painel é atualizado a cada 30 segundos.
async function campaignView(em: EntityManager, userId: string, id: string): Promise<CampaignView> {
  const { campaign, role } = await participant(em, userId, id);
  const cards = await broughtTo(em, userId, [id]);
  const members = await em.find(CampaignMember, {
    where: { campaignId: id }, order: { joinedAt: 'ASC', userId: 'ASC' },
  });
  const names = await userNames(em, [campaign.masterId, ...members.map(member => member.userId)]);

  if (role === 'player') {
    return {
      id, name: campaign.name, role, masterName: names.get(campaign.masterId)!, characters: cards.map(card => card.basic),
    };
  }
  return {
    id, name: campaign.name, role, code: campaign.code,
    members: members.map(({ userId }) => ({ id: userId, name: names.get(userId)! })),
    characters: cards.map(({ row, basic }) => ({ ...basic, ...numbers(row), memberId: row.owner })),
  };
}

// As notas do mestre ficam, sem o vínculo com quem saiu. A revisão não muda: a nota aberta continua salvando.
async function unlink(em: EntityManager, campaignId: string, characterIds: string[]) {
  await em.update(Note, { campaignId, aboutId: In(characterIds) }, { aboutId: null });
}

// Saída de um jogador: as fichas dele deixam a campanha e continuam na conta.
async function withdraw(em: EntityManager, campaignId: string, userId: string) {
  const own = await em.find(Character, { where: { owner: userId }, select: { id: true } });
  const ids = own.map(row => row.id);
  await em.delete(CampaignCharacter, { campaignId, characterId: In(ids) });
  await unlink(em, campaignId, ids);
  await em.delete(CampaignDice, { campaignId, userId });
  await em.delete(CampaignMember, { campaignId, userId });
}

async function changeCode(em: EntityManager, id: string) {
  const code = newCode();
  await em.update(Campaign, { id }, { code });
  return { code };
}

@Controller('campaigns')
@UseGuards(SignedIn)
export class CampaignsController {
  constructor(
    private readonly db: Database, private readonly attempts: Attempts, private readonly rolls: Rolls,
    private readonly joints: Joints,
  ) {}

  @Get()
  list(@Account() owner: Owner) {
    return this.db.read(async em => {
      const joined = await em.findBy(CampaignMember, { userId: owner.id });
      const rows = await em.find(Campaign, {
        where: [{ masterId: owner.id }, { id: In(joined.map(member => member.campaignId)) }],
        order: { createdAt: 'ASC', id: 'ASC' },
      });
      const names = await userNames(em, rows.map(row => row.masterId));
      const cards = await broughtTo(em, owner.id, rows.map(row => row.id));
      return rows.map((row): CampaignListed => ({
        ...summary(row, row.masterId === owner.id ? 'master' : 'player'), masterName: names.get(row.masterId)!,
        characters: cards.filter(card => card.campaignId === row.id).map(card => card.basic),
      }));
    });
  }

  @Post()
  create(@Account() owner: Owner, @Body() body: unknown) {
    const { name } = parse(named, body);
    return this.db.write(async em => {
      const campaign = { id: randomUUID(), name, masterId: owner.id, code: newCode(), createdAt: new Date().toISOString() };
      await em.insert(Campaign, campaign);
      return summary(campaign, 'master');
    });
  }

  // As rotas de convite vêm antes das rotas com :id.
  @Get('invites/:code')
  invite(@Account() owner: Owner, @Param('code') code: string, @Req() req: Request) {
    this.attempts.check(req, 'convite', owner.id, 20);
    return this.db.read(async (em): Promise<Invite> => {
      const { id, name, masterId } = await invitation(em, code);
      // `role` nulo: a conta ainda não participa.
      const role = masterId === owner.id ? 'master'
        : await em.existsBy(CampaignMember, { campaignId: id, userId: owner.id }) ? 'player' : null;
      return { id, name, masterName: (await userNames(em, [masterId])).get(masterId)!, role };
    });
  }

  @Post('join')
  @HttpCode(200)
  join(@Account() owner: Owner, @Body() body: unknown, @Req() req: Request) {
    this.attempts.check(req, 'convite', owner.id, 20);
    const { code } = parse(invited, body);
    return this.db.write(async em => {
      const campaign = await invitation(em, code);
      if (campaign.masterId === owner.id) throw new ConflictException('Você é o mestre desta campanha.');
      const key = { campaignId: campaign.id, userId: owner.id };
      if (!await em.existsBy(CampaignMember, key)) {
        await em.insert(CampaignMember, { ...key, joinedAt: new Date().toISOString() });
      }
      return summary(campaign, 'player');
    });
  }

  @Get(':id')
  get(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.read(em => campaignView(em, owner.id, id));
  }

  @Patch(':id')
  rename(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { name } = parse(named, body);
    return this.db.write(async em => {
      const campaign = await participantAs(em, owner.id, id, 'master');
      await em.update(Campaign, { id }, { name });
      return summary({ ...campaign, name }, 'master');
    });
  }

  @Delete(':id')
  async remove(@Account() owner: Owner, @Param('id') id: string) {
    await this.db.write(async em => {
      await participantAs(em, owner.id, id, 'master');
      await em.delete(Campaign, { id });
    });
    this.joints.forget(id);
    this.rolls.forget(id);
    return { ok: true };
  }

  @Post(':id/code')
  @HttpCode(200)
  code(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async em => {
      await participantAs(em, owner.id, id, 'master');
      return changeCode(em, id);
    });
  }

  // Na mesma transação: sai o jogador, saem as fichas dele e o convite muda.
  @Delete(':id/members/:userId')
  async expel(@Account() owner: Owner, @Param('id') id: string, @Param('userId') userId: string) {
    const code = await this.db.write(async em => {
      await participantAs(em, owner.id, id, 'master');
      if (!await em.existsBy(CampaignMember, { campaignId: id, userId })) {
        throw new NotFoundException('Jogador não encontrado.');
      }
      await withdraw(em, id, userId);
      return changeCode(em, id);
    });
    await this.joints.sync(id);
    return code;
  }

  @Post(':id/leave')
  @HttpCode(200)
  async leave(@Account() owner: Owner, @Param('id') id: string) {
    await this.db.write(async em => {
      await participantAs(em, owner.id, id, 'player');
      await withdraw(em, id, owner.id);
    });
    await this.joints.sync(id);
    return { ok: true };
  }

  @Post(':id/characters')
  @HttpCode(200)
  bring(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { characterId } = parse(brought, body);
    return this.db.write(async em => {
      const { role } = await participant(em, owner.id, id);
      await owned(em, owner.id, characterId);
      if (role === 'master') throw new ConflictException('O mestre não leva fichas para a própria campanha.');
      const current = await em.findOneBy(CampaignCharacter, { characterId });
      if (current && current.campaignId !== id) {
        throw new ConflictException('Esta ficha já está em outra campanha. Retire-a de lá primeiro.');
      }
      if (!current) {
        await em.insert(CampaignCharacter, { characterId, campaignId: id, joinedAt: new Date().toISOString() });
      }
      return { ok: true };
    });
  }

  @Delete(':id/characters/:characterId')
  async take(@Account() owner: Owner, @Param('id') id: string, @Param('characterId') characterId: string) {
    await this.db.write(async em => {
      await participant(em, owner.id, id);
      await owned(em, owner.id, characterId);
      const taken = await em.delete(CampaignCharacter, { characterId, campaignId: id });
      if (!taken.affected) throw new NotFoundException('Personagem não encontrado.');
      await unlink(em, id, [characterId]);
    });
    await this.joints.sync(id);
    return { ok: true };
  }

  // Leitura do mestre: a ficha precisa estar nesta campanha, e quem decide o acesso é `readable`.
  @Get(':id/characters/:characterId')
  sheet(@Account() owner: Owner, @Param('id') id: string, @Param('characterId') characterId: string) {
    return this.db.read(async em => {
      await participantAs(em, owner.id, id, 'master');
      if (!await em.existsBy(CampaignCharacter, { characterId, campaignId: id })) {
        throw new NotFoundException('Personagem não encontrado.');
      }
      const { character } = await readable(em, owner.id, characterId);
      return { ...view(character), profile: await profileOf(em, characterId) };
    });
  }
}
