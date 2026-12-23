import { NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Campaign, CampaignCharacter, CampaignMember, Character } from './entities';

const missing = () => new NotFoundException('Personagem não encontrado.');

// Única decisão de quem lê uma ficha: o dono e o mestre da campanha em que ela está.
// Quem não pode ler recebe o mesmo 404 de uma ficha que não existe.
export async function readable(
  em: EntityManager, userId: string, characterId: string,
): Promise<{ character: Character; role: 'owner' | 'master' }> {
  const character = await em.findOneBy(Character, { id: characterId });
  if (!character) throw missing();
  if (character.owner === userId) return { character, role: 'owner' };
  const entry = await em.findOneBy(CampaignCharacter, { characterId });
  if (entry && await em.existsBy(Campaign, { id: entry.campaignId, masterId: userId })) {
    return { character, role: 'master' };
  }
  throw missing();
}

// Escrever, e ler o que é só do dono.
export async function owned(em: EntityManager, userId: string, characterId: string) {
  const { character, role } = await readable(em, userId, characterId);
  if (role !== 'owner') throw missing();
  return character;
}

// Participante da campanha em que a ficha está. Não dá acesso à ficha, só à miniatura.
export async function sameCampaign(em: EntityManager, userId: string, characterId: string): Promise<boolean> {
  const entry = await em.findOneBy(CampaignCharacter, { characterId });
  return !!entry && em.existsBy(CampaignMember, { campaignId: entry.campaignId, userId });
}
