'use client'
import { ListaDeJogadores, Painel } from '@rpg/ui/src/dossie'
import type { CampaignView } from '../../app/client'
import { removerJogador } from '../../rede/campanhas'
import { jogadores } from '../../traducao/campanhas'
import { CartoesDoGrupo } from './CartoesDoGrupo'
import { ConviteDoMestre } from './ConviteDoMestre'
import type { Mudar } from './useCampanha'

type Props = { campanha: Extract<CampaignView, { role: 'master' }>; ocupado: boolean; mudar: Mudar }

/** O painel do mestre: um cartão por personagem e, ao lado, o convite e quem joga. */
export function DoMestre({ campanha, ocupado, mudar }: Props) {
  return <div className="campanha-mestre" data-nome={campanha.name.length > 32 ? 'longo' : undefined}>
    <CartoesDoGrupo campanha={campanha} />
    <div className="campanha-lado">
      <ConviteDoMestre id={campanha.id} codigo={campanha.code} ocupado={ocupado} mudar={mudar} />
      <Painel titulo="Jogadores" className="campanha-jogadores">
        <ListaDeJogadores jogadores={jogadores(campanha)} ocupado={ocupado}
          aoRemover={jogador => mudar('Removendo o jogador…', () => removerJogador(campanha.id, jogador))} />
      </Painel>
    </div>
  </div>
}
