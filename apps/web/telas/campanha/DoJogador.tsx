'use client'
import type { CampaignView } from '../../app/client'
import { grupo } from '../../traducao/campanhas'
import { CrachaDaCampanha } from './CrachaDaCampanha'
import { SuasFichas } from './SuasFichas'
import type { Mudar } from './useCampanha'

type Props = { campanha: Extract<CampaignView, { role: 'player' }>; ocupado: boolean; mudar: Mudar }

/** A visão do jogador: as fichas dele, com as ações, e a miniatura dos colegas. */
export function DoJogador({ campanha, ocupado, mudar }: Props) {
  const { eu, outrasMinhas, colegas } = grupo(campanha.characters)
  return <div className="campanha-jogador" data-nome={campanha.name.length > 32 ? 'longo' : undefined}>
    <SuasFichas id={campanha.id} fichas={eu ? [eu, ...outrasMinhas] : []} ocupado={ocupado} mudar={mudar} />
    <section className="campanha-grupo" aria-labelledby="grupo-da-campanha">
      <h2 id="grupo-da-campanha">Grupo</h2>
      {colegas.length
        ? <ul data-quantos={colegas.length <= 4 ? 'poucos' : colegas.length <= 10 ? 'dez' : 'muitos'}>
          {colegas.map(({ id, ...quem }) => <li key={id}><CrachaDaCampanha {...quem} /></li>)}
        </ul>
        : <p className="campanha-vazio">Nenhum colega levou personagem ainda.</p>}
    </section>
  </div>
}
