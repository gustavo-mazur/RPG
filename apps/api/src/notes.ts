import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param,
  Patch, Post, UseGuards,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { z } from 'zod';
import { owned, participantAs } from './access';
import { Database } from './db';
import { CampaignCharacter, Note } from './entities';
import { Account, parse, profile, SignedIn } from './security';

export type NoteView = Omit<Note, 'characterId' | 'campaignId'>;
type Owner = ReturnType<typeof profile>;
// De quem são as notas: da ficha (jogador) ou da campanha (mestre). Toda consulta leva o lugar,
// para que uma rota não alcance a nota da outra.
type Place = { characterId: string } | { campaignId: string };

const limit = 500;
const texts = { title: z.string().max(120), body: z.string().max(20_000) };
const creation = z.strictObject({ id: z.uuid(), ...texts });
const change = z.strictObject({ revision: z.int().nonnegative(), ...texts });
// Só a nota do mestre é ligada a um personagem. Sem o campo, o vínculo fica como está.
const about = { aboutId: z.string().max(100).nullable().optional() };
const masterCreation = creation.extend(about);
const masterChange = change.extend(about);
const view = ({ characterId: _character, campaignId: _campaign, ...note }: Note): NoteView => note;
const missing = () => new NotFoundException('Anotação não encontrada.');

async function listed(em: EntityManager, place: Place) {
  const rows = await em.find(Note, { where: place, order: { createdAt: 'DESC', id: 'DESC' } });
  return rows.map(view);
}

async function find(em: EntityManager, place: Place, id: string) {
  const note = await em.findOneBy(Note, { id, ...place });
  if (!note) throw missing();
  return note;
}

async function aboutInCampaign(em: EntityManager, place: Place, aboutId: string | null | undefined) {
  if (!aboutId || !('campaignId' in place)) return;
  if (!await em.existsBy(CampaignCharacter, { characterId: aboutId, campaignId: place.campaignId })) {
    throw new BadRequestException('Este personagem não está na campanha.');
  }
}

async function created(em: EntityManager, place: Place, data: z.infer<typeof masterCreation>, full: string) {
  // O aparelho escolhe o id: repetir o envio devolve a mesma nota. Um id de outro lugar não a revela.
  if (await em.existsBy(Note, { id: data.id })) return view(await find(em, place, data.id));
  if (await em.countBy(Note, place) >= limit) {
    throw new BadRequestException(full + ' chegou ao limite de ' + limit + ' anotações.');
  }
  await aboutInCampaign(em, place, data.aboutId);
  const at = new Date().toISOString();
  const note: Note = {
    characterId: null, campaignId: null, aboutId: null, ...place, ...data, revision: 0, createdAt: at, updatedAt: at,
  };
  await em.insert(Note, note);
  return view(note);
}

async function saved(em: EntityManager, place: Place, id: string, data: z.infer<typeof masterChange>) {
  const current = await find(em, place, id);
  if (current.revision !== data.revision) {
    throw new ConflictException('A anotação mudou em outra sessão. Confira a versão mais recente.');
  }
  await aboutInCampaign(em, place, data.aboutId);
  const note = { ...current, ...data, revision: data.revision + 1, updatedAt: new Date().toISOString() };
  await em.save(Note, note);
  return view(note);
}

async function removed(em: EntityManager, place: Place, id: string) {
  await find(em, place, id);
  await em.delete(Note, { id });
  return { ok: true };
}

// Só o dono: `owned`, nunca `readable`. O mestre da campanha recebe 404.
@Controller('characters/:id/notes')
@UseGuards(SignedIn)
export class NotesController {
  constructor(private readonly db: Database) {}

  private async place(em: EntityManager, userId: string, characterId: string): Promise<Place> {
    await owned(em, userId, characterId);
    return { characterId };
  }

  @Get()
  list(@Account() owner: Owner, @Param('id') characterId: string) {
    return this.db.read(async em => listed(em, await this.place(em, owner.id, characterId)));
  }

  @Post()
  create(@Account() owner: Owner, @Param('id') characterId: string, @Body() body: unknown) {
    const data = parse(creation, body);
    return this.db.write(async em => created(em, await this.place(em, owner.id, characterId), data, 'Esta ficha'));
  }

  @Patch(':noteId')
  save(
    @Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string, @Body() body: unknown,
  ) {
    const data = parse(change, body);
    return this.db.write(async em => saved(em, await this.place(em, owner.id, characterId), id, data));
  }

  @Delete(':noteId')
  remove(@Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string) {
    return this.db.write(async em => removed(em, await this.place(em, owner.id, characterId), id));
  }
}

// Só o mestre: ao jogador e a quem não participa, a campanha responde 404.
@Controller('campaigns/:id/notes')
@UseGuards(SignedIn)
export class MasterNotesController {
  constructor(private readonly db: Database) {}

  private async place(em: EntityManager, userId: string, campaignId: string): Promise<Place> {
    await participantAs(em, userId, campaignId, 'master');
    return { campaignId };
  }

  @Get()
  list(@Account() owner: Owner, @Param('id') campaignId: string) {
    return this.db.read(async em => listed(em, await this.place(em, owner.id, campaignId)));
  }

  @Post()
  create(@Account() owner: Owner, @Param('id') campaignId: string, @Body() body: unknown) {
    const data = parse(masterCreation, body);
    return this.db.write(async em => created(em, await this.place(em, owner.id, campaignId), data, 'Esta campanha'));
  }

  @Patch(':noteId')
  save(
    @Account() owner: Owner, @Param('id') campaignId: string, @Param('noteId') id: string, @Body() body: unknown,
  ) {
    const data = parse(masterChange, body);
    return this.db.write(async em => saved(em, await this.place(em, owner.id, campaignId), id, data));
  }

  @Delete(':noteId')
  remove(@Account() owner: Owner, @Param('id') campaignId: string, @Param('noteId') id: string) {
    return this.db.write(async em => removed(em, await this.place(em, owner.id, campaignId), id));
  }
}
