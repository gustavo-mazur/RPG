import {
  BadRequestException, Body, ConflictException, Controller, Delete, HttpCode, Injectable, OnModuleDestroy, Param, Post,
  UseGuards,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { EntityManager, In } from 'typeorm';
import { z } from 'zod';
import { skills } from '@rpg/catalog';
import type { DiceColor } from '@rpg/schemas';
import { owned, participantAs } from './access';
import { Database } from './db';
import { Campaign, CampaignCharacter, Character } from './entities';
import { audienceOf, diceOf, rolled, Rolls, signed, type Audience, type Rolled } from './rolls';
import { Account, parse, profile, SignedIn } from './security';

type Owner = ReturnType<typeof profile>;

const called = z.strictObject({ skill: z.string().max(100).nullable(), characters: z.array(z.string().max(100)).max(100) });
const prepared = z.strictObject({
  joint: z.string().max(100), roll: rolled.refine(r => !r.hidden && r.only === null), // sempre à vista e com todos os dados
});

const LIMIT = 30 * 60_000;
const SWEEP = 60_000; // quem espera por um chamado esquecido fica preso no máximo isto a mais

type Person = { characterId: string; name: string; color: DiceColor };
type Joint = { id: string; skill: string | null; at: number; characters: (Person & { roll: Rolled | null })[] };
type Released = { id: string; at: number; rolls: Map<string, Rolled> };

// As fichas pedidas que estão na campanha, na ordem dela, com o nome e a cor de agora.
async function present(em: EntityManager, campaignId: string, ids: string[]) {
  const entries = await em.find(CampaignCharacter, {
    where: { campaignId, characterId: In(ids) }, order: { joinedAt: 'ASC', characterId: 'ASC' },
  });
  const rows = new Map((await em.findBy(Character, { id: In(ids) })).map(row => [row.id, row]));
  const people: Person[] = [];
  for (const { characterId } of entries) {
    const { owner, sheet } = rows.get(characterId)!;
    people.push({ characterId, name: sheet.name.trim() || 'Sem nome', color: (await diceOf(em, campaignId, owner)).color });
  }
  return people;
}

// Os chamados em preparo. Tudo o que os muda corre dentro da fila do banco, um por vez: soltar, cancelar e ficar pronto
// no mesmo instante não se cruzam. Os valores ficam só aqui até a soltura; `Rolls` conhece apenas a parte pública.
@Injectable()
export class Joints implements OnModuleDestroy {
  private open = new Map<string, Joint>();
  private done = new Map<string, Released>(); // para o reenvio de quem perdeu a resposta
  private sweep = setInterval(() => void this.expire(), SWEEP).unref();

  constructor(private readonly db: Database, private readonly rolls: Rolls) {}

  call(userId: string, id: string, skill: string | null, ids: string[]) {
    return this.db.write(async em => {
      const audience = await audienceOf(em, await participantAs(em, userId, id, 'master'));
      const people = await present(em, id, ids);
      if (people.length < ids.length) throw new BadRequestException('Escolha só fichas que estão na campanha.');
      if (this.current(id, audience)) throw new ConflictException('Já há uma rolagem em conjunto aberta nesta campanha.');
      const joint: Joint = { id: randomUUID(), skill, at: Date.now(), characters: people.map(p => ({ ...p, roll: null })) };
      this.open.set(id, joint);
      return this.announce(id, joint, audience);
    });
  }

  cancel(userId: string, id: string, jointId: string) {
    return this.db.read(async em => {
      const audience = await audienceOf(em, await participantAs(em, userId, id, 'master'));
      // Outra aba do mestre pode estar atrasada: o chamado seguinte não é o dela.
      if (this.current(id, audience)?.id === jointId) this.end(id, audience);
    });
  }

  release(userId: string, id: string, jointId: string) {
    return this.db.write(async em => {
      const audience = await audienceOf(em, await participantAs(em, userId, id, 'master'));
      const joint = this.current(id, audience);
      if (joint?.id === jointId && await this.settle(em, id, joint, audience, { force: true })) return;
      throw new ConflictException(this.open.get(id)?.id === jointId ? 'Ninguém está pronto ainda.' : 'Esta rolagem em conjunto já acabou.');
    });
  }

  /** `roll` nulo volta a preparar. */
  prepare(userId: string, characterId: string, wanted: { joint: string; roll: Rolled } | null) {
    return this.db.write(async em => {
      await owned(em, userId, characterId);
      const entry = await em.findOneBy(CampaignCharacter, { characterId });
      const id = entry?.campaignId ?? '', done = this.done.get(id);
      if (wanted && done?.id === wanted.joint && isDeepStrictEqual(done.rolls.get(characterId), wanted.roll)) return;
      const audience = entry && await audienceOf(em, await em.findOneByOrFail(Campaign, { id }));
      const joint = audience ? this.current(id, audience) : undefined;
      const mine = joint?.characters.find(c => c.characterId === characterId);
      if (!audience || !joint || !mine || wanted && joint.id !== wanted.joint) {
        if (!wanted) return;
        throw new ConflictException('Esta rolagem em conjunto já acabou ou não chamou esta ficha.');
      }
      const changed = !mine.roll !== !wanted;
      mine.roll = wanted?.roll ?? null;
      await this.settle(em, id, joint, audience, { changed });
    });
  }

  /** Uma ficha pode ter saído da campanha: ela sai do chamado, que solta ou acaba se for o caso. */
  async sync(id: string) {
    if (!this.open.has(id)) return;
    await this.db.write(async em => {
      const campaign = await em.findOneBy(Campaign, { id });
      if (!campaign) return this.forget(id);
      const audience = await audienceOf(em, campaign), joint = this.current(id, audience);
      if (joint) await this.settle(em, id, joint, audience);
    });
  }

  /** A campanha foi excluída. */
  forget(id: string) {
    this.open.delete(id);
    this.done.delete(id);
  }

  private async expire() {
    const old = ({ at }: { at: number }) => Date.now() - at >= LIMIT;
    for (const [id, done] of this.done) if (old(done)) this.done.delete(id);
    // O banco pode falhar ou estar fechando: a próxima limpeza tenta de novo.
    for (const [id, joint] of [...this.open]) if (old(joint)) await this.sync(id).catch(() => {});
  }

  private current(id: string, audience: Audience) {
    const joint = this.open.get(id);
    if (!joint || Date.now() - joint.at < LIMIT) return joint;
    this.end(id, audience);
  }

  // Tira quem saiu e solta se só há prontos, ou se o mestre não quer esperar. Diz se soltou.
  private async settle(
    em: EntityManager, id: string, joint: Joint, audience: Audience, { changed = false, force = false } = {},
  ) {
    const before = joint.characters, waiting = new Map(before.map(c => [c.characterId, c.roll]));
    const people = await present(em, id, [...waiting.keys()]);
    joint.characters = people.map(p => ({ ...p, roll: waiting.get(p.characterId)! }));
    const ready = joint.characters.flatMap(({ roll, ...person }) => roll ? [{ person, roll }] : []);
    if (!people.length) this.end(id, audience);
    else if (ready.length === people.length || force && ready.length) {
      this.done.set(id, { id: joint.id, at: Date.now(), rolls: new Map(ready.map(r => [r.person.characterId, r.roll])) });
      this.rolls.release(id, joint, ready.map(r => signed(r.roll, r.person)), audience);
      this.end(id, audience);
      return true;
    } else if (changed || people.length < before.length) this.announce(id, joint, audience);
    return false;
  }

  private announce(id: string, { id: jointId, skill, characters }: Joint, audience: Audience) {
    const open = { id: jointId, skill, characters: characters.map(({ roll, ...person }) => ({ ...person, ready: !!roll })) };
    this.rolls.showJoint(id, open, audience);
    return open;
  }

  private end(id: string, audience: Audience) {
    this.open.delete(id);
    this.rolls.showJoint(id, null, audience);
  }

  onModuleDestroy() {
    clearInterval(this.sweep);
  }
}

@Controller()
@UseGuards(SignedIn)
export class JointsController {
  constructor(private readonly joints: Joints, private readonly rolls: Rolls) {}

  @Post('campaigns/:id/joint')
  @HttpCode(200)
  call(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { skill, characters } = parse(called, body);
    if (skill !== null && !skills.some(s => s.id === skill)) {
      throw new BadRequestException('Escolha uma perícia da lista, ou deixe livre.');
    }
    if (!characters.length) throw new BadRequestException('Escolha pelo menos uma ficha.');
    if (new Set(characters).size < characters.length) throw new BadRequestException('Cada ficha entra uma vez só.');
    this.rolls.allow(owner.id);
    return this.joints.call(owner.id, id, skill, characters);
  }

  @Delete('campaigns/:id/joint/:joint')
  async cancel(@Account() owner: Owner, @Param('id') id: string, @Param('joint') joint: string) {
    await this.joints.cancel(owner.id, id, joint);
    return { ok: true };
  }

  @Post('campaigns/:id/joint/:joint/release')
  @HttpCode(200)
  async release(@Account() owner: Owner, @Param('id') id: string, @Param('joint') joint: string) {
    this.rolls.allow(owner.id);
    await this.joints.release(owner.id, id, joint);
    return { ok: true };
  }

  // A resposta não traz os valores: nem quem ficou pronto os vê antes da hora.
  @Post('characters/:id/joint')
  @HttpCode(200)
  async ready(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const wanted = parse(prepared, body);
    this.rolls.allow(owner.id);
    await this.joints.prepare(owner.id, id, wanted);
    return { ok: true };
  }

  @Delete('characters/:id/joint')
  async back(@Account() owner: Owner, @Param('id') id: string) {
    await this.joints.prepare(owner.id, id, null);
    return { ok: true };
  }
}
