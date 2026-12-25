'use client'
import { Botao } from '@rpg/ui/src/dossie'
import { Consulta, MolduraDaConta } from '../moldura'
import { EntrarNaCampanha } from './EntrarNaCampanha'
import { ListaDeCampanhas } from './ListaDeCampanhas'
import { NovaCampanha } from './NovaCampanha'
import { useCampanhas } from './useCampanhas'
import './campanhas.css'

const focar = (id: string) => () => document.getElementById(id)?.querySelector('input')?.focus()

/** As campanhas da conta em pastas. Ao lado, criar uma nova e entrar com o código do mestre. */
export function Campanhas() {
  const { lista, resumo, aviso, abrir, sair } = useCampanhas()
  // No celular criar e entrar ficam depois das pastas; os atalhos levam direto a eles.
  const atalhos = !!lista.data?.length && <span className="campanhas-atalhos">
    <Botao tipo="pequeno" onClick={focar('nova-campanha')}>Criar campanha</Botao>
    <Botao tipo="pequeno" onClick={focar('entrar-na-campanha')}>Entrar com código</Botao>
  </span>
  return <MolduraDaConta area="campanhas" titulo="Campanhas" resumo={resumo} aviso={aviso} acoes={atalhos}>
    <Consulta consulta={lista} procurando="Procurando campanhas…" falha="Não foi possível abrir as campanhas"
      semConexao="Reconecte o aparelho para ver as suas campanhas.">
      {pastas => <div className="campanhas" data-quantas={pastas.length > 4 ? 'muitas' : pastas.length}>
        <ListaDeCampanhas pastas={pastas} aoAbrir={abrir} aoSair={sair} />
        <div className="campanhas-lado">
          <NovaCampanha />
          <EntrarNaCampanha />
        </div>
      </div>}
    </Consulta>
  </MolduraDaConta>
}
