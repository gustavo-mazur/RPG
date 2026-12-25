import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DataSource, EntityManager } from 'typeorm';
import {
  Campaign, CampaignCharacter, CampaignDice, CampaignMember, Character, Note, NoteArea, Operation, Portrait, Profile,
  Reset, Session, Share, User,
} from './entities';
import { Areas1798070400000 } from './migrations/areas';
import { Campaigns1797969600000 } from './migrations/campaigns';
import { Dice1798243200000 } from './migrations/dice';
import { Initial1797624000000 } from './migrations/initial';

@Injectable()
export class Database implements OnModuleInit, OnModuleDestroy {
  private source!: DataSource;
  private tail: Promise<void> = Promise.resolve();

  async onModuleInit() {
    const database = process.env.SQLITE_PATH || 'data/rpg.sqlite';
    if (database !== ':memory:') mkdirSync(dirname(database), { recursive: true, mode: 0o700 });
    this.source = new DataSource({
      type: 'better-sqlite3', database, enableWAL: true, synchronize: false,
      migrationsRun: true, migrations: [Initial1797624000000, Campaigns1797969600000, Areas1798070400000, Dice1798243200000],
      entities: [
        User, Session, Reset, Character, Operation, Share,
        Profile, Portrait, Campaign, CampaignMember, CampaignCharacter, CampaignDice, Note, NoteArea,
      ],
    });
    await this.source.initialize();
  }

  // SQLite compartilha uma conexão. Uma leitura não deve entrar na transação de outra requisição.
  private enqueue<T>(fn: () => Promise<T>) {
    const result = this.tail.then(fn);
    this.tail = result.then(() => undefined, () => undefined);
    return result;
  }

  read<T>(fn: (manager: EntityManager) => Promise<T>) {
    return this.enqueue(() => fn(this.source.manager));
  }

  write<T>(fn: (manager: EntityManager) => Promise<T>) {
    return this.enqueue(() => this.source.transaction(fn));
  }

  async onModuleDestroy() {
    await this.tail;
    if (this.source?.isInitialized) await this.source.destroy();
  }
}
