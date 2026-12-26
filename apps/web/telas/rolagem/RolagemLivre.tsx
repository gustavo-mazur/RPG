'use client'
import {
  AlvoDaRolagem, ContadorDeDado, DadoDaRolagem, DadosDaRolagem, FormulaDaRolagem, GrupoDaRolagem, PainelDeRolagem, UltimasRolagens,
} from '@rpg/ui/src/dossie'
import { motivoDaFicha } from '../../traducao/essencia'
import { QuemVe, useMostrar } from './campanha'
import { comDados, FACES, formula, LIMITE, naMesa, NENHUM, quantosDados, rolagemFeita, SOMA_MAXIMA, type Escolha, type RolagemFeita } from './livre'
import { nomeDaFicha, Tres, type PropsDoPainel } from './partes'
import { sortearTodos } from './sorteio'
import { separado } from './texto'
import { useMesa } from './useMesa'

/** O que a rolagem livre lembra enquanto a ficha está aberta. Nada disto vai para a ficha. */
export type Livre = { escolha: Escolha; feita: RolagemFeita | null; ultimas: RolagemFeita[]; vez: number }
export const LIVRE: Livre = { escolha: NENHUM, feita: null, ultimas: [], vez: 0 }
const GUARDADAS = 3

/** Quaisquer dados, sem ação por trás: não gasta recurso nem muda a ficha. */
export function RolagemLivre({ s, livre, mudar, aberto, aoFechar }: PropsDoPainel & { livre: Livre; mudar: (como: (l: Livre) => Livre) => void }) {
  const { escolha, feita, vez } = livre
  const caidos = feita?.dados.map(d => ({ ...d, mantido: true })) ?? []
  const { mesa, rolando, correr } = useMesa({ vez, dados: caidos })
  useMostrar({ chave: 'livre', titulo: 'Rolagem livre', dados: caidos, total: feita?.total ?? null, rolando, so: null })
  const dados = naMesa(escolha), quantos = quantosDados(escolha), cheia = quantos >= LIMITE
  const escolher = (nova: Escolha) => mudar(l => ({ ...l, escolha: nova, feita: null }))
  const rolar = () => {
    if (!quantos || !correr()) return
    const valores = sortearTodos(dados)
    mudar(l => {
      const nova = rolagemFeita(l.vez + 1, l.escolha, valores)
      return { ...l, vez: nova.id, feita: nova, ultimas: [nova, ...l.ultimas].slice(0, GUARDADAS + 1) }
    })
  }
  const conta = feita ? feita.dados.map(d => d.valor).join(' + ') + (feita.soma ? separado(feita.soma) : '') : ''
  // Com os dados no ar, a lista ainda não conta o que vai sair.
  const ultimas = livre.ultimas.filter(u => !rolando || u.id !== vez).slice(0, GUARDADAS)

  return <PainelDeRolagem aberto={aberto} aoFechar={aoFechar} titulo="Rolagem livre" quem={nomeDaFicha(s)}
    trava={rolando ? 'Espere os dados pararem.' : cheia ? `A bandeja aguenta ${LIMITE} dados.` : undefined} soAviso={!rolando}
    opcoes={<>
      <GrupoDaRolagem titulo="Escolha os dados" />
      <div className="dv-rolagem-contadores">{FACES.map(f =>
        <ContadorDeDado key={f} faces={f} quantos={escolha.quantos[f]} podeMais={!cheia} aoMudar={n => escolher(comDados(escolha, f, n))} />)}</div>
    </>}
    mesa={{ ...mesa, motivo: motivoDaFicha(s), inscricao: nomeDaFicha(s) }}
    espera={quantos ? 'O resultado aparece aqui' : 'Escolha os dados para rolar'}
    resultado={feita && { total: feita.total, conta, fala: `${feita.formula}: total ${feita.total}. ${feita.dados.map(d => `${d.valor} no d${d.faces}`).join(', ')}.` }}
    dados={<DadosDaRolagem titulo="Dados na mesa" quantos={dados.length} vazio="Nenhum dado" baixas>
      {dados.map((f, i) => <DadoDaRolagem key={i} faces={f} valor={feita && !rolando ? feita.dados[i].valor : null} />)}
    </DadosDaRolagem>}
    lado={<>
      <AlvoDaRolagem titulo="Somar ao total" sinal valor={escolha.soma} minimo={-SOMA_MAXIMA} maximo={SOMA_MAXIMA} partida={0} disabled={rolando} aoMudar={soma => escolher({ ...escolha, soma: soma ?? 0 })} />
      <QuemVe chave="livre" jogada={!!feita} />
      <FormulaDaRolagem>{formula(escolha) || 'Nenhum dado'}</FormulaDaRolagem>
    </>}
    acoes={<Tres principal={[rolando ? 'Rolando…' : feita ? 'Rolar de novo' : 'Rolar', quantos && !rolando ? rolar : undefined]}
      segundo={['Limpar', rolando || !quantos && !escolha.soma ? undefined : () => escolher(NENHUM)]} terceiro={['Fechar', aoFechar]} />}
    rodape={<UltimasRolagens linhas={GUARDADAS} itens={ultimas} />} />
}
