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

// Quem participa de uma campanha e como. Para os demais ela não existe.
export async function participant(
  em: EntityManager, userId: string, campaignId: string,
): Promise<{ campaign: Campaign; role: 'master' | 'player' }> {
  const campaign = await em.findOneBy(Campaign, { id: campaignId });
  if (campaign?.masterId === userId) return { campaign, role: 'master' };
  if (campaign && await em.existsBy(CampaignMember, { campaignId, userId })) return { campaign, role: 'player' };
  throw new NotFoundException('Campanha não encontrada.');
}

// Rotas só do mestre ou só do jogador: ao outro papel, o mesmo 404.
export async function participantAs(em: EntityManager, userId: string, campaignId: string, role: 'master' | 'player') {
  const found = await participant(em, userId, campaignId);
  if (found.role !== role) throw new NotFoundException('Campanha não encontrada.');
  return found.campaign;
}
