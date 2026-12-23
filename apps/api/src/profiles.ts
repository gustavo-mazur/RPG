import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param,
  Patch, Post, Res, StreamableFile, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { EntityManager, In } from 'typeorm';
import { z } from 'zod';
import { owned, readable, sameCampaign } from './access';
import { Database } from './db';
import { Crop, Portrait, Profile, Share } from './entities';
import { Account, parse, profile, SignedIn } from './security';

export type { Crop } from './entities';
export type ProfileView = {
  description: string; history: string; revision: number; portrait: { version: string; crop: Crop } | null;
};
type Owner = ReturnType<typeof profile>;

const text = z.string().max(20_000);
const texts = z.strictObject({ revision: z.int().nonnegative(), description: text, history: text });
const jpeg = (limit: number) => z.base64().transform(value => Buffer.from(value, 'base64')).refine(
  bytes => bytes.length <= limit && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
);
const share = z.number().min(0).max(1);
const picture = z.strictObject({
  image: jpeg(500_000).optional(), thumb: jpeg(80_000),
  crop: z.strictObject({ x: share, y: share, zoom: z.number().min(1).max(4) }),
});

export async function profileOf(em: EntityManager, characterId: string): Promise<ProfileView> {
  const row = await em.findOneBy(Profile, { characterId });
  const portrait = await em.findOne(Portrait, { where: { characterId }, select: { version: true, crop: true } });
  return {
    description: row?.description ?? '', history: row?.history ?? '', revision: row?.revision ?? 0,
    portrait: portrait && { version: portrait.version, crop: portrait.crop },
  };
}

export async function portraitVersions(em: EntityManager, characterIds: string[]) {
  const rows = await em.find(Portrait, {
    where: { characterId: In(characterIds) }, select: { characterId: true, version: true },
  });
  return new Map(rows.map(row => [row.characterId, row.version]));
}

export async function copyProfile(em: EntityManager, from: string, to: string) {
  const row = await em.findOneBy(Profile, { characterId: from });
  if (row) await em.insert(Profile, { ...row, characterId: to, updatedAt: new Date().toISOString() });
  const portrait = await em.findOneBy(Portrait, { characterId: from });
  if (portrait) await em.insert(Portrait, { ...portrait, characterId: to, version: randomUUID() });
}

// A versão muda a cada envio, então o navegador pode guardar a imagem por um dia.
export async function portraitFile(em: EntityManager, characterId: string, size: 'image' | 'thumb', res: Response) {
  const row = await em.findOne(Portrait, { where: { characterId }, select: { [size]: true, characterId: true } });
  if (!row) throw new NotFoundException('Imagem não encontrada.');
  res.set('Cache-Control', 'private, max-age=86400');
  return new StreamableFile(row[size], { type: 'image/jpeg' });
}

async function ownerView(em: EntityManager, characterId: string) {
  return { ...await profileOf(em, characterId), shared: await em.existsBy(Share, { characterId }) };
}

@Controller('characters/:id')
@UseGuards(SignedIn)
export class ProfilesController {
  constructor(private readonly db: Database) {}

  @Get('profile')
  get(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.read(async em => {
      await owned(em, owner.id, id);
      return ownerView(em, id);
    });
  }

  @Patch('profile')
  save(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const data = parse(texts, body);
    return this.db.write(async em => {
      await owned(em, owner.id, id);
      const current = await em.findOneBy(Profile, { characterId: id });
      if ((current?.revision ?? 0) !== data.revision) {
        throw new ConflictException('O Perfil mudou em outra sessão. Confira a versão mais recente.');
      }
      await em.save(Profile, {
        ...data, characterId: id, revision: data.revision + 1, updatedAt: new Date().toISOString(),
      });
      return ownerView(em, id);
    });
  }

  @Post('portrait')
  upload(@Account() owner: Owner, @Param('id') id: string, @Body() body: unknown) {
    const { image, thumb, crop } = parse(picture, body);
    return this.db.write(async em => {
      await owned(em, owner.id, id);
      const version = randomUUID();
      if (image) {
        await em.save(Portrait, { characterId: id, version, image, thumb, crop });
      } else {
        const changed = await em.update(Portrait, { characterId: id }, { version, thumb, crop });
        if (!changed.affected) throw new BadRequestException('Envie a imagem.');
      }
      return { version, crop };
    });
  }

  @Delete('portrait')
  remove(@Account() owner: Owner, @Param('id') id: string) {
    return this.db.write(async em => {
      await owned(em, owner.id, id);
      await em.delete(Portrait, { characterId: id });
      return { ok: true };
    });
  }

  @Get('portrait/full')
  full(@Account() owner: Owner, @Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    return this.db.read(async em => {
      await readable(em, owner.id, id);
      return portraitFile(em, id, 'image', res);
    });
  }

  @Get('portrait/thumb')
  thumb(@Account() owner: Owner, @Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    return this.db.read(async em => {
      if (!await sameCampaign(em, owner.id, id)) await readable(em, owner.id, id);
      return portraitFile(em, id, 'thumb', res);
    });
  }
}
