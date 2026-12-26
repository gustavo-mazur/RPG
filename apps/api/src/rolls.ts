import {
  Body, ConflictException, Controller, Get, HttpCode, HttpException, Injectable, NotFoundException, OnModuleDestroy,
  Param, Patch, Post, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { EntityManager } from 'typeorm';
import { z } from 'zod';
import { diceColors, diceSets, type DiceColor } from '@rpg/schemas';
import { owned, participant, participantAs } from './access';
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
const rolledByMaster = z.strictObject({
  id: z.string().max(100).regex(/^[\w-]+$/), // volta no endereço de revelar
  test: rolled.shape.test, set: rolled.shape.set, hidden: rolled.shape.hidden,
  groups: z.array(z.strictObject({
    dice: z.array(die).min(1).max(10), total: z.int().min(-100_000).max(100_000),
  })).min(1).max(6),
});
const painted = z.strictObject({ color: z.enum(diceColors) });

export type Roll = z.infer<typeof rolled> & { characterId: string; name: string; color: DiceColor };
export type MasterRoll = z.infer<typeof rolledByMaster> & { color: DiceColor; revealed: boolean };
export type DiceView = { campaignId: string | null; color: DiceColor | null; taken: DiceColor[] };

// O bastante para quem volta à tela Jogar achar os dados que ainda estão na caixa dos outros.
const RECENT = 12_000;
const HEARTBEAT = 25_000; // o túnel e os navegadores derrubam conexões mudas
const LIFETIME = 30 * 60_000; // o navegador reconecta sozinho, e o login é conferido de novo
const PER_USER = 6;
const PER_MINUTE = 90;
const DAY = 12 * 3_600_000; // e não a data: a sessão que passa da meia-noite não perde a lista
const PER_DAY = 500;
const SWEEP = 10 * 60_000;

type Listener = { userId: string; campaignId: string; res: Response; timers: NodeJS.Timeout[] };
type Audience = { masterId: string; players: Set<string> };
/** `name` nulo é a rolagem de jogador: sem nome de evento, como as páginas já abertas esperam. */
type Sent = { key: string; name: 'master' | 'suspense' | null; data: object; hidden: boolean };
type Line = { at: number } & DayRoll;
type DayRoll = { kind: 'player'; roll: Roll } | { kind: 'master'; roll: MasterRoll; shown: number };

// Rolagens da instância única do playtest. Nada vai para o banco nem para o histórico da ficha.
@Injectable()
export class Rolls implements OnModuleDestroy {
  private listeners = new Set<Listener>();
  private recent: (Sent & { at: number; campaignId: string })[] = [];
  private day = new Map<string, Line[]>();
  private sent = new Map<string, number[]>();
  // A campanha que parou de jogar também libera a memória.
  private sweep = setInterval(() => { for (const id of this.day.keys()) this.lines(id); }, SWEEP).unref();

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
    for (const sent of this.recent) {
      if (sent.campaignId === campaignId && now - sent.at < RECENT && (!sent.hidden || role === 'master')) {
        this.write(res, sent, now - sent.at);
      }
    }
  }

  allow(userId: string) {
    const now = Date.now();
    for (const [id, times] of this.sent) if (now - times.at(-1)! > 60_000) this.sent.delete(id);
    const times = (this.sent.get(userId) ?? []).filter(at => now - at < 60_000);
    if (times.length >= PER_MINUTE) throw new HttpException('Muitas rolagens. Aguarde um minuto.', 429);
    this.sent.set(userId, [...times, now]);
  }

  // O mesmo identificador é a troca de um dado: a linha muda no lugar e guarda a hora em que foi feita.
  play(campaignId: string, roll: Roll, audience: Audience) {
    const old = this.lines(campaignId).find(line => line.kind === 'player' && line.roll.id === roll.id);
    if (old) old.roll = roll;
    else this.add(campaignId, { at: Date.now(), kind: 'player', roll });
    this.publish(campaignId, { key: roll.id, name: null, data: roll, hidden: roll.hidden }, audience);
  }

  // Um id repetido é o reenvio de quem perdeu a resposta: devolve a que já existe, pois só revelar muda uma secreta.
  playMaster(campaignId: string, roll: MasterRoll, audience: Audience) {
    const old = this.master(campaignId, roll.id);
    if (old) return { ...old.roll, age: Date.now() - old.shown };
    const now = Date.now();
    this.add(campaignId, { at: now, kind: 'master', roll, shown: now });
    this.publish(campaignId, { key: roll.id, name: 'master', data: roll, hidden: roll.hidden }, audience);
    return { ...roll, age: 0 };
  }

  reveal(campaignId: string, rollId: string, audience: Audience) {
    const line = this.master(campaignId, rollId);
    if (!line || !line.roll.hidden && !line.roll.revealed) throw new NotFoundException('Esta rolagem não está mais na lista.');
    if (line.roll.revealed) return { ...line.roll, age: Date.now() - line.shown };
    line.roll = { ...line.roll, hidden: false, revealed: true };
    line.shown = Date.now();
    this.publish(campaignId, { key: rollId, name: 'master', data: line.roll, hidden: false }, audience);
    return { ...line.roll, age: 0 };
  }

  suspense(campaignId: string, audience: Audience) {
    this.publish(campaignId, { key: 'suspense', name: 'suspense', data: {}, hidden: false }, audience);
  }

  today(campaignId: string) {
    const now = Date.now();
    return this.lines(campaignId).map(({ at, kind, roll }) => ({ kind, roll: { ...roll, age: now - at } })).reverse();
  }

  /** A campanha foi excluída. */
  forget(campaignId: string) {
    this.day.delete(campaignId);
    this.recent = this.recent.filter(r => r.campaignId !== campaignId);
    for (const listener of [...this.listeners]) if (listener.campaignId === campaignId) this.close(listener);
  }

  private lines(campaignId: string) {
    const now = Date.now(), lines = (this.day.get(campaignId) ?? []).filter(line => now - line.at < DAY);
    if (lines.length) this.day.set(campaignId, lines); else this.day.delete(campaignId);
    return lines;
  }

  private add(campaignId: string, line: Line) {
    this.day.set(campaignId, [...this.lines(campaignId), line].slice(-PER_DAY));
  }

  private master(campaignId: string, rollId: string) {
    return this.lines(campaignId).find(line => line.kind === 'master' && line.roll.id === rollId) as Extract<Line, { kind: 'master' }> | undefined;
  }

  // `audience` vem do banco a cada envio: quem saiu da campanha deixa de receber mesmo com a conexão aberta.
  private publish(campaignId: string, sent: Sent, audience: Audience) {
    const now = Date.now();
    this.recent = this.recent.filter(r => now - r.at < RECENT && (r.campaignId !== campaignId || r.key !== sent.key));
    this.recent.push({ ...sent, at: now, campaignId });
    for (const listener of [...this.listeners]) {
      if (listener.campaignId !== campaignId) continue;
      if (listener.userId === audience.masterId) this.write(listener.res, sent, 0);
      else if (!audience.players.has(listener.userId)) this.close(listener);
      else if (!sent.hidden) this.write(listener.res, sent, 0);
    }
  }

  private write(res: Response, { name, data }: Sent, age: number) {
    res.write((name ? `event: ${name}\n` : '') + 'data: ' + JSON.stringify({ ...data, age }) + '\n\n');
  }

  private close(listener: Listener) {
    if (!this.listeners.delete(listener)) return;
    listener.timers.forEach(clearTimeout);
    listener.res.end();
  }

  // Sem isto, o servidor esperaria as conexões abertas para desligar.
  onModuleDestroy() {
    clearInterval(this.sweep);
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

async function audienceOf(em: EntityManager, { id, masterId }: Campaign): Promise<Audience> {
  const members = await em.findBy(CampaignMember, { campaignId: id });
  return { masterId, players: new Set(members.map(member => member.userId)) };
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
      return {
        campaignId, audience: await audienceOf(em, await em.findOneByOrFail(Campaign, { id: campaignId })),
        name: sheet.name, color: (await diceOf(em, campaignId, owner.id)).color,
      };
    });
    if (sent) {
      // O identificador vem do aparelho: com a ficha junto, ninguém troca a rolagem de outra pessoa.
      this.rolls.play(sent.campaignId, {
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

  @Get('campaigns/:id/dice')
  masterDice(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async (em): Promise<DiceView> => {
      await participantAs(em, owner.id, id, 'master');
      return { campaignId: id, ...await diceOf(em, id, owner.id) };
    });
  }

  @Patch('campaigns/:id/dice')
  chooseMaster(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { color } = parse(painted, body);
    return this.db.write(async (em): Promise<DiceView> => {
      await participantAs(em, owner.id, id, 'master');
      return { campaignId: id, ...await paint(em, id, owner.id, color) };
    });
  }

  @Post('campaigns/:id/rolls')
  @HttpCode(200)
  async rollMaster(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const roll = parse(rolledByMaster, body);
    this.rolls.allow(owner.id);
    const { audience, color } = await this.db.write(async em => {
      const campaign = await participantAs(em, owner.id, id, 'master');
      return { audience: await audienceOf(em, campaign), color: (await diceOf(em, id, owner.id)).color };
    });
    // O id de um jogador começa pela ficha dele, então este nunca o repete.
    return this.rolls.playMaster(id, { ...roll, id: 'mestre-' + roll.id, color, revealed: false }, audience);
  }

  @Get('campaigns/:id/rolls/today')
  async today(@Account() owner: Owner, @Param('id') id: string) {
    await this.db.read(em => participantAs(em, owner.id, id, 'master'));
    return this.rolls.today(id);
  }

  @Post('campaigns/:id/rolls/:rollId/reveal')
  @HttpCode(200)
  async reveal(@Account() owner: Owner, @Param('id') id: string, @Param('rollId') rollId: string) {
    this.rolls.allow(owner.id);
    return this.rolls.reveal(id, rollId, await this.masterAudience(owner.id, id));
  }

  @Post('campaigns/:id/suspense')
  @HttpCode(200)
  async suspense(@Account() owner: Owner, @Param('id') id: string) {
    this.rolls.allow(owner.id);
    this.rolls.suspense(id, await this.masterAudience(owner.id, id));
    return { ok: true };
  }

  private masterAudience(userId: string, id: string) {
    return this.db.read(async em => audienceOf(em, await participantAs(em, userId, id, 'master')));
  }
}
