import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { Sheet } from '@rpg/schemas';

@Entity('users')
export class User {
  @PrimaryColumn() id!: string;
  @Column() name!: string;
  @Column() email!: string;
  @Column() passwordHash!: string;
}

abstract class Credential {
  @PrimaryColumn() digest!: string;
  @Column() userId!: string;
  @Column() expires!: number;
}

@Entity('sessions')
export class Session extends Credential {}

@Entity('resets')
export class Reset extends Credential {}

@Entity('characters')
export class Character {
  @PrimaryColumn() id!: string;
  @Column() owner!: string;
  @Column() version!: string;
  @Column() revision!: number;
  @Column() active!: boolean;
  @Column() updatedAt!: string;
  @Column('simple-json') sheet!: Sheet;
}

export type CharacterView = Omit<Character, 'owner'> & { name: string };

@Entity('operations')
export class Operation {
  @PrimaryColumn() characterId!: string;
  @PrimaryColumn() id!: string;
  @Column() digest!: string;
  @Column() revision!: number;
  @Column() kind!: string;
  @Column() action!: string;
  @Column() createdAt!: string;
  @Column({ type: 'text', nullable: true }) undoes!: string | null;
  @Column('simple-json', { nullable: true }) before!: Sheet | null;
  @Column('simple-json') result!: CharacterView;
}

@Entity('shares')
export class Share {
  @PrimaryColumn() id!: string;
  @Column() characterId!: string;
  @Column() digest!: string;
  @Column() createdAt!: string;
}
