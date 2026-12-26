'use client'
import {
  AlvoDaRolagem, ContadorDeDado, DadoDaRolagem, DadosDaRolagem, FormulaDaRolagem, GrupoDaRolagem, PainelDeRolagem, UltimasRolagens,
} from '@rpg/ui/src/dossie'
import { motivoDaFicha } from '../../traducao/essencia'
import { QuemVe, useMostrar, useNoConjunto } from './campanha'
import { comDados, comFeita, FACES, formula, GUARDADAS, LIMITE, naMesa, NENHUM, quantosDados, rolagemFeita, SOMA_MAXIMA, type Escolha, type Livre } from './livre'
import { AcoesDeQuemEspera, esperaDoTeste, NO_LUGAR, nomeDaFicha, travaDoConjunto, Tres, type PropsDoPainel } from './partes'
import { sortearTodos } from './sorteio'
import { separado } from './texto'
import { useMesa } from './useMesa'

export { LIVRE, type Livre } from './livre'
const PEDIDO = { tipo: 'livre' } as const, CHAVE = 'livre', TITULO = 'Rolagem livre'

/** Quaisquer dados, sem ação por trás: não gasta recurso nem muda a ficha. */
export function RolagemLivre({ s, livre, mudar, aberto, aoFechar }: PropsDoPainel & { livre: Livre; mudar: (como: (l: Livre) => Livre) => void }) {
  const conjunta = useNoConjunto(PEDIDO), parado = !!conjunta?.parado
  const { escolha, vez } = livre
  // Quem está pronto não vê os dados de antes, que pareceriam o resultado.
  const feita = conjunta?.pronto ? null : livre.feita
  const caidos = feita?.dados.map(d => ({ ...d, mantido: true })) ?? []
  const { mesa, rolando, correr } = useMesa({ vez, dados: caidos })
  useMostrar({ chave: CHAVE, titulo: TITULO, dados: caidos, total: feita?.total ?? null, rolando, so: null, conjunta: feita?.conjunta })
  const dados = naMesa(escolha), quantos = quantosDados(escolha), cheia = quantos >= LIMITE
  const escolher = (nova: Escolha) => mudar(l => ({ ...l, escolha: nova, feita: null }))
  const rolar = () => {
    if (!quantos || !correr()) return
    const valores = sortearTodos(dados)
    mudar(l => comFeita(l, l.escolha, valores))
  }
  const aprontar = () => {
    if (!conjunta || parado || !quantos || rolando) return
    const valores = sortearTodos(dados), { dados: caem, total } = rolagemFeita(0, escolha, valores)
    conjunta.aprontar({ chave: CHAVE, titulo: TITULO, dados: caem.map(d => ({ ...d, mantido: true })), total }, queda => mudar(l => comFeita(l, escolha, valores, queda)))
  }
  const conta = feita ? feita.dados.map(d => d.valor).join(' + ') + (feita.soma ? separado(feita.soma) : '') : ''
  // Com os dados no ar, a lista ainda não conta o que vai sair.
  const ultimas = livre.ultimas.filter(u => !rolando || u.id !== vez).slice(0, GUARDADAS)

  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo={TITULO} quem={nomeDaFicha(s)}
    trava={rolando ? 'Espere os dados pararem.' : travaDoConjunto(conjunta) ?? (conjunta?.falha || (conjunta && feita ? NO_LUGAR : cheia ? `A bandeja aguenta ${LIMITE} dados.` : undefined))} soAviso={!rolando && !parado}
    opcoes={<>
      <GrupoDaRolagem titulo="Escolha os dados" />
      <div className="dv-rolagem-contadores">{FACES.map(f =>
        <ContadorDeDado key={f} faces={f} quantos={escolha.quantos[f]} podeMais={!cheia} aoMudar={n => escolher(comDados(escolha, f, n))} />)}</div>
    </>}
    mesa={{ ...mesa, motivo: motivoDaFicha(s), inscricao: nomeDaFicha(s) }}
    espera={quantos ? esperaDoTeste(conjunta) : 'Escolha os dados para rolar'}
    resultado={feita && { total: feita.total, conta, fala: `${feita.formula}: total ${feita.total}. ${feita.dados.map(d => `${d.valor} no d${d.faces}`).join(', ')}.` }}
    dados={<DadosDaRolagem titulo="Dados na mesa" quantos={dados.length} vazio="Nenhum dado" baixas>
      {dados.map((f, i) => <DadoDaRolagem key={i} faces={f} valor={feita && !rolando ? feita.dados[i].valor : null} />)}
    </DadosDaRolagem>}
    lado={<>
      <AlvoDaRolagem titulo="Somar ao total" sinal valor={escolha.soma} minimo={-SOMA_MAXIMA} maximo={SOMA_MAXIMA} partida={0} disabled={rolando || parado} aoMudar={soma => escolher({ ...escolha, soma: soma ?? 0 })} />
      <QuemVe chave={CHAVE} jogada={!!livre.feita} conjunta={!!conjunta} />
      <FormulaDaRolagem>{formula(escolha) || 'Nenhum dado'}</FormulaDaRolagem>
    </>}
    acoes={conjunta && parado && !rolando ? <AcoesDeQuemEspera conjunta={conjunta} aoFechar={aoFechar} /> : <Tres
      principal={[rolando ? 'Rolando…' : conjunta ? 'Pronto' : feita ? 'Rolar de novo' : 'Rolar', quantos && !rolando ? conjunta ? aprontar : rolar : undefined]}
      segundo={['Limpar', rolando || !quantos && !escolha.soma ? undefined : () => escolher(NENHUM)]} terceiro={['Fechar', aoFechar]} />}
    rodape={<UltimasRolagens linhas={GUARDADAS} itens={ultimas} />} />
}
