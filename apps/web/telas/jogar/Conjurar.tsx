'use client'
import { FichaDeConjuracao, MaoDeCartas } from '@rpg/ui/src/dossie'
import { mao } from '../../traducao/cartas'
import { alternarCarta, desfechoDaRegra, fichaDeConjuracao, motivoDaFicha, motivoDaManifestacao } from '../../traducao/essencia'
import { DESFECHOS } from '../../traducao/vocabulario'
import { nomeDaFicha } from '../rolagem/partes'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { ConjuracaoLida } from './ConjuracaoLida'
import { useJogo } from './contexto'
import { MesaRitual } from './MesaRitual'
import { useConjuracao } from './useConjuracao'

/** A mão de cartas, a mesa ritual e a ficha de conjuração. O teste, os dados e a cobrança são do painel de rolagem. */
export function Conjurar() {
  const { s, rolar } = useJogo()
  const lendo = useSoLeitura()
  const { tecnica, form, feita, mudar, abrir, semRolar } = useConjuracao()
  const usadas = feita?.cartas ?? [], conta = fichaDeConjuracao(s, tecnica, feita ? { ...form, cards: [...usadas], outcome: feita.desfecho } : form)
  if (lendo) return <ConjuracaoLida tecnica={tecnica} conta={conta} />
  const { cartas, motivo } = mao(s, feita ? [] : form.cards, form.awake)
  const desfecho = feita ? DESFECHOS.para(feita.desfecho) : null
  return <section className="jogar-conjurar" aria-label="Conjurar">
    <div className="jogar-mao">
      <MaoDeCartas cartas={cartas.map(c => ({ ...c, usada: usadas.includes(c.id) }))} motivo={motivo} aoEscolher={id => mudar(alternarCarta(form, id))} />
    </div>
    <MesaRitual custo={Math.min(12, Math.max(1, conta.parcelas.reduce((n, p) => n + p.valor, 0)))} motivo={tecnica ? motivoDaManifestacao(tecnica) : motivoDaFicha(s)}
      inscricao={conta.nome || nomeDaFicha(s)} conjuracao={desfecho ?? 'pronto'} aoAbrir={tecnica ? abrir : () => rolar({ tipo: 'livre' })} rotulo={tecnica ? 'Rolar ' + conta.nome : 'Rolagem livre'} />
    <FichaDeConjuracao {...conta} nivel={2} aoMudarDesfecho={d => mudar(desfechoDaRegra(d))} principal="rolar" aoRolar={abrir} aoConjurar={semRolar}
      {...feita && { total: feita.total, pe: { antes: feita.antes, depois: feita.depois }, falta: undefined, carimbo: desfecho, vez: feita.vez }} />
  </section>
}
