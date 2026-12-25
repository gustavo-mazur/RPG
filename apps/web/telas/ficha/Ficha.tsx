'use client'
import { useCallback, useMemo, useState } from 'react'
import type { EnderecoDeLeitura } from '@rpg/ui/src/dossie'
import { useAba, useCompartilhando, useFichaAberta, useLugarDaFicha } from '../../app/_rotas/ficha'
import { pendenciasPorAba } from '../../traducao/pendencias'
import { Compartilhar } from '../compartilhar/Compartilhar'
import { BotaoDados, Rolagens } from '../rolagem'
import { CONTEUDO, NOMES } from './abas'
import { BarraDaFicha } from './BarraDaFicha'
import { ContextoDaFicha } from './contexto'
import { FichaFechada } from './FichaFechada'
import { Historico } from './Historico'
import { Pendencias } from './Pendencias'
import { useAvisos } from './useAvisos'
import { usePergunta } from './usePergunta'
import { useSaida } from './useSaida'
import '../moldura/moldura.css'
import './ficha.css'

/** A moldura da ficha em jogo: a barra, os popups e a aba escolhida. */
export function Ficha() {
  const { sessao, estado } = useFichaAberta()
  const certo = useLugarDaFicha('abas')
  const [aba, irPara] = useAba()
  const [compartilhando, compartilhar] = useCompartilhando()
  const { perguntar, janela } = usePergunta()
  const sair = useSaida(perguntar)
  const { aviso, avisar } = useAvisos(perguntar, { aba, irPara })
  const [popup, abrir] = useState<'historico' | 'pendencias' | null>(null)
  const [link, guardarLink] = useState<EnderecoDeLeitura>()
  const contexto = useMemo(() => ({ perguntar, avisar, aviso, link, guardarLink }), [perguntar, avisar, aviso, link])
  const fechar = useCallback(() => abrir(null), [])

  const ficha = estado.ficha
  const grupos = useMemo(() => ficha ? pendenciasPorAba(ficha).map(({ aba, textos }) => ({ lugar: aba, nome: NOMES[aba], textos })) : [], [ficha])
  if (!certo || !ficha) return <div className="conta ficha">
    <BarraDaFicha aoSair={sair} />
    <FichaFechada />
    {janela}
  </div>

  const desfazer = async () => {
    avisar('')
    const resultado = await sessao.desfazer(acao => {
      fechar()
      return perguntar({ titulo: 'Desfazer?', texto: <p><b>{acao.action}</b></p>, sim: 'Desfazer' })
    })
    // Conflito, recusa e falta de rede no envio já aparecem pela situação da ficha.
    if (!resultado.ok && ['nada-a-desfazer', 'sem-conexao', 'ocupada'].includes(resultado.motivo)) { fechar(); avisar(resultado.mensagem) }
  }
  const Conteudo = CONTEUDO[aba]
  return <ContextoDaFicha value={contexto}><Rolagens><div className="conta ficha">
    <BarraDaFicha aoSair={sair} aberta={{
      situacao: estado.situacao, aba: compartilhando ? '' : aba, compartilhando, ocupada: estado.ocupada,
      pendencias: grupos.reduce((soma, { textos }) => soma + textos.length, 0),
      aoMudarDeAba: irPara, aoVerPendencias: () => abrir('pendencias'), aoDesfazer: () => void desfazer(),
      aoVerHistorico: () => abrir('historico'), aoCompartilhar: () => compartilhar(!compartilhando), dados: <BotaoDados />,
    }} />
    {compartilhando ? <Compartilhar aoVoltar={() => compartilhar(false)} /> : <Conteudo key={aba} />}
    <Historico aberto={popup === 'historico'} aoFechar={fechar} aoDesfazer={() => void desfazer()} />
    <Pendencias grupos={grupos} aberta={popup === 'pendencias'} aoFechar={fechar} aoIr={destino => { fechar(); irPara(destino) }} />
    {janela}
  </div></Rolagens></ContextoDaFicha>
}
