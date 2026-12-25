import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { DiceColor, Sheet } from '@rpg/schemas';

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
  // Etapa da criação em que o dono parou, de 1 a 7. Fora de `sheet`: não muda a revisão nem o histórico.
  @Column({ default: 1 }) step!: number;
}

export type CharacterView = Omit<Character, 'owner' | 'step'> & { name: string };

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

// Perfil, imagem e anotações ficam fora de `sheet`: não entram em operações, histórico nem Desfazer.
@Entity('profiles')
export class Profile {
  @PrimaryColumn() characterId!: string;
  @Column() description!: string;
  @Column() history!: string;
  @Column() revision!: number;
  @Column() updatedAt!: string;
}

export type Crop = { x: number; y: number; zoom: number }; // x e y de 0 a 1; zoom de 1 a 4

@Entity('portraits')
export class Portrait {
  @PrimaryColumn() characterId!: string;
  @Column() version!: string;
  @Column('blob') image!: Buffer;
  @Column('blob') thumb!: Buffer;
  @Column('simple-json') crop!: Crop;
}

@Entity('campaigns')
export class Campaign {
  @PrimaryColumn() id!: string;
  @Column() name!: string;
  @Column() masterId!: string;
  @Column() code!: string;
  @Column() createdAt!: string;
}

@Entity('campaign_members')
export class CampaignMember {
  @PrimaryColumn() campaignId!: string;
  @PrimaryColumn() userId!: string;
  @Column() joinedAt!: string;
}

@Entity('campaign_characters')
export class CampaignCharacter {
  @PrimaryColumn() characterId!: string;
  @Column() campaignId!: string;
  @Column() joinedAt!: string;
}

// Cor dos dados de cada participante, o mestre também.
@Entity('campaign_dice')
export class CampaignDice {
  @PrimaryColumn() campaignId!: string;
  @PrimaryColumn() userId!: string;
  @Column('text') color!: DiceColor;
}

// Divisórias do caderno de uma ficha. O caderno do mestre não tem áreas.
@Entity('note_areas')
export class NoteArea {
  @PrimaryColumn() id!: string;
  @Column() characterId!: string;
  @Column() name!: string;
  @Column() position!: number;
}

@Entity('notes')
export class Note {
  @PrimaryColumn() id!: string;
  @Column({ type: 'text', nullable: true }) characterId!: string | null;
  @Column({ type: 'text', nullable: true }) campaignId!: string | null;
  @Column({ type: 'text', nullable: true }) aboutId!: string | null;
  @Column({ type: 'text', nullable: true }) areaId!: string | null;
  @Column({ default: false }) pinned!: boolean;
  @Column() title!: string;
  @Column() body!: string;
  @Column() revision!: number;
  @Column() createdAt!: string;
  @Column() updatedAt!: string;
}
