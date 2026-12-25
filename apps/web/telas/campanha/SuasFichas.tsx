'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Botao, JanelaDeEscolha, type PessoaDaCampanha } from '@rpg/ui/src/dossie'
import { message } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { useIr } from '../../app/_rotas/Ir'
import { levarFicha, retirarFicha } from '../../rede/campanhas'
import { listarPersonagens } from '../../rede/personagens'
import { fichasParaLevar } from '../../traducao/campanhas'
import { Confirmar } from './Confirmar'
import { CrachaDaCampanha } from './CrachaDaCampanha'
import type { Mudar } from './useCampanha'

type Props = { id: string; fichas: readonly PessoaDaCampanha[]; ocupado: boolean; mudar: Mudar }

/** As fichas da pessoa nesta campanha: abrir, trocar por outra, retirar e levar mais. */
export function SuasFichas({ id, fichas, ocupado, mudar }: Props) {
  const conta = useConta()
  const ir = useIr()
  const minhas = useQuery({ queryKey: ['personagens', conta.id], queryFn: listarPersonagens })
  /** Aberta para levar mais uma ou, com `sai`, para pôr outra no lugar dela. */
  const [escolha, escolher] = useState<{ aberta: boolean; sai?: PessoaDaCampanha }>({ aberta: false })

  const opcoes = fichasParaLevar(minhas.data ?? [], id)
  const pode = opcoes.some(o => !o.indisponivel)
  const abrir = (ficha: string) => {
    const f = minhas.data?.find(m => m.id === ficha)
    ir(f && !f.active ? { tela: 'ficha', id: ficha, etapa: f.step } : { tela: 'ficha', id: ficha })
  }
  const levar = (entra: string, sai = escolha.sai) => sai
    // A nova entra antes de a antiga sair: se algo falhar no meio, ninguém fica sem ficha.
    ? mudar('Trocando a ficha…', async () => { await levarFicha(id, entra); await retirarFicha(id, sai.id) })
    : mudar('Levando a ficha…', () => levarFicha(id, entra))

  return <section className="campanha-suas" aria-labelledby="suas-fichas">
    <h2 id="suas-fichas">{fichas.length > 1 ? 'Suas fichas' : 'Sua ficha'}</h2>
    {fichas.length > 0 && <ul data-varias={fichas.length > 1 || undefined}>
      {fichas.map(f => {
        const nome = f.nome.trim() || 'Novo personagem'
        const rascunho = minhas.data?.some(m => m.id === f.id && !m.active)
        return <li key={f.id}><CrachaDaCampanha nome={f.nome} jogador={f.jogador} foto={f.foto} aoAbrir={minhas.isPending ? undefined : () => abrir(f.id)}>
          {rascunho && <p><b>Rascunho</b></p>}
          <div className="campanha-botoes">
            <Botao tipo="pequeno" aria-label={'Abrir a ficha de ' + nome} disabled={minhas.isPending} onClick={() => abrir(f.id)}>Abrir ficha</Botao>
            {pode && <Botao tipo="pequeno" aria-label={'Trocar ' + nome} disabled={ocupado} onClick={() => escolher({ aberta: true, sai: f })}>Trocar</Botao>}
            <Confirmar acao="Retirar" rotulo={'Retirar ' + nome} pergunta="Retirar da campanha?" confirma="Retirar" ocupado={ocupado}
              aoConfirmar={() => mudar('Retirando a ficha…', () => retirarFicha(id, f.id))}>
              <p>O mestre deixa de ver <b>{nome}</b>. A ficha continua na sua conta, e você pode levá-la de novo.</p>
            </Confirmar>
          </div>
        </CrachaDaCampanha></li>
      })}
    </ul>}
    <div className="campanha-levar">
      {minhas.data ? pode
        ? <Botao tipo={fichas.length ? 'secundario' : 'principal'} disabled={ocupado} onClick={() => escolher({ aberta: true })}>
          {fichas.length ? 'Levar outra ficha' : 'Levar ficha'}</Botao>
        : !fichas.length && <>
          <p>{opcoes.length ? 'Todas as suas fichas estão em outras campanhas.' : 'Você ainda não tem ficha para levar.'}</p>
          <Botao onClick={() => ir({ tela: 'personagens' })}>Ver personagens</Botao>
        </>
        : minhas.error ? <>
          <p role="alert">Suas fichas não abriram. {message(minhas.error)}</p>
          <Botao tipo="pequeno" onClick={() => void minhas.refetch()}>Tentar novamente</Botao>
        </> : <p role="status">Procurando suas fichas…</p>}
      <p>O mestre lê a ficha que você levar, com o Perfil. Suas anotações continuam só suas.</p>
    </div>
    <JanelaDeEscolha aberta={escolha.aberta} titulo={escolha.sai ? 'Trocar por qual ficha?' : 'Levar qual ficha?'} rotuloBusca="Buscar ficha"
      opcoes={opcoes} aoEscolher={entra => levar(entra)} aoFechar={() => escolher(e => ({ ...e, aberta: false }))} />
  </section>
}
