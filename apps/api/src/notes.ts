import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param,
  Patch, Post, UseGuards,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { z } from 'zod';
import { owned } from './access';
import { Database } from './db';
import { Note } from './entities';
import { Account, parse, profile, SignedIn } from './security';

export type NoteView = Omit<Note, 'characterId' | 'campaignId'>;
type Owner = ReturnType<typeof profile>;

const limit = 500;
const texts = { title: z.string().max(120), body: z.string().max(20_000) };
const creation = z.strictObject({ id: z.uuid(), ...texts });
const change = z.strictObject({ revision: z.int().nonnegative(), ...texts });
const view = ({ characterId: _character, campaignId: _campaign, ...note }: Note): NoteView => note;
const missing = () => new NotFoundException('Anotação não encontrada.');

// Só o dono: `owned`, nunca `readable`. O mestre da campanha recebe 404.
@Controller('characters/:id/notes')
@UseGuards(SignedIn)
export class NotesController {
  constructor(private readonly db: Database) {}

  @Get()
  list(@Account() owner: Owner, @Param('id') characterId: string) {
    return this.db.read(async em => {
      await owned(em, owner.id, characterId);
      const rows = await em.find(Note, { where: { characterId }, order: { createdAt: 'DESC', id: 'DESC' } });
      return rows.map(view);
    });
  }

  @Post()
  create(@Account() owner: Owner, @Param('id') characterId: string, @Body() body: unknown) {
    const data = parse(creation, body);
    return this.db.write(async em => {
      await owned(em, owner.id, characterId);
      // O aparelho escolhe o id: repetir o envio devolve a mesma nota. Um id de outra ficha não a revela.
      const existing = await em.findOneBy(Note, { id: data.id });
      if (existing) {
        if (existing.characterId !== characterId) throw missing();
        return view(existing);
      }
      if (await em.countBy(Note, { characterId }) >= limit) {
        throw new BadRequestException('Esta ficha chegou ao limite de ' + limit + ' anotações.');
      }
      const at = new Date().toISOString();
      const note: Note = {
        ...data, characterId, campaignId: null, aboutId: null, revision: 0, createdAt: at, updatedAt: at,
      };
      await em.insert(Note, note);
      return view(note);
    });
  }

  @Patch(':noteId')
  save(
    @Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string, @Body() body: unknown,
  ) {
    const data = parse(change, body);
    return this.db.write(async em => {
      const current = await find(em, owner.id, characterId, id);
      if (current.revision !== data.revision) {
        throw new ConflictException('A anotação mudou em outra sessão. Confira a versão mais recente.');
      }
      const note = { ...current, ...data, revision: data.revision + 1, updatedAt: new Date().toISOString() };
      await em.save(Note, note);
      return view(note);
    });
  }

  @Delete(':noteId')
  remove(@Account() owner: Owner, @Param('id') characterId: string, @Param('noteId') id: string) {
    return this.db.write(async em => {
      await find(em, owner.id, characterId, id);
      await em.delete(Note, { id });
      return { ok: true };
    });
  }
}

async function find(em: EntityManager, userId: string, characterId: string, id: string) {
  await owned(em, userId, characterId);
  const note = await em.findOneBy(Note, { id, characterId });
  if (!note) throw missing();
  return note;
}
