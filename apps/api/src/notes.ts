import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param,
  Patch, Post, UseGuards,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { EntityManager } from 'typeorm';
import { z } from 'zod';
import { owned, participantAs } from './access';
import { Database } from './db';
import { CampaignCharacter, Note, NoteArea } from './entities';
import { Account, parse, profile, SignedIn } from './security';

export type NoteView = Omit<Note, 'characterId' | 'campaignId'>;
export type AreaView = Pick<NoteArea, 'id' | 'name'>;
type Owner = ReturnType<typeof profile>;
// De quem são as notas: da ficha (jogador) ou da campanha (mestre). Toda consulta leva o lugar,
// para que uma rota não alcance a nota da outra.
type Place = { characterId: string } | { campaignId: string };

const limit = 500;
const areaLimit = 30;
const firstAreas = ['Sessões', 'Pessoas', 'Lugares', 'Pistas', 'Pendências'];
// Sem `pinned`, `areaId` ou `aboutId`, a nota fica como está: o site antigo não os envia.
const texts = { title: z.string().max(120), body: z.string().max(20_000), pinned: z.boolean().optional() };
const creation = z.strictObject({ id: z.uuid(), ...texts });
const change = z.strictObject({ revision: z.int().nonnegative(), ...texts });
// Só a nota do jogador fica em uma área, e só a do mestre é ligada a um personagem.
const area = { areaId: z.string().max(100).nullable().optional() };
const playerCreation = creation.extend(area);
const playerChange = change.extend(area);
const about = { aboutId: z.string().max(100).nullable().optional() };
const masterCreation = creation.extend(about);
const masterChange = change.extend(about);
type Links = { aboutId?: string | null; areaId?: string | null };
const areaName = z.string().trim().min(1).max(40);
const areaCreation = z.strictObject({ id: z.uuid(), name: areaName });
const areaChange = z.strictObject({ name: areaName });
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

// O personagem precisa estar na campanha da nota, e a área, no caderno da mesma ficha.
async function checkLinks(em: EntityManager, place: Place, { aboutId, areaId }: Links) {
  if (aboutId && 'campaignId' in place &&
      !await em.existsBy(CampaignCharacter, { characterId: aboutId, campaignId: place.campaignId })) {
    throw new BadRequestException('Este personagem não está na campanha.');
  }
  if (areaId && 'characterId' in place &&
      !await em.existsBy(NoteArea, { id: areaId, characterId: place.characterId })) {
    throw new BadRequestException('Esta área não existe mais neste caderno.');
  }
}

async function created(em: EntityManager, place: Place, data: z.infer<typeof creation> & Links, full: string) {
  // O aparelho escolhe o id: repetir o envio devolve a mesma nota. Um id de outro lugar não a revela.
  if (await em.existsBy(Note, { id: data.id })) return view(await find(em, place, data.id));
  if (await em.countBy(Note, place) >= limit) {
    throw new BadRequestException(full + ' chegou ao limite de ' + limit + ' anotações.');
  }
  await checkLinks(em, place, data);
  const at = new Date().toISOString();
  const note: Note = {
    characterId: null, campaignId: null, aboutId: null, areaId: null, pinned: false,
    ...place, ...data, revision: 0, createdAt: at, updatedAt: at,
  };
  await em.insert(Note, note);
  return view(note);
}

async function saved(em: EntityManager, place: Place, id: string, data: z.infer<typeof change> & Links) {
  const current = await find(em, place, id);
  if (current.revision !== data.revision) {
    throw new ConflictException('A anotação mudou em outra sessão. Confira a versão mais recente.');
  }
  await checkLinks(em, place, data);
  const note = { ...current, ...data, revision: data.revision + 1, updatedAt: new Date().toISOString() };
  await em.save(Note, note);
  return view(note);
}

async function removed(em: EntityManager, place: Place, id: string) {
  await find(em, place, id);
  await em.delete(Note, { id });
  return { ok: true };
}

/** Todo caderno nasce com as áreas iniciais. As fichas anteriores às áreas as receberam na migração. */
export async function startAreas(em: EntityManager, characterId: string) {
  await em.insert(NoteArea, firstAreas.map((name, position) => ({ id: randomUUID(), characterId, name, position })));
}

const areaView = ({ id, name }: NoteArea): AreaView => ({ id, name });

async function areaOf(em: EntityManager, characterId: string, id: string) {
  const found = await em.findOneBy(NoteArea, { id, characterId });
  if (!found) throw new NotFoundException('Área não encontrada.');
  return found;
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
    const data = parse(playerCreation, body);
    return this.db.write(async em => created(em, await this.place(em, owner.id, characterId), data, 'Esta ficha'));
  }

  @Patch(':noteId')
  save(
    @Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string, @Body() body: unknown,
  ) {
    const data = parse(playerChange, body);
    return this.db.write(async em => saved(em, await this.place(em, owner.id, characterId), id, data));
  }

  @Delete(':noteId')
  remove(@Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string) {
    return this.db.write(async em => removed(em, await this.place(em, owner.id, characterId), id));
  }
}

// Áreas do caderno, com a mesma permissão das notas.
@Controller('characters/:id/note-areas')
@UseGuards(SignedIn)
export class AreasController {
  constructor(private readonly db: Database) {}

  @Get()
  list(@Account() owner: Owner, @Param('id') characterId: string) {
    return this.db.read(async em => {
      await owned(em, owner.id, characterId);
      const rows = await em.find(NoteArea, { where: { characterId }, order: { position: 'ASC', id: 'ASC' } });
      return rows.map(areaView);
    });
  }

  @Post()
  create(@Account() owner: Owner, @Param('id') characterId: string, @Body() body: unknown) {
    const { id, name } = parse(areaCreation, body);
    return this.db.write(async em => {
      await owned(em, owner.id, characterId);
      // Como nas notas: repetir o envio devolve a mesma área, e um id de outra ficha não a revela.
      if (await em.existsBy(NoteArea, { id })) return areaView(await areaOf(em, characterId, id));
      if (await em.countBy(NoteArea, { characterId }) >= areaLimit) {
        throw new BadRequestException('Este caderno chegou ao limite de ' + areaLimit + ' áreas.');
      }
      const position = (await em.maximum(NoteArea, 'position', { characterId }) ?? -1) + 1;
      const area = { id, characterId, name, position };
      await em.insert(NoteArea, area);
      return areaView(area);
    });
  }

  @Patch(':areaId')
  rename(
    @Account() owner: Owner, @Param('id') characterId: string, @Param('areaId') id: string, @Body() body: unknown,
  ) {
    const { name } = parse(areaChange, body);
    return this.db.write(async em => {
      await owned(em, owner.id, characterId);
      const area = await areaOf(em, characterId, id);
      await em.update(NoteArea, { id }, { name });
      return areaView({ ...area, name });
    });
  }

  // As notas ficam, sem área. A revisão delas não muda: a nota aberta continua salvando.
  @Delete(':areaId')
  remove(@Account() owner: Owner, @Param('id') characterId: string, @Param('areaId') id: string) {
    return this.db.write(async em => {
      await owned(em, owner.id, characterId);
      await areaOf(em, characterId, id);
      await em.delete(NoteArea, { id });
      return { ok: true };
    });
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
