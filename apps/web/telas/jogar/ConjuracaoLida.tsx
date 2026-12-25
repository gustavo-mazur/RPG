'use client'
import { useState } from 'react'
import type { Manifestation } from '@rpg/schemas'
import { BotaoPlaca, Campo, Janela, MaoDeCartas, Painel, type PropsFichaDeConjuracao } from '@rpg/ui/src/dossie'
import { mao } from '../../traducao/cartas'
import { manifestacoes, motivoDaFicha, motivoDaManifestacao } from '../../traducao/essencia'
import { nomeDaFicha } from '../rolagem/partes'
import { useJogo } from './contexto'
import { MesaRitual } from './MesaRitual'

type Props = { tecnica: Manifestation | undefined; conta: Pick<PropsFichaDeConjuracao, 'nome' | 'dt' | 'parcelas'> }

/** A mão, o selo e a manifestação marcada por inteiro, só para ler. Tocar em uma carta abre o texto dela. */
export function ConjuracaoLida({ tecnica, conta }: Props) {
  const { s } = useJogo()
  const [lendo, ler] = useState<string | null>(null)
  const m = manifestacoes(s).find(x => x.id === tecnica?.id)
  const { cartas, motivo } = mao(s), carta = cartas.find(c => c.id === lendo), custo = conta.parcelas[0]?.valor
  return <section className="jogar-conjurar" aria-label="Conjurar">
    <div className="jogar-mao"><MaoDeCartas cartas={cartas} motivo={motivo} aoEscolher={ler} /></div>
    <MesaRitual custo={Math.min(12, Math.max(1, custo ?? 1))} motivo={tecnica ? motivoDaManifestacao(tecnica) : motivoDaFicha(s)}
      inscricao={conta.nome || nomeDaFicha(s)} conjuracao="pronto" />
    <Painel titulo="Conjuração" className="jogar-lida">
      {m ? <div className="dv-campos-rola" tabIndex={0} role="group" aria-label="Manifestação marcada">
        <h3>{conta.nome}</h3>
        <dl className="dv-campos">
          <Campo rotulo="Custo">{custo === undefined ? '?' : `${custo} PE`}</Campo>
          {conta.dt !== null && <Campo rotulo="DT">{conta.dt}</Campo>}
          {m.campos?.map(c => <Campo key={c.rotulo} rotulo={c.rotulo}>{c.valor}</Campo>)}
        </dl>
        {m.frase && <p>{m.frase}</p>}
      </div> : <p className="jogar-nada">Nenhuma manifestação pronta para conjurar.</p>}
    </Painel>
    <Janela aberta={!!carta} titulo={carta?.nome.trim() || 'Sem nome'} aoFechar={() => ler(null)} acoes={<BotaoPlaca data-foco-inicial onClick={() => ler(null)}>Fechar</BotaoPlaca>}>
      {carta && <div className="jogar-texto"><p><b>Custo: {carta.custo === null ? '?' : `${carta.custo} PE`}</b></p><p>{carta.texto?.trim() || 'Sem texto.'}</p></div>}
    </Janela>
  </section>
}
