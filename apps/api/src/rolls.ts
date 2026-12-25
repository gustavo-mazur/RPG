import {
  Body, ConflictException, Controller, Get, HttpCode, HttpException, Injectable, NotFoundException, OnModuleDestroy,
  Param, Patch, Post, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { EntityManager } from 'typeorm';
import { z } from 'zod';
import { diceColors, diceSets, type DiceColor } from '@rpg/schemas';
import { owned, participant } from './access';
import { Database } from './db';
import { Campaign, CampaignCharacter, CampaignDice, CampaignMember } from './entities';
import { Account, parse, profile, SignedIn } from './security';

type Owner = ReturnType<typeof profile>;

const die = z.strictObject({
  faces: z.union([4, 6, 8, 10, 12, 20].map(n => z.literal(n))), value: z.int().min(1).max(20), kept: z.boolean(),
}).refine(d => d.value <= d.faces);
const rolled = z.strictObject({
  id: z.string().min(1).max(100), test: z.string().trim().min(1).max(120), set: z.enum(diceSets),
  dice: z.array(die).min(1).max(30), total: z.int().min(-100_000).max(100_000).nullable(),
  only: z.int().min(0).max(29).nullable(), // o único dado que caiu, numa rerrolagem
  hidden: z.boolean(),
}).refine(r => r.only === null || r.only < r.dice.length);
const painted = z.strictObject({ color: z.enum(diceColors) });

export type Roll = z.infer<typeof rolled> & { characterId: string; name: string; color: DiceColor };
export type DiceView = { campaignId: string | null; color: DiceColor | null; taken: DiceColor[] };

// O bastante para quem volta à tela Jogar achar os dados que ainda estão na caixa dos outros.
const RECENT = 12_000;
const HEARTBEAT = 25_000; // o túnel e os navegadores derrubam conexões mudas
const LIFETIME = 30 * 60_000; // o navegador reconecta sozinho, e o login é conferido de novo
const PER_USER = 6;
const PER_MINUTE = 90;

type Listener = { userId: string; campaignId: string; res: Response; timers: NodeJS.Timeout[] };

// Rolagens da instância única do playtest. Nada vai para o banco nem para o histórico da ficha.
@Injectable()
export class Rolls implements OnModuleDestroy {
  private listeners = new Set<Listener>();
  private recent: { at: number; campaignId: string; roll: Roll }[] = [];
  private sent = new Map<string, number[]>();

  open(campaignId: string, userId: string, role: 'master' | 'player', res: Response) {
    const mine = [...this.listeners].filter(l => l.userId === userId);
    if (mine.length >= PER_USER) this.close(mine[0]);
    res.set({
      'Content-Type': 'text/event-stream; charset=utf-8', 'X-Accel-Buffering': 'no',
      'Cache-Control': 'private, no-store, no-transform',
    });
    const listener: Listener = { userId, campaignId, res, timers: [] };
    listener.timers.push(
      setInterval(() => res.write(':\n\n'), HEARTBEAT), setTimeout(() => this.close(listener), LIFETIME),
    );
    this.listeners.add(listener);
    res.on('close', () => this.close(listener));
    res.write('retry: 3000\n\n');
    const now = Date.now();
    for (const { at, campaignId: from, roll } of this.recent) {
      if (from === campaignId && now - at < RECENT && (!roll.hidden || role === 'master')) this.write(res, roll, now - at);
    }
  }

  allow(userId: string) {
    const now = Date.now();
    for (const [id, times] of this.sent) if (now - times.at(-1)! > 60_000) this.sent.delete(id);
    const times = (this.sent.get(userId) ?? []).filter(at => now - at < 60_000);
    if (times.length >= PER_MINUTE) throw new HttpException('Muitas rolagens. Aguarde um minuto.', 429);
    this.sent.set(userId, [...times, now]);
  }

  // `audience` vem do banco a cada envio: quem saiu da campanha deixa de receber mesmo com a conexão aberta.
  publish(campaignId: string, roll: Roll, audience: { masterId: string; players: Set<string> }) {
    const now = Date.now();
    this.recent = this.recent.filter(r => now - r.at < RECENT && r.roll.id !== roll.id);
    this.recent.push({ at: now, campaignId, roll });
    for (const listener of [...this.listeners]) {
      if (listener.campaignId !== campaignId) continue;
      if (listener.userId === audience.masterId) this.write(listener.res, roll, 0);
      else if (!audience.players.has(listener.userId)) this.close(listener);
      else if (!roll.hidden) this.write(listener.res, roll, 0);
    }
  }

  private write(res: Response, roll: Roll, age: number) {
    res.write('data: ' + JSON.stringify({ ...roll, age }) + '\n\n');
  }

  private close(listener: Listener) {
    if (!this.listeners.delete(listener)) return;
    listener.timers.forEach(clearTimeout);
    listener.res.end();
  }

  // Sem isto, o servidor esperaria as conexões abertas para desligar.
  onModuleDestroy() {
    for (const listener of [...this.listeners]) this.close(listener);
  }
}

// As cores em uso e a da conta. Quem ainda não escolheu recebe uma livre; com todas em uso, a menos repetida.
async function diceOf(em: EntityManager, campaignId: string, userId: string) {
  const rows = await em.findBy(CampaignDice, { campaignId });
  const taken = rows.filter(row => row.userId !== userId).map(row => row.color);
  let color = rows.find(row => row.userId === userId)?.color;
  if (!color) {
    const uses = (c: DiceColor) => taken.filter(x => x === c).length;
    color = diceColors.reduce((best, c) => uses(c) < uses(best) ? c : best);
    await em.insert(CampaignDice, { campaignId, userId, color });
  }
  return { color, taken: [...new Set(taken)] };
}

async function paint(em: EntityManager, campaignId: string, userId: string, color: DiceColor) {
  const { taken } = await diceOf(em, campaignId, userId);
  if (taken.includes(color) && taken.length < diceColors.length) {
    throw new ConflictException('Esta cor já é de outra pessoa da campanha.');
  }
  await em.update(CampaignDice, { campaignId, userId }, { color });
  return { color, taken };
}

@Controller()
@UseGuards(SignedIn)
export class RollsController {
  constructor(private readonly db: Database, private readonly rolls: Rolls) {}

  @Get('characters/:id/dice')
  dice(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async (em): Promise<DiceView> => {
      await owned(em, owner.id, id);
      const entry = await em.findOneBy(CampaignCharacter, { characterId: id });
      if (!entry) return { campaignId: null, color: null, taken: [] };
      return { campaignId: entry.campaignId, ...await diceOf(em, entry.campaignId, owner.id) };
    });
  }

  @Patch('characters/:id/dice')
  choose(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { color } = parse(painted, body);
    return this.db.write(async (em): Promise<DiceView> => {
      await owned(em, owner.id, id);
      const entry = await em.findOneBy(CampaignCharacter, { characterId: id });
      if (!entry) throw new NotFoundException('Esta ficha não está em uma campanha.');
      return { campaignId: entry.campaignId, ...await paint(em, entry.campaignId, owner.id, color) };
    });
  }

  // O sorteio é do aparelho de quem joga, como sempre foi: aqui o resultado só é repassado.
  @Post('characters/:id/rolls')
  @HttpCode(200)
  async roll(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const roll = parse(rolled, body);
    this.rolls.allow(owner.id);
    const sent = await this.db.write(async em => {
      const { sheet } = await owned(em, owner.id, id);
      const entry = await em.findOneBy(CampaignCharacter, { characterId: id });
      if (!entry) return null;
      const { campaignId } = entry;
      const { masterId } = await em.findOneByOrFail(Campaign, { id: campaignId });
      const members = await em.findBy(CampaignMember, { campaignId });
      return {
        campaignId, audience: { masterId, players: new Set(members.map(member => member.userId)) },
        name: sheet.name, color: (await diceOf(em, campaignId, owner.id)).color,
      };
    });
    if (sent) {
      // O identificador vem do aparelho: com a ficha junto, ninguém troca a rolagem de outra pessoa.
      this.rolls.publish(sent.campaignId, {
        ...roll, id: id + ':' + roll.id, characterId: id, name: sent.name.trim() || 'Sem nome', color: sent.color,
      }, sent.audience);
    }
    return { ok: true };
  }

  @Get('campaigns/:id/rolls')
  async stream(@Account() owner: Owner, @Param('id') id: string, @Res() res: Response) {
    const { role } = await this.db.read(em => participant(em, owner.id, id));
    this.rolls.open(id, owner.id, role, res);
  }
}
