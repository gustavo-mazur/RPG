'use client'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { ficarPronto, ouvirRolagens, voltarAPreparar } from '../../rede/rolagens'
import { pessoa } from '../jogar/amigos'
import { useCampanhaDaFicha } from '../rolagem/campanha'
import { ContextoDoChamado, type Chamado } from '../rolagem/chamado'
import type { PedidoDeRolagem } from '../rolagem/pedido'
import { CaixaEmConjunto } from './CaixaEmConjunto'
import { ContextoDaBandeja, semOutraCena, useNaTela } from './cena'
import { criarCentral } from './central'
import { ContextoDaJogar } from './contextos'
import { Faixa, focarFaixa } from './Faixa'
import { JanelaDoChamado } from './JanelaDoChamado'
import './conjunto.css'

/** O painel de rolagem, que é de quem está em volta. */
export type PainelAberto = {
  /** O teste que o chamado abriu. Nulo quando o painel é de outro. */
  pedido: PedidoDeRolagem | null
  aberto: boolean
  naTela: boolean
  /** `doChamado`: o teste espera os outros. */
  abrir: (pedido: PedidoDeRolagem, doChamado: boolean) => void
  fechar: () => void
}
const CHAVE = 'rpg:conjunto-visto:'
const ler = (ficha: string) => { try { return sessionStorage.getItem(CHAVE + ficha) } catch { return null } }
const guardar = (ficha: string, id: string) => { try { sessionStorage.setItem(CHAVE + ficha, id) } catch { /* Sem armazenamento, recarregar a página mostra os dados mais uma vez. */ } }
const podeAbrir = () => !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea, select, [contenteditable]')

/**
 * Ouve a campanha enquanto a ficha está aberta, com uma conexão só, e cuida da rolagem em conjunto por cima de qualquer
 * aba. A ficha vem em `children`: um evento redesenha só quem lê o contexto dele.
 */
export function RolagemEmConjunto({ painel, children }: { painel: PainelAberto; children: ReactNode }) {
  const { id: ficha, sessao, estado: { ficha: s } } = useFichaAberta(), { id: campanha } = useCampanhaDaFicha()
  const central = useMemo(() => criarCentral({
    ficha, agora: () => performance.now(), podeAbrir, enviar: (joint, rolagem) => ficarPronto(ficha, joint, rolagem), desistir: () => voltarAPreparar(ficha),
    vista: id => ler(ficha) === id, lembrar: id => guardar(ficha, id),
    // Outra campanha começa do zero.
  }), [ficha, campanha])
  const e = useSyncExternalStore(central.assinar, central.estado, central.estado)
  useEffect(() => campanha ? ouvirRolagens(campanha, central.ouvinte) : undefined, [campanha, central])
  useEffect(() => {
    const quando = central.proximo()
    if (quando === Infinity) return
    const t = setTimeout(central.passar, Math.max(0, quando - performance.now()) + 20)
    return () => clearTimeout(t)
  }, [central, e])

  const abrir = useRef(painel.abrir)
  useEffect(() => { abrir.current = painel.abrir })
  // A caixa fecha antes de o painel abrir, e o painel antes da caixa: cada um tem a sua cena 3D.
  const [aSeguir, seguir] = useState<{ pedido: PedidoDeRolagem; doChamado: boolean } | null>(null)
  useEffect(() => aSeguir ? semOutraCena(() => { seguir(null); abrir.current(aSeguir.pedido, aSeguir.doChamado) }) : undefined, [aSeguir])
  const quer = !!e.queda || e.espera, [livre, liberar] = useState(false)
  useEffect(() => {
    if (!quer) { liberar(false); return }
    seguir(null)
    return semOutraCena(() => liberar(true))
  }, [quer])
  const { aberto, fechar } = painel, doChamado = !!painel.pedido
  useEffect(() => { if (aberto && (quer || aSeguir || e.pronto && doChamado)) fechar() }, [aberto, quer, aSeguir, e.pronto, doChamado, fechar])
  const caixa = quer && livre, caixaNaTela = useNaTela(quer)

  const voltar = useCallback(() => void central.voltar().then(pedido => { if (pedido) seguir({ pedido, doChamado: true }) }), [central])
  const { conjunto, pronto, ocupado, falha } = e
  const chamado = useMemo((): Chamado => ({
    conjunto, pedido: conjunto && painel.pedido, pronto, ocupado, falha, voltar, aprontar: p => void central.aprontar(p, sessao.estado().espera[p.chave]),
  }), [conjunto, painel.pedido, pronto, ocupado, falha, voltar, central, sessao])
  const pessoas = useMemo(() => e.jogar.map(pessoa), [e.jogar]), suspense = e.suspense > 0
  const jogar = useMemo(() => ({ pessoas, aoParar: central.pararNaJogar, suspense }), [pessoas, central, suspense])

  const preparar = (pedido: PedidoDeRolagem) => { central.fecharJanela(); seguir({ pedido, doChamado: true }) }
  const aoTeste = () => { const pedido = e.queda?.pedido; central.fecharCaixa(); if (pedido) seguir({ pedido, doChamado: false }) }
  return <ContextoDaJogar value={jogar}><ContextoDoChamado value={chamado}><ContextoDaBandeja value={painel.naTela || caixaNaTela || !!aSeguir}>
    {children}
    {s && campanha && <>
      <JanelaDoChamado s={s} conjunto={conjunto} aberta={e.janela} aoPreparar={preparar} aoFechar={() => { central.fecharJanela(); focarFaixa() }} />
      <CaixaEmConjunto s={s} conjunto={conjunto} queda={e.queda} aberta={caixa} ocupado={ocupado} falha={falha}
        aoParar={central.parar} aoPreparar={voltar} aoTeste={aoTeste} aoFechar={() => { central.fecharCaixa(); focarFaixa() }} />
      {e.aviso ? <Faixa texto={e.aviso.texto} botao="Fechar" aoTocar={central.fecharAviso} />
        : !conjunto || quer || e.janela || aSeguir || aberto && doChamado ? null
        : pronto ? <Faixa texto="Você está pronto. Os dados caem com os dos outros." botao="Ver a caixa" aoTocar={central.abrirCaixa} />
        : <Faixa texto="O mestre chamou uma rolagem em conjunto" botao="Ver" aoTocar={central.abrirJanela} />}
    </>}
  </ContextoDaBandeja></ContextoDoChamado></ContextoDaJogar>
}
