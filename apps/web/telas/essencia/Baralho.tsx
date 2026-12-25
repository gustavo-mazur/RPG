'use client'
import type { Sheet } from '@rpg/schemas'
import { CaixaDoBaralho } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { baralho, criarCarta, dominarNaipe, excluirCarta, mudarCarta } from '../../traducao/cartas'
import type { Mudar } from './useMudar'

/** Os naipes dominados e as cartas. A caixa já traz o editor; passar do limite só muda a cor do placar. */
export function Baralho({ ficha, mudar }: { ficha: Sheet; mudar: Mudar }) {
  if (useSoLeitura()) return <div className="essencia-baralho"><CaixaDoBaralho {...baralho(ficha)} /></div>
  return <div className="essencia-baralho">
    <CaixaDoBaralho {...baralho(ficha)}
      aoCriar={naipe => { const id = crypto.randomUUID(); return mudar(s => criarCarta(s, id, naipe)) ? id : undefined }}
      aoMudar={(id, m) => { mudar(s => mudarCarta(s, id, m)) }} aoExcluir={id => { mudar(s => excluirCarta(s, id)) }}
      aoDominar={(naipe, dominado) => { mudar(s => dominarNaipe(s, naipe, dominado)) }} />
  </div>
}
