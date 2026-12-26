'use client'
import { Botao } from '@rpg/ui/src/dossie'
import { useIr } from '../../app/_rotas/Ir'
import { excluirCampanha, sairDaCampanha } from '../../rede/campanhas'
import { Consulta, contar, Folha, MolduraDaConta } from '../moldura'
import { Confirmar } from './Confirmar'
import { DoJogador } from './DoJogador'
import { DoMestre } from './DoMestre'
import { Renomear } from './Renomear'
import { useCampanha } from './useCampanha'
import './campanha.css'

/** Uma campanha. Quem decide entre o painel do mestre e a visão do jogador é o papel que a API devolve. */
export function Campanha({ id }: { id: string }) {
  const ir = useIr()
  const { campanha, sumiu, aviso, ocupado, mudar, deixar, recarregar } = useCampanha(id)
  const c = sumiu ? undefined : campanha.data
  const parado = !!ocupado

  const resumo = !c ? [] : c.role === 'player' ? ['Mestre ' + c.masterName]
    : ['Você é o mestre', ...contar([c.members.length, 'jogador', 'jogadores'])]
  const acoes = c && (c.role === 'master' ? <>
    <Botao onClick={() => ir({ tela: 'rolagens', id })}>Mesa de rolagens</Botao>
    <span className="campanha-atalho"><Botao tipo="pequeno" onClick={() => document.getElementById('convite-da-campanha')?.scrollIntoView()}>Convidar</Botao></span>
    <Renomear id={id} nome={c.name} ocupado={parado} aoRenomear={recarregar} />
    <Confirmar acao="Excluir campanha" pergunta="Excluir a campanha?" confirma="Excluir" ocupado={parado}
      aoConfirmar={() => deixar('Excluindo a campanha…', () => excluirCampanha(id))}>
      <p><b>{c.name}</b> acaba para todos. Suas anotações de mestre são apagadas. As fichas continuam com os jogadores.</p>
    </Confirmar>
  </> : <Confirmar acao="Sair da campanha" pergunta="Sair da campanha?" confirma="Sair" ocupado={parado}
    aoConfirmar={() => deixar('Saindo da campanha…', () => sairDaCampanha(id))}>
    <p>Suas fichas deixam <b>{c.name}</b> e continuam na sua conta. Para voltar, você precisa do código do mestre.</p>
  </Confirmar>)

  return <MolduraDaConta area="campanhas" titulo={c?.name ?? 'Campanha'} resumo={resumo} aviso={aviso} acoes={acoes}>
    {sumiu ? <div className="conta-estado"><Folha titulo="Campanha indisponível">
      <p role="alert">Ela foi excluída, ou você não participa dela. Suas fichas continuam na sua conta.</p>
      <div className="conta-folha-acoes"><Botao onClick={() => ir({ tela: 'campanhas' })}>Ver campanhas</Botao></div>
    </Folha></div>
      : <Consulta consulta={campanha} procurando="Abrindo campanha…" falha="Não foi possível abrir a campanha"
        semConexao="Reconecte o aparelho para ver a campanha.">
        {dados => dados.role === 'master'
          ? <DoMestre campanha={dados} ocupado={parado} mudar={mudar} />
          : <DoJogador campanha={dados} ocupado={parado} mudar={mudar} />}
      </Consulta>}
    <p role="status" className="dv-oculto">{ocupado}</p>
  </MolduraDaConta>
}
