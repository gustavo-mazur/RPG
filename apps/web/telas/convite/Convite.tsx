'use client'
import { Botao, Convocacao, GavetaEmperrada, limparCodigo } from '@rpg/ui/src/dossie'
import { message } from '../../app/client'
import { convocacao } from '../../traducao/campanhas'
import { MolduraDaConta } from '../moldura'
import { JaParticipa } from './JaParticipa'
import { useConvite } from './useConvite'
import './convite.css'

const PAPEL = { master: 'Você é o mestre', player: 'Você já é jogador', novo: 'Você entra como jogador' }

/** O convite do mestre: a campanha, quem a conduz, o papel da pessoa e a decisão. */
export function Convite({ codigo }: { codigo: string }) {
  const { convite, situacao, erro, aviso, entrar, tentar, voltar, abrir } = useConvite(codigo)
  const vale = situacao !== 'abrindo' && situacao !== 'invalido' && situacao !== 'falha' && situacao !== 'erro' ? convite : undefined
  const comuns = { aoVoltar: voltar, aoRecusar: voltar, aoTentar: tentar, aoEntrar: entrar }

  return <MolduraDaConta area="campanhas" titulo="Convite" aviso={aviso} resumo={vale && [PAPEL[vale.role ?? 'novo']]}
    acoes={vale?.role === 'master' && <Botao tipo="pequeno" onClick={() => abrir(vale.id)}>Abrir campanha</Botao>}>
    <div className="convite">
      {situacao === 'erro' ? <>
        <p role="alert" className="dv-oculto">{message(erro)}</p>
        <GavetaEmperrada mensagem={message(erro)} aoTentar={tentar} />
      </>
        : vale?.role === 'player' ? <JaParticipa campanha={vale.name} mestre={vale.masterName} aoAbrir={() => abrir(vale.id)} />
        : <Convocacao {...vale && convocacao(vale, codigo)} codigo={limparCodigo(codigo).codigo} situacao={situacao} aberta={!!vale} {...comuns} />}
    </div>
  </MolduraDaConta>
}
