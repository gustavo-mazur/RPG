'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TrilhoDeEtapas, type EnderecoDeLeitura } from '@rpg/ui/src/dossie'
import { useEtapa, useFichaAberta, useLugarDaFicha } from '../../app/_rotas/ficha'
import { etapaPreenchida, pendenciasPorEtapa } from '../../traducao/criacao'
import { ETAPAS, etapas, NOMES_DAS_ETAPAS } from '../../traducao/pendencias'
import { rascunhoAberto } from '../essencia/rascunho'
import { useVoltaDaBancada } from '../essencia/useVoltaDaBancada'
import { ContextoDaFicha } from '../ficha/contexto'
import { FichaFechada } from '../ficha/FichaFechada'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Pendencias } from '../ficha/Pendencias'
import { useAvisos } from '../ficha/useAvisos'
import { usePergunta } from '../ficha/usePergunta'
import { useSaida } from '../ficha/useSaida'
import { BarraDaCriacao } from './BarraDaCriacao'
import { ContextoDaCriacao } from './contexto'
import { CONTEUDO } from './etapas'
import { Navegacao } from './Navegacao'
import { BancadaDaCriacao } from './BancadaDaCriacao'
import { useConclusao } from './useConclusao'
import { useGuardarEtapa } from './useGuardarEtapa'
import { useMudar } from './useMudar'
import '../moldura/moldura.css'
import '../ficha/ficha.css'
import '../personagem/personagem.css'
import './criacao.css'

const ESSENCIA = ETAPAS.findIndex(e => e.id === 'essencia') + 1

/** A moldura da criação: a barra, o trilho das sete etapas e a etapa escolhida. */
export function Criacao() {
  const { estado } = useFichaAberta()
  const conclusao = useConclusao(), { carimbando, concluir, cancelarReabertura } = conclusao
  const certo = useLugarDaFicha('criacao', carimbando)
  const [etapa, trocar] = useEtapa()
  const { perguntar, janela } = usePergunta()
  const sair = useSaida(perguntar)
  const { aviso, avisar } = useAvisos(perguntar)
  const mudar = useMudar(avisar)
  const [link, guardarLink] = useState<EnderecoDeLeitura>()
  const [pendentes, verPendentes] = useState(false)
  const [lugar, guardarLugar] = useState<HTMLElement | null>(null)
  useGuardarEtapa(etapa, certo)

  // Até onde a pessoa já foi nesta visita: voltar não apaga a marca das etapas seguintes.
  const [longe, marcar] = useState(etapa)
  if (etapa > longe) marcar(etapa)

  // Cada etapa começa do alto, também quando a pessoa usa o Voltar do navegador.
  const antes = useRef(etapa)
  useEffect(() => { if (antes.current !== etapa) { antes.current = etapa; window.scrollTo(0, 0) } }, [etapa])
  const irPara = useCallback((nova: number) => { avisar(''); trocar(nova) }, [avisar, trocar])

  const daFicha = useMemo(() => ({ perguntar, avisar, aviso, link, guardarLink }), [perguntar, avisar, aviso, link])
  const daCriacao = useMemo(() => ({
    mudar, irPara, lugarDoAviso: aviso ? null : lugar, verPendencias: () => verPendentes(true),
    cancelarReabertura: () => void cancelarReabertura(perguntar, avisar),
  }), [mudar, irPara, aviso, lugar, cancelarReabertura, perguntar, avisar])
  const montando = etapa === ESSENCIA && !!rascunhoAberto(estado.espera)
  useVoltaDaBancada(montando)

  const ficha = estado.ficha
  if (!(certo || carimbando) || !ficha) return <div className="conta ficha">
    <BarraDaCriacao aoSair={sair} />
    <FichaFechada />
    {janela}
  </div>

  const alcancada = Math.max(longe, etapa, estado.personagem?.step ?? 1, etapaPreenchida(ficha))
  const grupos = pendenciasPorEtapa(ficha, alcancada)
  const Conteudo = CONTEUDO[etapa - 1], revisando = etapa === ETAPAS.length
  return <ContextoDaFicha value={daFicha}><ContextoDaCriacao value={daCriacao}><div className="conta ficha criacao">
    <BarraDaCriacao aoSair={sair} aberta={{
      situacao: estado.situacao, aoVerPendencias: () => verPendentes(true),
      pendencias: grupos.reduce((soma, { textos }) => soma + textos.length, 0),
    }} />
    {montando ? <BancadaDaCriacao /> : <MesaDaFicha titulo={NOMES_DAS_ETAPAS[etapa - 1]} resumo={[`Etapa ${etapa} de ${ETAPAS.length}`]}
      acoes={estado.situacao === 'conflito' ? undefined : <>
        <span ref={guardarLugar} className="criacao-aviso" />
        <Navegacao etapa={etapa} aoIr={irPara} />
      </>}>
      <div className="criacao-mesa" data-revisao={revisando || undefined}>
        <TrilhoDeEtapas etapas={etapas(ficha, alcancada)} atual={ETAPAS[etapa - 1].id} aoIr={id => irPara(ETAPAS.findIndex(e => e.id === id) + 1)}
          aoConcluir={revisando ? () => void concluir(avisar) : undefined} podeConcluir={conclusao.podeConcluir} concluida={conclusao.concluida} motivo={conclusao.motivo} />
        <div className="criacao-etapa"><Conteudo key={etapa} /></div>
      </div>
    </MesaDaFicha>}
    <Pendencias grupos={grupos} aberta={pendentes} aoFechar={() => verPendentes(false)} aoIr={destino => { verPendentes(false); irPara(destino) }} />
    {janela}
  </div></ContextoDaCriacao></ContextoDaFicha>
}
