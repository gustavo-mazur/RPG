'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AcaoTopo, ContextoDoConjunto, IconeDado } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { andamentoAtual } from './andamento'
import { ContextoDaCampanha, useDadosDaCampanha } from './campanha'
import { PainelDaConjuracao } from './PainelDaConjuracao'
import { PainelDaHabilidade } from './PainelDaHabilidade'
import { PainelDoTeste } from './PainelDoTeste'
import { destinos, prepararReacao, testeDoPedido, type Destino, type PedidoDeRolagem } from './pedido'
import { LIVRE, RolagemLivre } from './RolagemLivre'
import { useConjunto } from './useConjunto'
import './rolagem.css'

/** Só a leitura da ficha usa por fora: nela, tocar explica em vez de rolar. */
export const ContextoDeRolagem = createContext<((pedido: PedidoDeRolagem) => void) | null>(null)

/**
 * Abre o painel de rolagem de qualquer parte da ficha:
 *
 *     const abrirRolagem = useAbrirRolagem()
 *     abrirRolagem({ tipo: 'pericia', id: 'luta' })
 *     abrirRolagem({ tipo: 'ataque', id: arma.id })            // ou 'desarmado'
 *     abrirRolagem({ tipo: 'reacao', id: 'reflexos' })         // ou 'resistencia'
 *     abrirRolagem({ tipo: 'habilidade', id: 'golpe-poderoso' })
 *     abrirRolagem({ tipo: 'manifestacao', id: manifestacao.id })
 *     abrirRolagem({ tipo: 'livre' })
 *
 * O painel cuida do resto: dados, custo, cobrança e histórico. Fechar não perde dados já jogados: o mesmo pedido os traz de volta.
 */
export function useAbrirRolagem() {
  const abrir = useContext(ContextoDeRolagem)
  if (!abrir) throw new Error('useAbrirRolagem fora da ficha.')
  return abrir
}

/** Quanto o painel ainda fica na tela depois de fechado, com folga. */
const SAINDO = 360
const Ocupada = createContext(false)
/** O painel está na tela, com a bandeja 3D dele. Quem mostra outra bandeja deve largá-la: basta uma cena 3D por vez. */
export const useBandejaOcupada = () => useContext(Ocupada)

/** Envolve a ficha aberta e guarda o painel e a rolagem livre. */
export function Rolagens({ children }: { children: ReactNode }) {
  const { sessao, estado: { ficha } } = useFichaAberta()
  const [atual, mudar] = useState<{ pedido: PedidoDeRolagem; vez: number; aberto: boolean } | null>(null)
  const [livre, mudarLivre] = useState(LIVRE)
  const { conjunto, aoTrocar } = useConjunto(), campanha = useDadosDaCampanha(), { cor, usadas, pintar } = campanha
  const dados = useMemo(() => ({ conjunto, cor, aoTrocar, usadas, aoPintar: pintar }), [conjunto, cor, aoTrocar, usadas, pintar])
  const mostrar = useCallback((pedido: PedidoDeRolagem) => mudar(a => ({ pedido, vez: (a?.vez ?? 0) + 1, aberto: true })), [])
  const fechar = useCallback(() => mudar(a => a && { ...a, aberto: false }), [])

  const ir = useCallback(({ pedido, preparar }: Pick<Destino, 'pedido' | 'preparar'>) => {
    const s = sessao.estado().ficha, alvo = s && testeDoPedido(s, pedido)
    if (alvo && preparar) sessao.esperar(alvo.chave, guardado => {
      const a = andamentoAtual(alvo.teste, guardado)
      return { ...a, rolagem: preparar(a.rolagem) }
    })
    mostrar(pedido)
  }, [sessao, mostrar])
  const abrirRolagem = useCallback((pedido: PedidoDeRolagem) => {
    const s = sessao.estado().ficha
    if (!s) return
    if (pedido.tipo === 'reacao') return ir({ pedido, preparar: prepararReacao })
    // Uma habilidade paga em um teste só vai direto a ele.
    const unico = pedido.tipo === 'habilidade' && pedido.id !== 'forcar-limites' ? destinos(s, pedido.id, 0) : []
    if (unico.length === 1 && unico[0].pedido.tipo === 'reacao') return ir(unico[0])
    ir({ pedido })
  }, [sessao, ir])

  const aberto = !!atual?.aberto, [saindo, sair] = useState(false)
  useEffect(() => {
    if (aberto) { sair(true); return }
    const t = setTimeout(() => sair(false), SAINDO)
    return () => clearTimeout(t)
  }, [aberto, saindo])

  const painel = useMemo(() => {
    if (!atual || !ficha) return null
    const comum = { key: atual.vez, s: ficha, aberto: atual.aberto, aoFechar: fechar }, { pedido } = atual
    const { key, ...resto } = comum
    if (pedido.tipo === 'livre') return <RolagemLivre key={key} {...resto} livre={livre} mudar={mudarLivre} />
    if (pedido.tipo === 'habilidade') return ficha.abilities.some(a => a.id === pedido.id) ? <PainelDaHabilidade key={key} {...resto} id={pedido.id} aoIr={ir} /> : null
    if (pedido.tipo === 'manifestacao') {
      const tecnica = ficha.manifestations.find(m => m.id === pedido.id)
      return tecnica ? <PainelDaConjuracao key={key} {...resto} tecnica={tecnica} /> : null
    }
    const alvo = testeDoPedido(ficha, pedido)
    return alvo && <PainelDoTeste key={key} {...resto} alvo={alvo} />
  }, [atual, ficha, livre, fechar, ir])
  return <ContextoDaCampanha value={campanha}><ContextoDeRolagem value={abrirRolagem}><Ocupada value={aberto || saindo}>{children}</Ocupada><ContextoDoConjunto value={dados}>{painel}</ContextoDoConjunto></ContextoDeRolagem></ContextoDaCampanha>
}

/** O botão "Dados" do alto da ficha: abre a rolagem livre em qualquer aba. */
export function BotaoDados() {
  const abrir = useAbrirRolagem()
  return <AcaoTopo nome="Dados" icone={<IconeDado faces={20} tamanho={19} />} destaque onClick={() => abrir({ tipo: 'livre' })} />
}
