import 'reflect-metadata';
import { Controller, Get, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AuthController } from './auth';
import { CampaignsController } from './campaigns';
import { CharactersController, SharedController } from './characters';
import { Database } from './db';
import { Joints, JointsController } from './joint';
import { AreasController, MasterNotesController, NotesController } from './notes';
import { ProfilesController } from './profiles';
import { Rolls, RollsController } from './rolls';
import { Attempts, protect, SignedIn } from './security';

@Controller()
class HealthController {
  @Get('health')
  health() {
    return { ok: true };
  }
}

@Module({
  controllers: [
    AuthController, CharactersController, ProfilesController, NotesController, AreasController, MasterNotesController,
    CampaignsController, SharedController, RollsController, JointsController, HealthController,
  ],
  providers: [Database, Attempts, SignedIn, Rolls, Joints],
})
class ApiModule {}

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(ApiModule, { logger: ['error', 'warn'] });
  app.disable('x-powered-by');
  app.setGlobalPrefix('api');
  app.use(protect);
  app.useBodyParser('json', { limit: '1mb' });
  return app;
}

async function main() {
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1');
}

if (require.main === module) void main();
